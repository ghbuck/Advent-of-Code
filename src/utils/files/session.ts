import { createServer } from 'node:http'
import { homedir } from 'node:os'
import { join } from 'node:path'
import { DatabaseSync } from 'node:sqlite'
import { setTimeout as sleep } from 'node:timers/promises'
import kleur from 'kleur'
import { userAgent } from '#utils/files/download.ts'
import 'mac-ca/register'
import { setSessionId } from '#utils/files/readWrite.ts'
import type { AddressInfo } from 'node:net'

const baseUrl = 'https://adventofcode.com'
const cookieDatabasePath = join(
  homedir(),
  'Library/Application Support/Code/Partitions/vscode-browser/Cookies',
)
const pollInterval = 2000
const loginTimeout = 5 * 60000

//#region private

const startLoginServer = async (loginUrl: string) => {
  const server = createServer((_request, response) => {
    response.writeHead(302, { Location: loginUrl }).end()
  })

  await new Promise<void>((done) => server.listen(0, '127.0.0.1', done))

  return {
    url: `http://127.0.0.1:${(server.address() as AddressInfo).port}`,
    close: () => {
      server.closeAllConnections()
      server.close()
    },
  }
}

const isLoggedIn = async (sessionId: string): Promise<boolean> => {
  const response = await fetch(`${baseUrl}/settings`, {
    redirect: 'manual',
    headers: { Cookie: `session=${sessionId}`, 'User-Agent': userAgent },
  })

  return response.ok
}

//#endregion

//#region public

/** A missing or locked database reads as no cookie, so callers can keep polling. */
export const readSessionCookie = (databasePath: string): string | undefined => {
  try {
    const database = new DatabaseSync(databasePath, { readOnly: true })
    try {
      const row = database
        .prepare(
          `SELECT value FROM cookies
           WHERE host_key = '.adventofcode.com' AND name = 'session'`,
        )
        .get()

      return row && String(row.value)
    } finally {
      database.close()
    }
  } catch {
    return undefined
  }
}

export const captureSessionId = async (year: number): Promise<void> => {
  const server = await startLoginServer(`${baseUrl}/${year}/auth/login`)

  console.log(
    kleur.cyan(
      `Cmd-click to log in with the VS Code browser: ${server.url}\nWaiting for the session cookie...`,
    ),
  )

  try {
    const deadline = Date.now() + loginTimeout
    let rejected: string | undefined

    while (Date.now() < deadline) {
      const sessionId = readSessionCookie(cookieDatabasePath)

      // Only a changed value is worth another request
      if (sessionId !== undefined && sessionId !== rejected) {
        if (await isLoggedIn(sessionId)) {
          setSessionId(sessionId)
          console.log(kleur.green('Session id saved'))

          return
        }
        rejected = sessionId
      }

      await sleep(pollInterval)
    }

    console.log(kleur.red('Timed out waiting for a logged in session'))
    process.exitCode = 1
  } finally {
    server.close()
  }
}

//#endregion
