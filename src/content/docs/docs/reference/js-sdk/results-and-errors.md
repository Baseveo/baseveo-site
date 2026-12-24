---
title: "Handle results and errors"
editUrl: "https://github.com/Baseveo/baseveo-js/edit/main/README.md"
prev: false
next: false
description: "Check the error before using the returned data."
tableOfContents: false
toolPage: {"examples":[{"language":"ts","code":"const { error } = await client.from('todos').select('titel');\nif (error?.details.reason === 'unknown_column') {\n  console.log(`unknown column, did you mean ${error.details.suggestion}?`);\n}"},{"language":"ts","code":"const { data, error } = await baseveo.from('todos').select();\nif (error) {\n  console.error(error.code, error.message);\n}"}]}
---

Each call returns `{ data, error }`, never both. Server or network errors do not throw: `error` is a `BaseveoError` with `status` (0 without a response), `code` (`invalid_grant`, `permission_denied`, `network_error`, `timeout`…), `message`, `details` and `requestId`.

`requestId` is the ID the gateway gave the request (`X-Request-Id`); it finds the request in the logs, to attach to an `internal_error` report. It is absent when no response arrived.

`details` carries whatever more the server says, each field only if present: `reason` (precise case, such as `unknown_column` or `token_expired`), `parameter` (part of the request involved), `position`, `expected` (accepted values), `suggestion`, and for a Postgres error `sqlState`, `detail`, `hint`, `table`, `column`, `constraint` and `columns`. The server sends the SQLSTATE under the name `code`: the SDK renames it `sqlState`, since `code` is already the error's name there. Each service's `reason` values are listed in its README.
