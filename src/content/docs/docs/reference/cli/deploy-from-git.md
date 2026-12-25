---
title: "Deploy from Git"
editUrl: "https://github.com/Baseveo/baseveo-cli/edit/main/README.md"
prev: false
next: false
tableOfContents: false
---

A CI deploys with a key of `FUNCTIONS_DEPLOY_KEYS`, a setting of the server's gateway. This key lists, deploys and goes back, and opens nothing else. The CLI reads it from `BASEVEO_FUNCTIONS_DEPLOY_KEY`.

`baseveo functions check` needs no server and no key: it reads each `function.json` with the rules of the service, and bundles the code with the packages that `deno.lock` pins. It does not run the functions. The server does so when it deploys, and refuses one that does not start.

This repository is also a GitHub Action, for Linux runners. This workflow checks pull requests, and deploys what reaches `main`:

```yaml
name: functions
on:
  pull_request:
    paths: ["baseveo/functions/**"]
  push:
    branches: [main]
    paths: ["baseveo/functions/**"]
permissions:
  contents: read
jobs:
  check:
    if: github.event_name == 'pull_request'
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v7
        with:
          persist-credentials: false
      - uses: Baseveo/baseveo-cli@v0.14.0
  deploy:
    if: github.event_name == 'push'
    runs-on: ubuntu-latest
    environment: production
    # One deployment at a time.
    concurrency: functions-production
    steps:
      - uses: actions/checkout@v7
        with:
          persist-credentials: false
      - uses: Baseveo/baseveo-cli@v0.14.0
        with:
          command: deploy
          url: ${{ vars.BASEVEO_URL }}
          deploy-key: ${{ secrets.BASEVEO_FUNCTIONS_DEPLOY_KEY }}
```

| Input | Default | |
| --- | --- | --- |
| `command` | `check` | `check`, or `deploy`, which checks every function before it changes one |
| `functions` | all | names, separated by spaces |
| `directory` | `.` | the folder that contains `baseveo/` |
| `url`, `deploy-key` | none | needed to deploy |
| `version` | the tag of the action | version of the CLI, needed when you pin the action to a commit |

The action downloads the CLI of its version, checks it against the release's `SHA256SUMS` and leaves `baseveo` on the `PATH` of the next steps. Use the version of your server.

Any other CI runs the same two commands, with Docker: `baseveo functions check`, and `baseveo functions deploy --remote --yes`.
