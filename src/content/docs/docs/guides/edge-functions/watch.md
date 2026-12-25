---
title: "Watch"
editUrl: "https://github.com/Baseveo/baseveo-site/edit/main/src/docs/guides/edge-functions/README.md"
prev: false
next: false
tableOfContents: false
---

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

- **No line**: the call was refused before the function, for its key, its user, its name or its rate. The `error` of the answer [says which](/docs/guides/edge-functions/when-something-fails/). The logs of `gateway` have the ID only if it could not reach the service.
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
| `FunctionBusy` | the function is slow, or needs more `processes`. Move long work to [`enqueue`](/docs/guides/edge-functions/work-after-the-answer/) |
| `FunctionFails` | `baseveo functions logs <name> --remote`. If it began with a deployment, go back: `baseveo functions rollback <name> --remote` |
| `FunctionsWait` | many cold starts, or all processes busy: the queries above tell which |
| `FunctionsNearlyFull` | find the function that takes the CPU or the time. Raise `FUNCTIONS_PROCESSES` only with the memory for it |
| `FunctionProcessesDoNotStart` | the logs of the service, then the memory and the disk of the server |
| `FunctionDeploymentsFail` | what `baseveo functions deploy` answered. The version before still runs |
| `FunctionCallsNotRecorded` | PostgreSQL is slow or away, or functions write too much. The calls themselves ran |
