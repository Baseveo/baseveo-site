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
| `MFA_ENCRYPTION_KEY` | `openssl rand -base64 32` | Encrypts second factor secrets; leave empty to turn second factors off. To replace it later, see [Rotate the MFA key](/docs/self-hosting/production/secrets/#rotate-the-mfa-key) |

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
