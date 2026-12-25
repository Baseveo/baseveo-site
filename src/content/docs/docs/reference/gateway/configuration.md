---
title: "Configuration"
editUrl: "https://github.com/Baseveo/baseveo-gateway/edit/main/README.md"
prev: false
next: false
---

| Variable | Default | Role |
| --- | --- | --- |
| `JWT_PUBLIC_KEYS` | required | Access token public keys, comma-separated; `auth generate-signing-key` prints them. During a rotation, the old one and the new one |
| `ANON_KEY` | required, at least 32 bytes | Public key, distributed to client applications |
| `SERVICE_ROLE_KEY` | required, at least 32 bytes, different from `ANON_KEY` | Secret key, for servers only |
| `AUTH_SERVICE_SECRET`, `REST_SERVICE_SECRET`, `REALTIME_SERVICE_SECRET`, `STORAGE_SERVICE_SECRET`, `META_SERVICE_SECRET` | required for the services of the profile, at least 32 bytes, all different from each other and from the keys | Secret sent to each service; each one only knows its own (that service's `GATEWAY_SECRET`) |
| `FUNCTIONS_SERVICE_SECRET` | none | Turns edge functions on; same rules as the other secrets |
| `FUNCTIONS_DEPLOY_KEYS` | none | Keys that only deploy edge functions, `name:key` separated by commas; same rules as `SSR_APPLICATION_KEYS`, two keys per name during a replacement |
| `FUNCTIONS_URL` | `http://functions:8006` | Internal address of their service |
| `FUNCTIONS_RATE_LIMIT_PER_MINUTE` | `60000` | Requests per minute that all functions together send to the API |
| `FUNCTIONS_AUTH_RATE_LIMIT_PER_MINUTE` | `600` | Same, on the strictly limited routes |
| `FUNCTIONS_KEYLESS_RATE_LIMIT_PER_MINUTE` | `600` | Calls of functions without an API key, per minute and per client IP, apart from `RATE_LIMIT_PER_MINUTE` |
| `BASEVEO_PROFILE` | `full` | Services that run behind the gateway: `auth`, `api`, `backend` or `full`, see [Profiles](../profiles/) |
| `JWT_ISSUER` | `baseveo-auth` | Expected `iss` claim |
| `AUTH_URL`, `REST_URL`, `REALTIME_URL`, `STORAGE_URL`, `META_URL` | `http://auth:8001`, `http://rest:8002`, `http://realtime:8003`, `http://storage:8004`, `http://meta:8005` | Internal addresses of the services |
| `RATE_LIMIT_PER_MINUTE` | `600` | Requests per minute and per client IP |
| `AUTH_RATE_LIMIT_PER_MINUTE` | `30` | Same, on the strictly limited routes: sign-in, sign-up, email codes and second factor codes |
| `SSR_APPLICATION_KEYS` | none | Keys of server-rendered applications, as `name:key` pairs separated by commas; at most 2 keys for a name. A name has lowercase letters, digits, `-` and `_`, 63 at most. A key has at least 32 bytes and differs from every other key and secret. Without any, their sessions are off |
| `SSR_APPLICATION_RATE_LIMIT_PER_MINUTE` | `60000` | Requests per minute of a whole application |
| `SSR_APPLICATION_AUTH_RATE_LIMIT_PER_MINUTE` | `600` | Same, on the strictly limited routes |
| `RATE_LIMIT_IPV6_PREFIX` | `64` | IPv6 clients are counted by network: addresses that share their first this many bits (1 to 128) share one limit, since one subscriber usually holds a whole /64. IPv4 clients, also when they arrive as IPv4-mapped IPv6, are counted by address |
| `BODY_READ_TIMEOUT` | `30s` | How long a client may take to send a request body, counted from the start of the request, on every route but storage; beyond it, 408 `request_timeout`. See `UPSTREAM_TIMEOUT` for the answer |
| `STORAGE_BODY_READ_TIMEOUT` | `1h` | Same on `/storage/v1`, longer for file uploads: raise it if your users upload large files over slow links |
| `UPSTREAM_TIMEOUT` | `3m` | How long a service may take to start its answer, once it has the whole request; beyond it, 504 `gateway_timeout`. An answer that has started, a download or a WebSocket for example, has no time limit. Keep it above meta's `QUERY_TIMEOUT` (2 minutes by default), or long queries of the SQL editor get this error instead of their own |
| `TRUSTED_PROXIES` | none | Reverse proxies in front of the gateway, as IP addresses or CIDR ranges, comma-separated (`172.16.0.0/12,fd00::/8`); see [Behind a reverse proxy](../behind-a-reverse-proxy/) |
| `CORS_ALLOWED_ORIGINS` | none | Allowed origins, comma-separated; `*` for all |
| `CORS_ALLOWED_HEADERS` | none | Request headers of your applications that browsers may send, on top of Baseveo's own, comma-separated: `X-Idempotency-Key` for example |
| `PORT` | `8000` | Listening port |

The gateway refuses to start when a key or a service secret contains `change-me`, in any case: those are the example values of `compose/.env.example`. Generate each one with `openssl rand -base64 48`.

Generating a key: `openssl rand -base64 48`.
