# Production install

This guide runs the whole stack on one Linux server with Docker Compose, the same stack as [Docker Compose](/docs/self-hosting/docker-compose/), plus Caddy in front of it for HTTPS. Any provider works: a virtual server, a dedicated one, or a machine of your own.

To run only sign-in in front of your own backend, see [Auth only](/docs/self-hosting/auth-only/).

Each service runs as one instance, on one server: there is no failover. Plan for short interruptions during upgrades, and keep [backups](/docs/self-hosting/backup/).

## What you need

- A Linux server with Docker Engine and the Compose plugin, version 2.24.4 or later (`docker compose version`). Size its disk for the database, the uploaded files and a few local backups.
- Two domain names, one for the API and one for Studio, for example `api.example.com` and `studio.example.com`, each with an `A` record (and `AAAA` for IPv6) pointing to the server.
- Ports 80 and 443 open to the internet, TCP, plus 443 UDP for HTTP/3. Port 80 is needed for the certificate and redirects to HTTPS. Nothing else needs to be reachable, except SSH for you.
- An SMTP account to send email: your provider's, or a transactional email service.

Docker opens the ports it publishes in the firewall by itself, bypassing tools such as `ufw`. The production files only publish Caddy's ports 80 and 443: do not add `ports` to any other service.

## Get the release

