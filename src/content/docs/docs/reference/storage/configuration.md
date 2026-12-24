---
title: "Configuration"
editUrl: "https://github.com/Baseveo/baseveo-storage/edit/main/README.md"
prev: false
next: false
---

| Variable | Default | Role |
| --- | --- | --- |
| `DATABASE_URL` | required | The login role requests run from: `NOINHERIT`, a member of `anon`, `authenticated` and `service_role` and of nothing else, owning nothing (checked at start-up). A `RESET ROLE` in a project's policy then stops at this role. `baseveo-infra` creates it as `baseveo_authenticator`; the `baseveo-rest` README shows the two statements |
| `OWNER_DATABASE_URL` | required | The owner of the `storage` schema (`baseveo_platform` in `baseveo-infra`): runs the migrations, and the service's own queries that run no project SQL (signed links, upload tokens, public files, orphan files). On first start it needs the right to create the request roles. When it is not the owner of the database, it must be a member of it: the migrations hand `storage.objects` to the database owner, who writes the project's policies |
| `GATEWAY_SECRET` | required | The service's own secret, which the gateway sends in `X-Baseveo-Gateway-Secret`; at least 32 bytes. Without it, every route except `/healthz` and `/readyz` answers 401 |
| `STORAGE_PATH` | `/data` | Folder for file contents |
| `MAX_FILE_SIZE` | `52428800` (50 MiB) | Maximum file size, in bytes |
| `STATEMENT_TIMEOUT` | `10s` | Maximum duration of an SQL query |
| `PORT` | `8004` | Listening port |

At start, then once a day, the service deletes the orphan files in `STORAGE_PATH` written more than an hour ago: contents no object points to, left by a hard stop between writing a file and recording it or by a removal that failed, and the temporary files of interrupted uploads. The hour spares an upload in progress, which writes its file before recording its row.

The search reads the directory progressively and asks the database about 1000 files at a time, so its memory does not grow with the number of files. A file is only deleted once the database has answered that nothing points to it: when a query fails or takes more than 30 seconds, its 1000 files stay, and the search goes on with the next ones, or gives up after 3 failures in a row. A file that cannot be deleted does not keep the others from being so. A stop of the service interrupts the search between two batches; the one at the next start goes through all the files again.

Each search that removed files, failed or was interrupted logs a line:

| Field | Meaning |
| --- | --- |
| `checked` | contents looked up in the database |
| `removed` | files deleted, temporary ones included |
| `skipped` | contents left alone because the database did not answer |
| `failed` | orphans the service could not delete: check the owner and the permissions of the files in `STORAGE_PATH` |
| `duration` | time taken |
| `error` | the first failure, with `orphan files not all removed` |

`skipped` and `failed` files only take up space: the next search tries again. `go test -tags integration -run '^$' -bench FileIDs ./internal/disk` measures the time and memory on directories of 10,000 and 100,000 files.

`GET /healthz` answers without the gateway secret: `{"service":"storage","status":"ok","version"}`, the version being the release tag, or `dev` for a local build. Through the gateway: `GET /storage/v1/healthz` with an API key.

`GET /readyz` says whether the service can serve requests now, where `/healthz` only says that its process runs. It answers 200, or 503 when the database does not answer or `STORAGE_PATH` cannot be written: `{"service":"storage","status":"unavailable","version":"v1.2.3","checks":{"database":"ready","files":"unavailable"}}`. The reason is in the service's log (`not ready`, then `ready again`), never in the answer. The service recovers by itself: restarting it would not help. The checks last 2 seconds at most, and nothing listens before the migrations are applied. In the image, `/storage healthcheck` asks for it and exits with 1 when the service is not ready.

Postgres 18 at minimum: replacing a file reads the old ID with `RETURNING old.file_id`.
