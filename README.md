# Advent of Code

Here are my attempts to have some nerdy, winter celebratory fun.

## AoC Guidelines Compliance

The code in this repository follows the [automation guidelines on the /r/adventofcode community wiki](https://www.reddit.com/r/adventofcode/wiki/faqs/automation/).

- **Minimal requests:** This code requests puzzle pages and inputs from adventofcode.com. `pnpm session` also requests the settings page to check the login.
- **Requests are throttled:** Requests are made no more frequently than once per minute.
- **Inputs are cached:** Inputs are locally cached so that any given input is only requested once. If the user wishes to download an input again, they must delete the relevant cache file.
- **Inputs are not saved in GitHub:** As proprietary information, they are downloaded and cached in `./input`, which is excluded in `.gitignore`
- **User-Agent Header:** The `User-Agent` header in `getRequestHeaders()` is set to me

## Commands

The primary script is `start`. You can run `pnpm start` with just a day number, e.g.: `pnpm start 1`, or `pnpm start all` to run all days for the current year. The others are self explanatory

Requires Node 26 (see `.nvmrc`) and pnpm.

```bash
pnpm start [day number] # current year shorthand
pnpm start [day number] [RunParams] # when run in the shorthand use single character flag, no hyphen
pnpm start all
pnpm start [RunParams]
pnpm newday [RunParams]
pnpm session [AoC.com session cookie value] # without a value, logs in through the VS Code browser
pnpm lint
pnpm lint:fix
pnpm typecheck
pnpm test
```

### RunParams

> [!NOTE]
> The `-o`|`--other` flag must be the last flag of the command as the logic consumes the rest of the arguments as space delineated `key:value` pairs.

```bash
  -y \d{4}   --year \d{4}    The year to run (default: current year)
  -d \d{1,2} --day  \d{1,2}  The day to run (default: current day num)
  -p \d      --part \d       The solution to run (defaults to 'all')
  -t \d      --test \d       Flag to run with the test data (for normal days with only one test input)
  -t \d \d   --test \d \d    Flag to run with the test data for days with multiple test inputs (zero based index)
  -a         --all           To run all days in conjuction with a `year` parameter
  -o x:y etc --other x:y     To pass random `other` parameters into a day
```

## Yearly READMEs

- [2024](src/2024/README.md)
- [2025](src/2025/README.md)

## Further Info

### Finding session id

The session id is a cookie value set by logging into <https://adventofcode.com>.

On macOS, run `pnpm session` in the VS Code terminal, Cmd-click the printed link, and log in. This needs the `workbench.browser.openLocalhostLinks` setting. The value is read from the VS Code browser cookie store.

Otherwise, copy the value from the developer tools of your browser and run `pnpm session <value>`.

### Linting and formatting

[lefthook](https://lefthook.dev) runs lint, format and type checks before each commit, and the tests before each push.

## TODO

- 2024
  - complete 2024 README
  - day 15 is slow (6s)
  - day 18 is slow (8s)
- 2025
  - see if using `Grid` helps day 6
