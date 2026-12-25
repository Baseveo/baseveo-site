---
title: "Errors"
editUrl: "https://github.com/Baseveo/baseveo-gateway/edit/main/README.md"
prev: false
next: false
---

Error format: `{"error", "message"}`, plus `reason`, `parameter` and `expected` when they have a value. Every error response carries `X-Content-Type-Options: nosniff`.

| Status | `error` | `reason` | Notes |
| --- | --- | --- | --- |
| 404 | `not_found` | `unknown_service` | `expected` lists the prefixes of the enabled services |
| 404 | `service_disabled` | | the profile leaves this service out, see [Profiles](../profiles/); `expected` lists the prefixes of the enabled ones |
| 429 | `rate_limited` | `request_limit`, or `sign_in_limit` on strictly limited routes; `application_limit` for a whole server-rendered application; `functions_limit` for the calls that functions make | `Retry-After`, and the delay in the message |
| 404 | `not_found` | `unknown_route` | a route that auth keeps for the gateway |
| 400 | `invalid_request` | `missing_application_key`, `conflicting_credentials` (a session with the `service_role` key, or for a service that does not take one), `invalid_client_ip` | see [Server-rendered applications](../server-rendered-applications/) |
| 401 | `invalid_application` | `unknown_application_key` | |
| 401 | `invalid_session` | `unknown_session`, `session_expired`, `session_revoked`, `session_replaced` | auth's answer |
| 503 | `session_check_unavailable` | | auth did not say whether the session is valid: keep it and try again. The log line is `session check failed` |
| 401 | `invalid_api_key` | `missing_api_key` (absent, or in the URL of a route that only reads it from the header), `unknown_api_key`, `key_not_allowed_in_query` (`service_role` key in the URL: send it in the `apikey` header) | `parameter` is `apikey` |
| 401 | `invalid_token` | `token_expired` (genuine but expired token: refresh the session), `invalid_token` | `WWW-Authenticate: Bearer error="invalid_token"` |
| 403 | `forbidden` | `role_not_allowed` | `expected` gives the required role |
| 408 | `request_timeout` | `body_too_slow` | the request body did not arrive within `BODY_READ_TIMEOUT` (`STORAGE_BODY_READ_TIMEOUT` on `/storage/v1`) |
| 503 | `service_unavailable` | | the service could not be reached, or closed the connection; the message names its prefix. A service can also answer 503 itself, with its own code |
| 504 | `gateway_timeout` | | the service did not start its answer within `UPSTREAM_TIMEOUT`; it may have done what was asked, so check before sending a write again |

The log line `upstream request failed` gives the code in `answer`, with the request ID and the cause.

A token's signature is checked before its expiry: a forged token never gets `token_expired`.
