---
title: "Secrets"
editUrl: "https://github.com/Baseveo/baseveo-site/edit/main/src/docs/guides/production/README.md"
prev: false
next: false
tableOfContents: false
---

```bash
cp compose/.env.example compose/.env
chmod 600 compose/.env
```

Fill in the empty values of `compose/.env`. The stack refuses to start while a required value is empty, and the gateway, Studio and the services refuse any key or secret that contains `change-me`, the marker of example values:

| Variable | Generate with | Role |
| --- | --- | --- |
| `POSTGRES_PASSWORD`, `API_DB_PASSWORD`, `AUTH_DB_PASSWORD`, `REALTIME_DB_PASSWORD`, `AUTHENTICATOR_DB_PASSWORD`, `PLATFORM_DB_PASSWORD` | `openssl rand -hex 24` each | Postgres superuser and the users the services connect as. `AUTHENTICATOR_DB_PASSWORD` is the login role that the requests of rest, storage and realtime run from: it can reach nothing but `anon`, `authenticated` and `service_role`. `PLATFORM_DB_PASSWORD` is the owner of the internal schemas, for the migrations of rest and storage: never use it for your own migrations |
| `ANON_KEY`, `SERVICE_ROLE_KEY` | `openssl rand -base64 48` each | Project API keys: the anon key ships in your apps, the service role key stays on servers |
| `AUTH_SERVICE_SECRET`, `REST_SERVICE_SECRET`, `REALTIME_SERVICE_SECRET`, `STORAGE_SERVICE_SECRET`, `META_SERVICE_SECRET` | `openssl rand -base64 48` each | What the gateway sends each service (its `GATEWAY_SECRET`), so that only the gateway can call it |
| `JWT_SIGNING_KEY`, `JWT_PUBLIC_KEYS` | the command below | Key pair that signs access tokens |
| `MFA_ENCRYPTION_KEY` | `openssl rand -base64 32` | Encrypts second factor secrets; leave empty to turn second factors off |

These commands fill in the passwords, keys and service secrets that are still empty:

```bash
for name in POSTGRES_PASSWORD API_DB_PASSWORD AUTH_DB_PASSWORD REALTIME_DB_PASSWORD AUTHENTICATOR_DB_PASSWORD PLATFORM_DB_PASSWORD; do
  sed -i "s|^$name=$|$name=$(openssl rand -hex 24)|" compose/.env
done
for name in ANON_KEY SERVICE_ROLE_KEY AUTH_SERVICE_SECRET REST_SERVICE_SECRET \
  REALTIME_SERVICE_SECRET STORAGE_SERVICE_SECRET META_SERVICE_SECRET; do
  sed -i "s|^$name=$|$name=$(openssl rand -base64 48)|" compose/.env
done
```

The signing key pair combines ML-DSA-65 and Ed25519, which OpenSSL cannot produce; the auth service prints both lines, ready to paste:

```bash
docker run --rm "ghcr.io/baseveo/baseveo-auth:${BASEVEO_VERSION:?select the Infra release first}" generate-signing-key
```

Keep a copy of `compose/.env` outside the server, for example in a password manager: a backup cannot be used without it. Losing `JWT_SIGNING_KEY` invalidates every access token already issued; losing `MFA_ENCRYPTION_KEY` makes every enrolled second factor unusable, for good.
