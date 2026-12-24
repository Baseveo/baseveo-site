# Auth only

This guide installs sign-in without the rest of the platform: Postgres, the gateway and auth, on one server. It suits an application that already has its own backend and database. Accounts, sessions, second factors and emails work as in the whole stack, and you can add the other services later on the same data.

It follows the [Production install](/docs/self-hosting/production/) guide and only describes what changes. It needs a release newer than v0.11.1: earlier ones have no profiles.

## Choose the services

`COMPOSE_PROFILES`, in `compose/.env`, chooses the services. Four sets are supported, and no other:

| Profile | Services, besides Postgres and the gateway |
| --- | --- |
| `auth` | auth |
| `api` | auth, rest |
| `backend` | auth, rest, realtime, storage |
| `full` | auth, rest, realtime, storage, meta, Studio |

With `auth`, there is no API for your tables, no file storage and no Studio.

## Install

Do [What you need](/docs/self-hosting/production/what-you-need/) and [Get the release](/docs/self-hosting/production/get-the-release/) first. One domain name is enough: the second one is for Studio. Then, from the Infra checkout, choose the profile and create the passwords and keys it needs:

```bash
cp compose/.env.example compose/.env
chmod 600 compose/.env
sed -i 's|^COMPOSE_PROFILES=.*|COMPOSE_PROFILES=auth|' compose/.env
for name in POSTGRES_PASSWORD AUTH_DB_PASSWORD; do
  sed -i "s|^$name=$|$name=$(openssl rand -hex 24)|" compose/.env
done
for name in ANON_KEY SERVICE_ROLE_KEY AUTH_SERVICE_SECRET; do
  sed -i "s|^$name=$|$name=$(openssl rand -base64 48)|" compose/.env
done
sed -i "s|^MFA_ENCRYPTION_KEY=$|MFA_ENCRYPTION_KEY=$(openssl rand -base64 32)|" compose/.env
```

Then complete `compose/.env`:

- `JWT_SIGNING_KEY` and `JWT_PUBLIC_KEYS`, printed by the command of the [Secrets](/docs/self-hosting/production/secrets/) page;
- `BASEVEO_DOMAIN` and `ACME_EMAIL`, as in [Domain and HTTPS](/docs/self-hosting/production/domain-and-https/);
- the `SMTP_*` settings and `SITE_URL`, as in [Email](/docs/self-hosting/production/email/).

Leave the other passwords and secrets empty, and `STUDIO_DOMAIN` and the `DASHBOARD_*` settings as they are: this profile does not use them.

```bash
docker compose config --quiet
docker compose pull --ignore-buildable
docker compose build postgres
docker compose up -d --no-build --wait
docker compose ps
```

`up --wait` returns once auth and the gateway can serve requests. If a value is missing, the stack does not start: the logs of `database-users`, `gateway` or `caddy` name it.

## Check the installation

Create an account, from any machine, with your anon key and an address you can read:

```bash
curl -s https://api.example.com/auth/v1/signup -H "apikey: $ANON_KEY" -d '{"email":"you@example.com","password":"correct horse battery"}'
```

Open the link of the confirmation email, then sign in:

```bash
curl -s 'https://api.example.com/auth/v1/token?grant_type=password' -H "apikey: $ANON_KEY" -d '{"email":"you@example.com","password":"correct horse battery"}'
```

The answer holds an `access_token` and a `refresh_token`. The services left out say so:

```bash
curl -s https://api.example.com/rest/v1/todos -H "apikey: $ANON_KEY"
```

```json
{"error":"service_disabled","message":"the service behind /rest/v1 is not enabled here","expected":["/auth/v1"]}
```

This is a 404. Studio has no address either: Caddy only serves `BASEVEO_DOMAIN`, so no dashboard is exposed.

## Check users in your backend

Your application sends its access token to your backend in the `Authorization` header. The backend has two ways to check it:

- **Ask auth**, from any language: `GET /auth/v1/user` with the token answers 200 and the user, or 401. It is one request per check, and it sees a deleted account at once.
- **Check the signature** in Go, without a request, with the `accesstoken` package of [`baseveo-go`](https://github.com/Baseveo/baseveo-go) and the keys of `JWT_PUBLIC_KEYS`. A token stays valid until it expires, 15 minutes by default.

```bash
curl -s https://api.example.com/auth/v1/user -H "apikey: $ANON_KEY" -H "Authorization: Bearer $ACCESS_TOKEN"
```

Access tokens are signed with ML-DSA-65 and Ed25519 together, which common JWT libraries do not support: use one of these two ways. See [Sessions and users](/docs/reference/auth/sessions/).

## Backups

`compose/backup.sh` works as in [Backup and restore](/docs/self-hosting/backup/). Without the storage service, the backup folder holds an empty marker, `storage.disabled`, in place of the files. Restore it with the same `COMPOSE_PROFILES`; you can add services afterwards.

## Add services

Accounts, sessions and second factors stay in place. Take a backup first, then create the values that the larger profile needs. This fills in those of every profile and changes none that is already set:

```bash
for name in API_DB_PASSWORD AUTHENTICATOR_DB_PASSWORD PLATFORM_DB_PASSWORD REALTIME_DB_PASSWORD; do
  sed -i "s|^$name=$|$name=$(openssl rand -hex 24)|" compose/.env
done
for name in REST_SERVICE_SECRET REALTIME_SERVICE_SECRET STORAGE_SERVICE_SECRET META_SERVICE_SECRET; do
  sed -i "s|^$name=$|$name=$(openssl rand -base64 48)|" compose/.env
done
```

Set `COMPOSE_PROFILES` to `api`, `backend` or `full`. For `full`, also set `STUDIO_DOMAIN` and the dashboard account, as in [Studio and its password](/docs/self-hosting/production/studio-and-its-password/). Then start the stack again:

```bash
docker compose config --quiet
docker compose pull --ignore-buildable
docker compose up -d --no-build --wait
```

Sign in with an existing account to check. To go back to a smaller profile, stop everything first with `docker compose --profile "*" down`, which keeps the data, then change `COMPOSE_PROFILES` and start again. Once the stack has stored files, `compose/backup.sh` refuses a profile without storage: go back to `backend` or `full` to back up.
