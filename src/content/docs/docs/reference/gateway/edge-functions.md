---
title: "Edge functions"
editUrl: "https://github.com/Baseveo/baseveo-gateway/edit/main/README.md"
prev: false
next: false
---

`/functions/v1/{name}` calls a function of the project. The contract is [`functions.md`](https://github.com/Baseveo/baseveo-functions/blob/main/functions.md) in `baseveo-functions`.

- **Who may call** is a setting of the function, which its service applies. The gateway checks every credential that comes with the call and refuses a bad one, then says in `X-Baseveo-Key-Role` which key it saw: `anon`, `service_role` or `none`.
- **Without an API key**, the call goes to the service as `anon`, for the webhooks of other services. Its `Authorization` header is not checked: it is the provider's own. A key or a session of this project there gets 401. The rest of the service (`admin`, `executions`, probes) always needs a key.
- **A signed-in user's** access token stays in `Authorization`: the function calls the API as that user. For the session of a server-rendered application, auth gives an access token of 5 minutes at most in its place.
- **The `service_role` key** never reaches a function, even in `Authorization`.
- **A deploy key** of `FUNCTIONS_DEPLOY_KEYS` lets a CI deploy without the `service_role` key. It works in the `apikey` header, under `/functions/v1/admin` only: everywhere else it is an unknown key. The service then allows it to list, deploy and go back, and nothing more. Whoever deploys a function can read its secrets with it: protect this key.
- **What functions call**: they reach the API through this gateway, all from the address of their service. The service marks these calls with `Baseveo-Functions-Key`, derived from `FUNCTIONS_SERVICE_SECRET`. They then have their own limit, and `X-Baseveo-Function-Depth` says how many functions called each other. Any other `Baseveo-Function-*` header is removed.
- **The path** is normalized like any other: `a//b/../c` reaches the function as `a/c`.
