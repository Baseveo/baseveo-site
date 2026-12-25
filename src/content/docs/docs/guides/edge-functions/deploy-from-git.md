---
title: "Deploy from Git"
editUrl: "https://github.com/Baseveo/baseveo-site/edit/main/src/docs/guides/edge-functions/README.md"
prev: false
next: false
tableOfContents: false
---

Your repository can check functions on each pull request, and deploy them when `main` changes.

**1. Create a key that only deploys.** On the server, add it to `compose/.env` and start the stack again:

```bash
echo "FUNCTIONS_DEPLOY_KEYS=ci:$(openssl rand -hex 32)"
```

The CI gets the part after `ci:`. This key lists, deploys and goes back. It opens no data, reads no secret and deletes nothing. Do not give the `service_role` key to a CI.

**2. Set the secrets of your functions** with `baseveo functions secrets set`, as above. They never go through the CI.

**3. Add the workflow.** On GitHub, create an environment named `production` that only `main` can use. Give it the variable `BASEVEO_URL` and the secret `BASEVEO_FUNCTIONS_DEPLOY_KEY`. You can also ask for a reviewer there.

```yaml title=".github/workflows/functions.yml"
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

Use the version of your server in place of `v0.14.0`.

On **GitLab**, with a runner that allows Docker-in-Docker, make both variables protected and mask the key:

```yaml title=".gitlab-ci.yml"
.functions:
  image: docker:28
  services: ["docker:28-dind"]
  variables:
    DOCKER_TLS_CERTDIR: "/certs"
    BASEVEO_VERSION: v0.14.0
    BASEVEO_INSTALL_DIR: /usr/local/bin
  before_script:
    - apk add --no-cache curl
    - curl -fsSL https://baseveo.com/install.sh | sh

check:
  extends: .functions
  script: baseveo functions check
  rules:
    - if: $CI_PIPELINE_SOURCE == "merge_request_event"
      changes: ["baseveo/functions/**/*"]

deploy:
  extends: .functions
  script: baseveo functions deploy --remote --yes
  environment: production
  resource_group: production
  rules:
    - if: $CI_COMMIT_BRANCH == $CI_DEFAULT_BRANCH
      changes: ["baseveo/functions/**/*"]
```

Any other CI runs the same two commands, with Docker.

- **The check** needs no key, so it also works for a pull request from a fork. It reads the settings and bundles the code with the packages of `deno.lock`. It does not run your functions: the server does when you deploy, and refuses one that does not start.
- **Migrations go first.** If a function needs a new table, deploy the migration before it.
- **To go back**, revert the commit. `baseveo functions rollback` is faster, but the next deployment brings back what `main` holds: revert the commit too.
- **A function removed from Git** stays on the server, and the deployment says so. Delete it with `baseveo functions delete <name> --remote`.
- **Protect `main`.** Whoever deploys a function chooses code that reads its secrets.
