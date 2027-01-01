import { mkdtempSync, rmSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { DatabaseSync } from 'node:sqlite'
import { afterEach, beforeEach, describe, expect, test } from 'vitest'
import { readSessionCookie } from '#utils/files/session.ts'

const host = '.adventofcode.com'

describe('readSessionCookie', () => {
  let directory = ''
  let databasePath = ''

  beforeEach(() => {
    directory = mkdtempSync(join(tmpdir(), 'aoc-session-'))
    databasePath = join(directory, 'Cookies')
  })

  afterEach(() => {
    rmSync(directory, { recursive: true, force: true })
  })

  const createDatabase = (rows: [string, string, string][]) => {
    const database = new DatabaseSync(databasePath)
    database.exec('CREATE TABLE cookies (host_key TEXT, name TEXT, value TEXT)')
    const insert = database.prepare('INSERT INTO cookies VALUES (?, ?, ?)')
    rows.forEach((row) => insert.run(...row))
    database.close()
  }

  test('returns the AoC session row', () => {
    createDatabase([
      ['.example.com', 'session', 'other'],
      [host, '_ga', 'analytics'],
      [host, 'session', 'wanted'],
    ])

    expect(readSessionCookie(databasePath)).toEqual('wanted')
  })

  test('returns undefined without an AoC session row', () => {
    createDatabase([[host, '_ga', 'analytics']])

    expect(readSessionCookie(databasePath)).toBeUndefined()
  })

  test('returns undefined when the database does not exist', () => {
    expect(readSessionCookie(databasePath)).toBeUndefined()
  })
})
