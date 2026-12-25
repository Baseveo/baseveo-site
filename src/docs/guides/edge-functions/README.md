# Edge functions

An edge function is TypeScript that runs on your Baseveo server, for what a browser must not do: receive a payment webhook, send an email, call an API with a secret. Each one runs in its own sandbox, on your machine as on your server.

You need Baseveo v0.14.0 or later, a [local project](/docs/guides/getting-started/), and Docker 28.4 or later. The guide uses the `todos` table of that project.

## Write a function

```bash
baseveo functions new hello
baseveo start
baseveo functions serve
```

`serve` deploys your functions to the local stack at each change, and prints what they write. The function is in `baseveo/functions/hello/index.ts`:

```ts title="baseveo/functions/hello/index.ts"
import type { FunctionContext } from '../_shared/baseveo.ts';

export default async (request: Request, context: FunctionContext): Promise<Response> => {
  const { name = 'world' } = await request.json();
  return Response.json({ message: `Hello ${name}`, user: context.user?.id ?? null });
};
```

Call it from your application, with a [signed-in user](/docs/reference/js-sdk/authentication/):

```ts
const { data, error } = await baseveo.functions.invoke('hello', { body: { name: 'Alice' } });
```

`context` says who calls and why. Its type is in `baseveo/functions/_shared/baseveo.ts`, which `baseveo functions new` writes.

By default, only signed-in users can call a function. `access` in `function.json` decides:

| `access` | Who can call | For |
| --- | --- | --- |
| `user` | signed-in users | what a user asks for |
| `key` | anyone with the `anon` key | a public form |
| `public` | anyone | webhooks of other services |

If `baseveo start` says that your machine cannot isolate functions, `baseveo doctor` tells what to change. `baseveo start --without-functions` starts the rest.

## Keep users apart

**Never put the data of a user in a global variable.** A process answers many calls, one after the other, and the next one may come from another user. What is outside the handler stays:

```ts
const greetings = new Map(); // good: the same for everyone
let currentUser;             // wrong: the next call may be another user's
```

Create the client of the user, the user's data and anything that depends on them inside the handler. Two calls never run in the same process at the same moment.

To start every call from nothing, set `"context": "request"` in `function.json`. Each call then costs about 20 ms more.

## Read and write rows

The function calls your project's API as the user who called it. [Row level security](/docs/guides/getting-started/create-a-table/) applies: Alice gets the rows of Alice.

```ts title="baseveo/functions/summary/index.ts"
import { createClient } from 'npm:@baseveo/baseveo-js@^0.4';

export default async (request: Request): Promise<Response> => {
  const baseveo = createClient({
    url: Deno.env.get('BASEVEO_URL')!,
    apiKey: Deno.env.get('BASEVEO_ANON_KEY')!,
    accessToken: request.headers.get('Authorization')?.replace('Bearer ', ''),
  });
  const { data, error } = await baseveo.from('todos').select('id,title');
  if (error) return Response.json({ error: error.code }, { status: 502 });
  return Response.json({ count: data.length, titles: data.map((todo) => todo.title) });
};
```

`BASEVEO_URL` and `BASEVEO_ANON_KEY` are always there. It works the same when the user comes from a [server-rendered application](/docs/guides/server-rendering/).

A function has no direct access to your project's database, because that would skip row level security. To act without a user, for example on a schedule, give the function the `service_role` key as a [secret](#keep-a-secret). It passes every policy: check yourself what the caller may do.

Packages come from npm and JSR. The CLI writes their exact versions in `deno.lock`: commit it. Code shared by several functions goes in `baseveo/functions/_shared/`.

## Keep a secret

On your machine, put it in `baseveo/functions/<name>/.env`, which git ignores and which never leaves your machine. On your server:

```bash
baseveo functions secrets set contact MAIL_TOKEN --remote   # asks for the value
```

The function reads it with `Deno.env.get('MAIL_TOKEN')`. A secret belongs to one function. It is encrypted in the database, and nobody can read it back, not even in Studio. A new value is used within 5 seconds.

To replace a token without interruption, create the new one at your provider, set it, make a call, then revoke the old one.

What a function writes with `console` is kept in its logs: never write a secret there.

## Receive a webhook