Use the Infra tag named in the [CLI release](https://github.com/Baseveo/baseveo-cli/releases). You need Git. The images are public: no registry login is needed. Run the following in Bash. Enter an actual version, including the leading `v`.

```bash
set -e
read -r -p "Baseveo release tag: " version
git clone --branch "$version" --single-branch https://github.com/Baseveo/baseveo-infra.git || exit 1
cd baseveo-infra || exit 1
```

All server commands run from this directory. The production overlay supplies Caddy and the release overlay selects the published application images, including Studio. PostgreSQL builds from this checkout. Repeat these exports in every new shell, including for backup and recovery. Confirm the selected tag matches the release you chose.

```bash
export COMPOSE_FILE=compose/docker-compose.yml:compose/docker-compose.production.yml:compose/docker-compose.release.yml
BASEVEO_VERSION=$(git describe --tags --exact-match --match 'v[0-9]*' HEAD) || exit 1
export BASEVEO_VERSION
echo "$BASEVEO_VERSION"
```

## Secrets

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
| `MFA_ENCRYPTION_KEY` | `openssl rand -base64 32` | Encrypts second factor secrets; leave empty to turn second factors off. To replace it later, see [Rotate the MFA key](#rotate-the-mfa-key) |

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

### Rotate the MFA key

Several MFA keys can be configured: all of them open stored secrets and recognize recovery codes, and one encrypts. `MFA_ENCRYPTION_KEY` is the key `legacy`; `MFA_ENCRYPTION_KEYS` lists the others as `ID:key`, comma separated; `MFA_ENCRYPTION_KEY_ID` names the one that encrypts. To replace the key without signing anyone out:

1. Generate a key with `openssl rand -base64 32`. Add it with an ID of your choice, such as `MFA_ENCRYPTION_KEYS=2027:<new key>`, set `MFA_ENCRYPTION_KEY_ID=legacy`, and restart auth with `docker compose up -d auth`.
2. Set `MFA_ENCRYPTION_KEY_ID=2027` and restart auth again: new secrets and recovery codes use the new key.
3. Reseal the stored secrets, then see what each key still protects:
   ```bash
   docker compose run --rm auth mfa-keys rotate
   docker compose run --rm auth mfa-keys status
   ```
   `rotate` works in batches while sign-ins go on. Stopped, it resumes when run again. Its output gives counts and factor IDs, never a secret.
4. Recovery codes cannot be resealed: the old key stays needed until `status` shows nothing left for it, once their users have used them or generated new ones. Then remove it from `compose/.env`.

Keep the old key with the backups taken before the rotation, for as long as you keep them: a restored factor or recovery code needs the key that wrote it. Auth refuses to start when a key still in use is missing, and names it with its counts. The [auth reference](/docs/reference/auth/second-factor/) gives the details, including how to go back to an earlier release.

To keep the keys out of `compose/.env`, for example in a file written by your secret manager, put one `ID:key` per line in a file that belongs to the auth user, 65532, with mode 0400, `legacy` included. Then point to it and add the keyring overlay to the exports, with `MFA_ENCRYPTION_KEY` and `MFA_ENCRYPTION_KEYS` empty in `compose/.env`:

```bash
sudo install -o 65532 -g 65532 -m 0400 /dev/stdin /etc/baseveo/mfa-encryption-keys
echo MFA_ENCRYPTION_KEYS_HOST_FILE=/etc/baseveo/mfa-encryption-keys >> compose/.env
export COMPOSE_FILE=$COMPOSE_FILE:compose/docker-compose.mfa-keys-file.yml
```

Paste the keys, then press Ctrl-D. The keys then stay out of `docker compose config` and of the container's environment.

## Domain and HTTPS

```bash
BASEVEO_DOMAIN=api.example.com
STUDIO_DOMAIN=studio.example.com
ACME_EMAIL=admin@example.com
```

Caddy obtains a certificate for `BASEVEO_DOMAIN` and `STUDIO_DOMAIN` from Let's Encrypt when it starts, and renews them by itself; `ACME_EMAIL` receives the certificate authority's notices. Both DNS records must already point to the server, otherwise the certificate request fails, and the certificate authority limits how often you can retry.

On `BASEVEO_DOMAIN`, Caddy sends the public API's routes (`/auth/v1`, `/rest/v1`, `/realtime/v1`, `/storage/v1`, `/healthz`) to the gateway and answers 404 to anything else. `STUDIO_DOMAIN` serves the dashboard: `https://studio.example.com` opens Studio. Two host names keep Studio's pages, and the server that calls the API with the `service_role` key on their behalf, in another origin than the API's, so that the browser keeps them apart.

`/meta/v1`, the API that runs any SQL with the `service_role` key, is not public: Studio reaches it through the gateway inside the Docker network. If a tool of yours needs it from outside, add `/meta/v1 /meta/v1/*` to the `@api` matcher in `compose/caddy/Caddyfile`, and keep the `service_role` key on that tool's server.

### Client addresses and the rate limit

The gateway limits requests per client address: `RATE_LIMIT_PER_MINUTE` (600) in general and `AUTH_RATE_LIMIT_PER_MINUTE` (30) on sign-in and sign-up. Behind a proxy, every request comes from the proxy's address, so all clients would share one limit. The production file therefore sets the gateway's `TRUSTED_PROXIES` to `EDGE_SUBNET`, a small network that only Caddy and the gateway share: the gateway reads the client address from the `X-Forwarded-For` header that Caddy sets, and ignores that header from any other peer.

`EDGE_SUBNET` defaults to `172.31.255.0/28`. Change it only if that range is already used on the server (`ip route` lists the ones in use).

If you already run another reverse proxy on the server instead of Caddy, leave out the production file's Caddy service, keep the gateway unpublished or published on `127.0.0.1` only, and set `TRUSTED_PROXIES` to the address your proxy connects from. Make sure the proxy replaces `X-Forwarded-For` rather than passing on the one the client sent, or appends the client address to it: the gateway reads the header from the right.

Give that proxy, and any load balancer in front of the gateway, room for 16 KB request headers: an access token fits in 8 KB today, and the extra room keeps a later change of keys or algorithms from depending on the last few hundred bytes. For nginx, whose default is 8 KB per header line:

```nginx
large_client_header_buffers 4 16k;
```

Caddy accepts much larger headers by default.

## Email

Set the mail delivery options in `compose/.env`. Replace the example addresses and credentials with your own.

```bash
SITE_URL=https://app.example.com
SMTP_HOST=smtp.example.com
SMTP_PORT=587
SMTP_USERNAME=...
SMTP_PASSWORD=...
SMTP_SENDER='Example <no-reply@example.com>'
```

`SITE_URL` is the page of your application that the links in emails open (confirmation, password reset, sign-in link); `ADDITIONAL_REDIRECT_URLS` lists other origins they may open, comma separated. Port 587 uses STARTTLS, 465 TLS from the start; credentials are only sent over an encrypted connection.

Set up email before going live. With SMTP configured, sign-up requires a confirmed address, and it answers the same way whether or not an account already exists. Without it, no confirmation or reset email goes out and sign-up tells anyone whether an address has an account. Set up SPF and DKIM for the sender's domain with your email provider, so that the emails are not marked as spam.

## Browsers

`CORS_ALLOWED_ORIGINS` lists the origins of the web applications that call the API, comma separated, for example `https://app.example.com`. Studio needs none: its pages call its own server, which calls the gateway.

## Studio and its password

Studio is served on `STUDIO_DOMAIN`. Its server holds the `SERVICE_ROLE_KEY` and calls the gateway with it, so the key never reaches the browser. Studio asks for no password itself: Caddy asks for the dashboard account before any of its pages, with HTTP basic authentication.

```bash
DASHBOARD_USERNAME=admin
DASHBOARD_PASSWORD_HASH='$2a$14$...'
```

Generate the password rather than choosing one, and keep it in your password manager:

```bash
openssl rand -base64 24
```

Caddy does not limit how many passwords a client may try; 24 random bytes are too many to guess. Caddy keeps a hash of the password, not the password: hash it, pasting the generated password when asked:

```bash
docker run --rm -it caddy:2 caddy hash-password
```

Paste the hash between single quotes, so that Docker Compose leaves its `$` signs alone. Without these two variables the stack does not start, so that Studio is never served without a password.

Whoever has this password has full control of the database: Studio's SQL editor bypasses row level security. It is one shared account, with no second factor and no record of who did what; accounts of their own come with Baseveo Cloud.

### Allowed addresses

To keep Studio away from the rest of the internet, list the addresses or ranges that may reach it, space separated:

```bash
DASHBOARD_ALLOWED_IPS=203.0.113.4 198.51.100.0/24
```

Caddy answers 403 to any other address before asking for the password, so a refused request also costs the server no password check. The API's routes are not affected. Left empty, Studio is reachable from anywhere.

Caddy checks the address the connection comes from. If another proxy or a CDN sits in front of Caddy, every request comes from that proxy: list the proxy's addresses, and restrict who reaches Studio on the proxy itself.

## Studio through an SSH tunnel

The strictest setup only lets the server itself reach Studio, and you reach it through SSH. On the server, find its own address, the first one printed by:

```bash
hostname -I
```

and allow only that address, for example:

```bash
DASHBOARD_ALLOWED_IPS=203.0.113.10
```

Do not use `127.0.0.1`: Docker hands a connection from the server's loopback to Caddy from the address of its own network, so Caddy never sees `127.0.0.1`. A connection to the server's own address keeps that address.

Then, on your machine, open the tunnel and leave it running:

```bash
ssh -N -L 8443:203.0.113.10:443 you@203.0.113.10
```

Caddy picks the site by name and serves its certificate, so the browser must use `STUDIO_DOMAIN`: add `127.0.0.1 studio.example.com` to `/etc/hosts` on your machine, and open `https://studio.example.com:8443`. Remove the line when you are done.

Every setting of a service is listed in its [reference page](/docs/reference/auth/).

## Start

Run the commands from the Infra checkout with the [release exports](#get-the-release) set.

```bash
docker compose config --quiet
docker compose pull --ignore-buildable
docker compose build postgres
docker compose up -d --no-build --wait
docker compose ps
```

Check the application image digests against the release manifest. `up --wait` returns once every service can serve requests, and each one should be `healthy`. `caddy` has no health check, and `database-users` has ended: it only prepares the database users. Then run the Auth health check from any machine with your anon key.

```bash
curl -s https://api.example.com/auth/v1/healthz -H "apikey: $ANON_KEY"
```

The probe answers `{"service":"auth","status":"ok",...}`. Open `https://studio.example.com` in a browser: it asks for the dashboard account, then shows Studio. If Caddy could not get a certificate, `docker compose logs caddy` says why.

Every service restarts with Docker, so with the server, unless you stopped it yourself.

## Data on disk

Postgres keeps the database in the `baseveo_postgres-data` volume, the storage service the uploaded files in `baseveo_storage-data`, and Caddy its certificates in `baseveo_caddy-data`. Docker keeps volumes under `/var/lib/docker/volumes`: watch that disk's free space, as [Monitoring](#disk) explains. `docker compose down` keeps them; `docker compose down -v` deletes them, data included.

## Monitoring

Baseveo does not ship a monitoring service. It gives you what an external one needs: a health probe per service, the containers' status and their logs. Use an uptime checker, any service outside your server that calls a URL every minute or so and alerts you when the answer changes: one on the server itself goes down with it.

## Health probes

Give the uptime checker these URLs, with `api.example.com` replaced by your `BASEVEO_DOMAIN`:

| URL | Header |
| --- | --- |
| `https://api.example.com/healthz` | none: the gateway answers without a key |
| `https://api.example.com/auth/v1/healthz` | `apikey`: your anon key |
| `https://api.example.com/rest/v1/healthz` | `apikey`: your anon key |
| `https://api.example.com/realtime/v1/healthz` | `apikey`: your anon key |
| `https://api.example.com/storage/v1/healthz` | `apikey`: your anon key |

The anon key is public, it already ships in your applications, so the uptime checker may hold it. Each probe answers 200 with the service's name, status and version:

```bash
curl -s https://api.example.com/rest/v1/healthz -H "apikey: $ANON_KEY"
```

```json
{"service":"rest","status":"ok","version":"v1.0.0"}
```

A probe only says that the service's process answers. It does not touch the database: with Postgres stopped, every probe still answers 200 while every read fails. `/readyz` in place of `/healthz` says whether the service can serve requests now: it answers 503 while the database is down. Watch it too if you want an alert for such an outage.

## A read through the API

To know that requests actually reach the data, add a check that reads a row through the API, the way your applications do. Create a table that exists only for it, with a [migration](/docs/guides/getting-started/#create-a-table) like any other:

```sql
CREATE TABLE monitoring_probe (id integer PRIMARY KEY);
INSERT INTO monitoring_probe VALUES (1);
ALTER TABLE monitoring_probe ENABLE ROW LEVEL SECURITY;
GRANT SELECT ON monitoring_probe TO anon;
CREATE POLICY monitoring_probe_read ON monitoring_probe FOR SELECT TO anon USING (true);
```

The table holds nothing secret, so the anon key may read it. Then have the uptime checker call this URL with the `apikey` header set to the anon key, and look for `"id":1` in the answer:

```bash
curl -s "https://api.example.com/rest/v1/monitoring_probe?select=id" -H "apikey: $ANON_KEY"
```

```json
[{"id":1}]
```

This check goes through Caddy, the gateway, the rest service and Postgres. When it fails while the probes answer 200, look at the data path first: Postgres, its disk, and the rest service's logs.

## Backups

A backup that silently stopped running is found the day you need it. Most uptime checkers also offer heartbeat checks: they give you a URL to call, and alert you when it has not been called for a given time. Call it at the end of the [scheduled backup](/docs/self-hosting/backup/#every-day-and-off-the-server), only when the backup succeeded, and set the check to expect a call every 24 hours, with an hour or two of grace:

```bash
compose/backup.sh >>backups/backup.log 2>&1 && curl -fsS -m 10 --retry 3 https://heartbeat.example.com/your-check-id
```

If a script then copies the backup off the server, call the heartbeat after that copy instead, so that the alert also covers it.

## Disk

The disk fills slowly, then every service fails at once. What grows:

- the Postgres volume, `baseveo_postgres-data`, with your data and its indexes;
- the storage volume, `baseveo_storage-data`, with the uploaded files;
- the local backups, `backups/` in the Infra checkout, one folder per backup, until you remove old ones;
- the images of earlier releases, kept after each upgrade until you remove them;
- the containers' logs, bounded: each container keeps at most five files of 20 MB.

See where the space goes with:

```bash
df -h /var/lib/docker
docker system df -v
du -sh backups
```

Set an alert when the disk is 80 % full, on your provider's monitoring if it has one, or with a heartbeat check that a scheduled job calls only while usage is below the threshold:

```bash
# crontab -e, every 15 minutes
*/15 * * * * [ "$(df --output=pcent /var/lib/docker | tail -1 | tr -dc 0-9)" -lt 80 ] && curl -fsS -m 10 https://heartbeat.example.com/your-disk-check-id
```

## Certificates

Caddy renews the certificates by itself, well before they expire. Turn on the uptime checker's certificate expiry alert, most have one, for both `BASEVEO_DOMAIN` and `STUDIO_DOMAIN`: it catches a renewal that failed, for example after a DNS change. `docker compose logs caddy` says why.

## When something fails

From the Infra checkout, with the [release exports](#get-the-release) set:

```bash
docker compose ps
docker compose logs --since 1h rest
```

`docker compose ps` shows each service's state: a service that keeps restarting has crashed, and its logs say why. A service that lost what it needs, such as the database, is shown as `unhealthy`, and becomes `healthy` again by itself once it is back.

Every response that goes through the gateway carries an `X-Request-Id` header. The gateway passes the same ID to the service, and every line the service logs about that request, an error for example, carries it as `request_id=` followed by the ID. When a client reports a failure, ask for the header and search every service's logs for it:

```bash
docker compose logs --since 24h | grep 'request_id=G33U72IYQCXWLLH5PDFP37RJOR'
```

The services log errors, not every request: a request that succeeded leaves no line.

## What to do with each alert

Try each alert once before going live: stop the service it watches, for example `docker compose stop rest`, wait for the alert, start it again, and check that the alert clears.

| Alert | First look | Recovered when |
| --- | --- | --- |
| `/healthz` of the gateway | `docker compose ps`, `docker compose logs --since 1h gateway caddy`, the DNS records and the server itself | the probe answers 200 again |
| A service's probe | `docker compose ps`, `docker compose logs --since 1h <service>` | the probe answers 200 again |
| The read through the API, probes fine | `docker compose ps postgres`, `docker compose logs --since 1h postgres rest`, the disk | the check finds `"id":1` again |
| Disk | `df -h`, `docker system df -v`, `du -sh backups`; remove backups already copied off the server, or unused images with `docker image prune -a` | usage is back below the threshold |
| Backup heartbeat | `tail -n 50 backups/backup.log`, then run the backup by hand | the next backup succeeds and calls the heartbeat |
| Certificate expiry | `docker compose logs caddy`, the DNS records, ports 80 and 443 | the checker sees a certificate with a new expiry date |

## Before going live

- [ ] `https://api.example.com` and `https://studio.example.com` answer with a valid certificate, and `http://` redirects to them.
- [ ] `https://api.example.com/meta/v1/schemas` answers 404, unless you chose to expose it.
- [ ] Only ports 22, 80 and 443 are reachable from outside: `docker compose ps` shows published ports on `caddy` only.
- [ ] Every required value of `compose/.env` is set and none contains `change-me`; the file is readable by its owner only (`chmod 600`), and a copy is kept outside the server.
- [ ] `SERVICE_ROLE_KEY` appears in no client application, only `ANON_KEY` does.
- [ ] Opening `https://studio.example.com` asks for the dashboard account, or answers 403 outside `DASHBOARD_ALLOWED_IPS`; its password was generated with `openssl rand -base64 24` and is kept in a password manager.
- [ ] SMTP works: sign up with a real address and receive the confirmation email.
- [ ] `CORS_ALLOWED_ORIGINS` lists your application's origins and not `*`.
- [ ] Each table your applications use has RLS enabled, with policies.
- [ ] Backups run every day, a copy leaves the server, and you have restored one once: see [Backup and restore](/docs/self-hosting/backup/).
- [ ] An uptime checker outside the server watches the [health probes](#health-probes) and the [read through the API](#a-read-through-the-api), with certificate expiry alerts, and a heartbeat check alerts on a missed backup.
- [ ] An alert fires when the disk is 80 % full.
- [ ] You triggered each alert once and saw it clear: see [What to do with each alert](#what-to-do-with-each-alert).
- [ ] You follow the [releases](https://github.com/Baseveo/baseveo-cli/releases) to apply security fixes: see [Upgrading](/docs/self-hosting/upgrading/).
