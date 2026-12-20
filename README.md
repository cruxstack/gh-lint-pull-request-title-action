# gh-lint-pull-request-title-action

Checks that a pull request title follows [Conventional Commits](https://www.conventionalcommits.org),
so squash merges produce conventional commit messages.

- Reads the title from the event; needs no token, no API calls and no checkout.
- Runs on `pull_request`, so it never executes with the base repository's secrets.
- Explains every problem with the title at once.
- No runtime dependencies.

## Usage

```yaml
on:
  pull_request:
    types: [opened, edited, reopened, synchronize]

permissions: {}

jobs:
  title:
    name: Check PR Title
    runs-on: ubuntu-latest
    steps:
      - uses: cruxstack/gh-lint-pull-request-title-action@<full-commit-sha> # v1.0.0
```

Pin the action to a full commit SHA. Release tags are immutable. Make the job a required status
check, and set the repository's squash merge commit title to the pull request title.

## Inputs

| Name | Default | Description |
|---|---|---|
| `pr-title` | event title | Title to check. |
| `title-types` | see below | Allowed types, separated by commas or lines. |
| `title-scopes` | any | Allowed scopes, separated by commas or lines. |
| `title-scope-required` | `false` | Require a scope. |
| `title-subject-pattern` | any | Regular expression the subject must match. |

The default types are `feat`, `fix`, `docs`, `style`, `refactor`, `perf`, `test`, `build`, `ci`,
`chore` and `revert`.

## Outputs

| Name | Description |
|---|---|
| `title-type` | Type of the title, such as `feat`. |
| `title-scope` | Scope of the title, or empty. |
| `title-breaking` | Whether the title marks a breaking change with `!`. |
| `title-subject` | Subject of the title. |

## Behaviour

Titles must be `type: subject`, `type(scope): subject` or either with `!` before the colon. Types
and scopes are case-sensitive; several scopes are separated by commas. Exactly one space follows the
colon, and the subject can't be empty or padded with spaces.

## Permissions

None.

## Development

```sh
npm ci
npm test           # builds, then runs all tests offline
npm run coverage   # tests with coverage thresholds
```

Commit `dist/` together with source changes; CI fails when it is stale.

## License

Apache-2.0. See [LICENSE](LICENSE).

## Acknowledgements

Thanks to [amannn/action-semantic-pull-request](https://github.com/amannn/action-semantic-pull-request),
which inspired this action.