A webhook has no key of your project, so its function is `public`. **Check its signature first**: without it, anyone can call the function.

```bash
baseveo functions new payments --access public
```

```json title="baseveo/functions/payments/function.json"
{ "access": "public" }
```

```ts title="baseveo/functions/payments/index.ts"
import Stripe from 'npm:stripe@^23';

const stripe = new Stripe(Deno.env.get('STRIPE_KEY')!);

export default async (request: Request): Promise<Response> => {
  let event;
  try {
    // The signature covers the exact bytes: read the body as text, before parsing it.
    event = await stripe.webhooks.constructEventAsync(
      await request.text(),
      request.headers.get('stripe-signature') ?? '',
      Deno.env.get('STRIPE_WEBHOOK_SECRET')!,
    );
  } catch {
    return new Response('Invalid signature', { status: 400 });
  }
  if (event.type === 'checkout.session.completed') {
    console.log('paid', event.data.object.id);
  }
  return new Response(null, { status: 204 });
};
```

Set `STRIPE_KEY` and `STRIPE_WEBHOOK_SECRET` as [secrets](#keep-a-secret) before you deploy it. The address to give to the provider is `https://api.example.com/functions/v1/payments`. Providers send the same event again when they get no answer: keep the event's identifier in a table with a unique column, and do nothing the second time. `baseveo functions new` writes an example that checks a signature without any package.

## Work after the answer

For a short task, answer first and finish afterwards with `waitUntil`. If the server stops suddenly, the task is lost.

```ts title="baseveo/functions/visit/index.ts"
import type { FunctionContext } from '../_shared/baseveo.ts';

export default async (request: Request, context: FunctionContext): Promise<Response> => {
  context.waitUntil(record(request.headers.get('User-Agent')));
  return new Response(null, { status: 204 });
};

async function record(agent: string | null) {
  await new Promise((done) => setTimeout(done, 200));
  console.log('visit from', agent);
}
```

For a longer one, up to 15 minutes, ask for a call that nobody waits for. It is written in Postgres before you get the answer. Set `timeout_seconds` in `function.json`, up to 900.

```ts
const { data: call } = await baseveo.functions.enqueue('report', { body: { month: 3 } });
const { data: state } = await baseveo.functions.execution(call.id); // queued, running, succeeded or failed
```

The answer of the function is not kept: write the result in a table. Each call runs **at most once**. After a failure, you decide whether to call again.

## Run on a schedule or a change

Add schedules to `function.json`: five cron fields, a time zone and an optional path. They go live with the function.

```json title="baseveo/functions/cleanup/function.json"
{
  "schedules": [{ "cron": "0 8 * * 1-5", "timezone": "Europe/Paris", "path": "/morning" }]
}
```

```ts title="baseveo/functions/cleanup/index.ts"
import type { FunctionContext } from '../_shared/baseveo.ts';

export default async (request: Request, context: FunctionContext): Promise<Response> => {
  if (context.trigger === 'schedule') console.log('planned for', context.scheduledFor);
  return new Response(null, { status: 204 });
};
```

To call a function when a row changes, write a trigger in a migration. The call is part of the transaction: if the change is rolled back, there is no call.

```sql
CREATE TRIGGER welcome AFTER INSERT ON todos
  FOR EACH ROW EXECUTE FUNCTION baseveo_functions.call_on_change('welcome');
```

The function gets `{ type, schema, table, record, old_record }`. Another SQL function can call it with any JSON, now or later:

```sql
SELECT baseveo_functions.call('welcome', '{"todo": 12}', now() + interval '1 day');
```

These calls have no user. A function that changes the table that called it starts again without end: add a `WHEN` condition to the trigger.

## Stream an answer

Return a `ReadableStream`: each part is sent as soon as it is ready.

```ts title="baseveo/functions/count/index.ts"
export default (): Response => {
  const encoder = new TextEncoder();
  const body = new ReadableStream({
    async start(controller) {
      for (let number = 1; number <= 3; number++) {
        controller.enqueue(encoder.encode(`${number}\n`));
        await new Promise((next) => setTimeout(next, 300));
      }
      controller.close();
    },
  });
  return new Response(body, { headers: { 'Content-Type': 'text/plain' } });
};
```

```ts
const { data: response } = await baseveo.functions.stream('count');
for await (const part of response.body.pipeThrough(new TextDecoderStream())) console.log(part);
```

A client gets its whole answer within 150 seconds. For a connection that lasts, use [Realtime](/docs/reference/js-sdk/realtime/).

## Go live

Turn functions on in [your install](/docs/self-hosting/docker-compose/edge-functions/) first. Then, from your project:

```bash
export BASEVEO_URL=https://api.example.com
read -rs BASEVEO_SERVICE_ROLE_KEY && export BASEVEO_SERVICE_ROLE_KEY
baseveo functions secrets set payments STRIPE_KEY --remote
baseveo functions secrets set payments STRIPE_WEBHOOK_SECRET --remote
baseveo functions deploy --remote
```

The command shows what will change and asks before it deploys. A version that does not start is refused, and the one in place keeps answering.

- Commit `baseveo/functions/` with `deno.json` and `deno.lock`.
- Read the list of `public` functions that the command prints. Each must check a signature.
- Sign in as two users, and compare what each one gets.
- Allow the address of your application in `CORS_ALLOWED_ORIGINS`, and your own request headers in `CORS_ALLOWED_HEADERS`.
- List the hosts that functions may reach in `FUNCTIONS_ALLOWED_HOSTS`, if you know them all.

## Deploy from Git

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

## Look and go back

```bash
baseveo functions logs payments --remote --follow
baseveo functions versions payments --remote
baseveo functions rollback payments --remote
```

The logs show each call that failed or wrote something, with its time, CPU and memory. They are kept 7 days. Each answer has an `X-Request-Id`, which finds the same call there. Studio has the same under **Functions**, and can try a call.

A rollback brings back the code, the access rule and the schedules of an earlier version. It keeps the secrets of today.

A function deployed from Studio is not in your repository: `baseveo functions download <name> --remote` brings it there.

## Watch

Three places say how functions are doing, and none needs another service:

| Where | What it has | Kept |
| --- | --- | --- |
| `GET /functions/v1/readyz`, with the `anon` key | whether the service reads its database and its keys | now |
| `docker compose logs functions` | one line per call and per change of the administration | 5 files of 20 MB |
| `GET /functions/v1/admin/metrics`, with the `service_role` key | counts and times for Prometheus | since the service started |

What a function writes is in none of them. It is only in its records, which `baseveo functions logs` and Studio show, for 7 days, or what `FUNCTIONS_RETENTION` says, and at most 10,000 calls per function.

### Follow one call

Every answer has an `X-Request-Id`, also when it fails. Ask for it, then find the call:

```bash
docker compose logs --since 24h functions | grep "request_id=<the ID>"
```

```
level=INFO msg="function called" function=payments version=3 trigger=request request_id=J4YV… status=200 failure="" cold=true waited=212ms duration=231ms cpu=95ms memory_bytes=48234496 output_bytes=0
```

- **No line**: the call was refused before the function, for its key, its user, its name or its rate. The `error` of the answer [says which](#when-something-fails). The logs of `gateway` have the ID only if it could not reach the service.
- **`function not called`**: it did not start, and `reason` says why.
- **`waited`** is the time before a process was free, its start included when `cold=true`. **`duration`** is the time in the function.
- The function has the same ID in `context.requestId`: write it with your own messages, or send it to the services you call.

The service never logs a token, a header, a path, a body or the value of a secret. It cannot say the same of your code: **do not write a secret or a person's data with `console.log`**. Whoever holds the `service_role` key can read it until the record is deleted.

### Collect the metrics

With [Prometheus](https://prometheus.io) on a server you trust, put the `service_role` key alone in a file that only Prometheus reads:

```yaml title="prometheus.yml"
rule_files: [baseveo-functions.yml]
scrape_configs:
  - job_name: baseveo-functions
    scheme: https
    metrics_path: /functions/v1/admin/metrics
    scrape_interval: 30s
    http_headers:
      apikey:
        files: [/etc/prometheus/service-role-key]
    static_configs:
      - targets: [api.example.com]
```

The key opens the whole project: never put it in an uptime checker or in a hosted service. Prometheus keeps 15 days unless you say otherwise.

Look at these first:

| Question | Query |
| --- | --- |
| How many calls, and how do they end? | `sum by (function, result) (rate(baseveo_functions_calls_total[5m]))` |
| How long do 95 % of the calls take at most? | `histogram_quantile(0.95, sum by (function, le) (rate(baseveo_functions_call_duration_seconds_bucket[5m])))` |
| How long do they wait? | `histogram_quantile(0.95, sum by (function, le) (rate(baseveo_functions_call_wait_seconds_bucket[5m])))` |
| Which part starts a process? | `sum by (function) (rate(baseveo_functions_cold_starts_total[5m])) / sum by (function) (rate(baseveo_functions_call_wait_seconds_count[5m]))` |
| Which function uses the CPU? | `sum by (function) (rate(baseveo_functions_cpu_seconds_total[5m]))` |
| Is the service full? | `baseveo_functions_processes_busy / baseveo_functions_processes_maximum` |

### Alerts

These thresholds suit a first install. Raise one only if you know why it is crossed:

```yaml title="baseveo-functions.yml"
groups:
  - name: baseveo-functions
    rules:
      - alert: FunctionsNotMeasured
        expr: up{job="baseveo-functions"} == 0
        for: 2m
      - alert: FunctionsUnavailable
        expr: sum by (function) (increase(baseveo_functions_calls_total{result="functions_unavailable"}[5m])) > 0
      - alert: FunctionBusy
        expr: |
          sum by (function) (rate(baseveo_functions_calls_total{result="function_busy"}[5m]))
            / sum by (function) (rate(baseveo_functions_calls_total[5m])) > 0.01
        for: 5m
      - alert: FunctionFails
        expr: |
          sum by (function) (rate(baseveo_functions_calls_total{result=~"function_error|function_crashed|function_timeout|background_failed"}[5m]))
            / sum by (function) (rate(baseveo_functions_calls_total[5m])) > 0.05
        for: 10m
      - alert: FunctionsWait
        expr: histogram_quantile(0.95, sum by (function, le) (rate(baseveo_functions_call_wait_seconds_bucket[10m]))) > 0.5
        for: 10m
      - alert: FunctionsNearlyFull
        expr: baseveo_functions_processes_busy / baseveo_functions_processes_maximum >= 0.9
        for: 10m
      - alert: FunctionProcessesDoNotStart
        expr: increase(baseveo_functions_processes_failed_total[10m]) > 0
      - alert: FunctionDeploymentsFail
        expr: increase(baseveo_functions_deployments_failed_total{reason=~"function_does_not_start|functions_unavailable"}[15m]) > 0
      - alert: FunctionCallsNotRecorded
        expr: increase(baseveo_functions_calls_not_recorded_total[15m]) > 0
```

| Alert | First look |
| --- | --- |
| `FunctionsNotMeasured` | `readyz`, then `docker compose ps functions` and its logs. The key may have changed too |
| `FunctionsUnavailable` | `readyz`: PostgreSQL is away, or a key of `FUNCTIONS_ENCRYPTION_KEYS` is missing |
| `FunctionBusy` | the function is slow, or needs more `processes`. Move long work to [`enqueue`](#work-after-the-answer) |
| `FunctionFails` | `baseveo functions logs <name> --remote`. If it began with a deployment, go back: `baseveo functions rollback <name> --remote` |
| `FunctionsWait` | many cold starts, or all processes busy: the queries above tell which |
| `FunctionsNearlyFull` | find the function that takes the CPU or the time. Raise `FUNCTIONS_PROCESSES` only with the memory for it |
| `FunctionProcessesDoNotStart` | the logs of the service, then the memory and the disk of the server |
| `FunctionDeploymentsFail` | what `baseveo functions deploy` answered. The version before still runs |
| `FunctionCallsNotRecorded` | PostgreSQL is slow or away, or functions write too much. The calls themselves ran |

## Operate

- **Watch** the service, its metrics and its logs: see [Watch](#watch).
- **Back up** `compose/.env` apart from the database. The functions and their secrets are in the database's backup, but the key that decrypts them, `FUNCTIONS_ENCRYPTION_KEYS`, is not. Without it, the functions that have secrets answer 503.
- **Restore**: put the key back first. Calls that waited when the backup was made run again after a restore.
- **Stop a function at once**: `baseveo functions disable <name> --remote`. If a secret leaked, revoke it at its provider, then set the new one.
- **Upgrade** as [for every service](/docs/self-hosting/upgrading/). The calls under way end first, which takes up to 150 seconds. On Ubuntu and Debian, load the AppArmor profile again.
- **Replace the encryption key** or turn functions off: see [the settings of your install](/docs/self-hosting/docker-compose/edge-functions/).

## Settings and limits

All the settings of `function.json` are optional:

| Setting | Default | |
| --- | --- | --- |
| `access` | `"user"` | `"user"`, `"key"` or `"public"` |
| `context` | `"process"` | `"request"` starts each call from nothing |
| `timeout_seconds` | 150 | up to 900. A client that waits gets its answer in 150 at most |
| `cpu_milliseconds` | 2000 | up to 30000 |
| `memory_mib` | 256 | 128 to 512 |
| `processes` | 4 | calls of this function at the same moment |
| `schedules` | none | up to 20 |
| `tcp` | none | other servers to reach, such as `"smtp.example.com:587"` |

- **Network**: public addresses over HTTP and HTTPS, and what `tcp` lists. Private addresses, your internal services and your database are refused.
- **Files**: put templates and fonts in `baseveo/functions/<name>/assets/` and read them at `./assets/`. Nothing else is on the disk, and nothing stays there.
- **Sizes**: 10 MiB for a request, 1 MiB for a call that nobody waits for, 20 MiB for a version.
- **Subprocesses** and native packages do not run.

## When something fails

| Code | Cause | What to do |
| --- | --- | --- |
| 404 `service_disabled` | the project does not run functions | turn them on in your install |
| 404 `function_not_found` | no such function, or it is disabled | `baseveo functions list` |
| 401 | the key or the token is missing, wrong or over | sign in again, or review `access` |
| 429 `function_busy` | too many calls at the same moment | the function did not start: call again later, or raise `processes` |
| 500 `function_error` | the function threw an error | read its logs |
| 502 `function_crashed` | the process stopped, often for lack of memory | read its logs, raise `memory_mib` |
| 503 `functions_unavailable` | the service is full, stopping, or cannot decrypt | look at `readyz` and the service's log |
| 504 `function_timeout` | time or CPU time is over | `enqueue` the work, or raise the limit |
| 508 `function_loop` | functions call each other more than 4 times in a row | |

After a 429 or a 503, nothing ran. After a 502 or a 504, part of the work may be done: check before you call again. An error answer never shows the error itself to the caller.

## Come from Supabase or Appwrite

From **Supabase**, `Deno.serve(handler)` works as it is. Change these:

| Supabase | Baseveo |
| --- | --- |
| `supabase/functions/<name>/index.ts` | `baseveo/functions/<name>/index.ts` |
| `SUPABASE_URL`, `SUPABASE_ANON_KEY` | `BASEVEO_URL`, `BASEVEO_ANON_KEY` |
| `SUPABASE_SERVICE_ROLE_KEY` | not given: add it as a secret of the functions that need it |
| `SUPABASE_DB_URL` | not given: use the API, or a SQL function through `rpc` |
| `verify_jwt = true` | `"access": "user"`, the default. An `anon` key alone is refused; `"key"` accepts it |
| `verify_jwt = false` | `"access": "public"` |
| secrets of the project | secrets of each function |
| CORS headers and `OPTIONS` in each function | remove them: the gateway answers |
| `EdgeRuntime.waitUntil(promise)` | `context.waitUntil(promise)` |
| `pg_cron` with `pg_net` | `schedules` in `function.json` |
| database webhooks | `baseveo_functions.call_on_change` |

From **Appwrite**, the handler changes: `req` is a standard `Request`, and you return a `Response`.

| Appwrite | Baseveo |
| --- | --- |
| `req.bodyJson`, `req.path` | `await request.json()`, `new URL(request.url).pathname` |
| `res.json(value)`, `res.empty()` | `Response.json(value)`, `new Response(null, { status: 204 })` |
| `log`, `error` | `console.log`, `console.error` |
| header `x-appwrite-user-id` | `context.user?.id` |
| `createExecution(…, async: true)` | `baseveo.functions.enqueue(name)` |
| schedule in the console | `schedules` in `function.json` |
| events | triggers in Postgres |

Functions run on your server, in TypeScript or JavaScript only.
