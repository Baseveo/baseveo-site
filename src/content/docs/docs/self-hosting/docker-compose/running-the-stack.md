---
title: "Running the stack"
editUrl: "https://github.com/Baseveo/baseveo-infra/edit/main/README.md"
prev: false
next: false
tableOfContents: false
---

```bash
cp compose/.env.example compose/.env
chmod 600 compose/.env
```

Choose the services with `COMPOSE_PROFILES` (`full` in the example file, see [Profiles](/docs/self-hosting/docker-compose/profiles/)), then fill in the empty values of `compose/.env`: the stack refuses to start while a required one is empty, and the gateway, Studio and the services refuse any key or secret containing `change-me`. Use `openssl rand -hex 24` for `POSTGRES_PASSWORD`, `API_DB_PASSWORD`, `AUTH_DB_PASSWORD`, `REALTIME_DB_PASSWORD`, `AUTHENTICATOR_DB_PASSWORD` and `PLATFORM_DB_PASSWORD` (they go into a URL), `openssl rand -base64 48` for `ANON_KEY`, `SERVICE_ROLE_KEY` and the five `*_SERVICE_SECRET`. These commands fill in each one that is still empty:

```bash
for name in POSTGRES_PASSWORD API_DB_PASSWORD AUTH_DB_PASSWORD REALTIME_DB_PASSWORD AUTHENTICATOR_DB_PASSWORD PLATFORM_DB_PASSWORD; do
  sed -i "s|^$name=$|$name=$(openssl rand -hex 24)|" compose/.env
done
for name in ANON_KEY SERVICE_ROLE_KEY AUTH_SERVICE_SECRET REST_SERVICE_SECRET \
  REALTIME_SERVICE_SECRET STORAGE_SERVICE_SECRET META_SERVICE_SECRET; do
  sed -i "s|^$name=$|$name=$(openssl rand -base64 48)|" compose/.env
done
```

`JWT_SIGNING_KEY` and `JWT_PUBLIC_KEYS` form the hybrid ML-DSA-65 and Ed25519 key pair that signs access tokens. OpenSSL cannot produce it: the auth service prints it, ready to paste into `compose/.env`. Only auth gets the private key; auth, the gateway and realtime get the public keys.

```bash
docker run --rm $(docker build -q ../baseveo-auth) generate-signing-key
```

`MFA_ENCRYPTION_KEY` encrypts the secrets of TOTP second factors: `openssl rand -base64 32`, or the auth service's `generate-mfa-key`. When empty, the second factor is disabled. Losing it makes every enrolled factor unusable. `ANONYMOUS_SIGN_IN_ENABLED=true` turns on anonymous sign-in.

To change the MFA key without signing anyone out, follow the auth service's rotation steps: `MFA_ENCRYPTION_KEY` is the key `legacy`, `MFA_ENCRYPTION_KEYS` lists the other keys as `ID:key`, comma separated, and `MFA_ENCRYPTION_KEY_ID` names the one that encrypts. Add the new key with `MFA_ENCRYPTION_KEY_ID=legacy` and restart auth, then set `MFA_ENCRYPTION_KEY_ID` to the new ID and restart it again, then reseal the stored secrets and see what each key still protects:

```bash
docker compose -f compose/docker-compose.yml up -d auth
docker compose -f compose/docker-compose.yml run --rm auth mfa-keys rotate
docker compose -f compose/docker-compose.yml run --rm auth mfa-keys status
```

`rotate` can be stopped and run again: it resumes. Recovery codes cannot be resealed, so the old key stays needed until `status` shows nothing left for it. Remove it then, but keep a copy with the backups taken before the rotation: auth refuses to start when a factor or an unused recovery code needs a key it lacks, and names the key, so a restored backup needs its keys back.

To keep the keys out of `compose/.env`, for example in a file written by a secret manager, add `compose/docker-compose.mfa-keys-file.yml` to the Compose files and set `MFA_ENCRYPTION_KEYS_HOST_FILE` to the file's path, with `MFA_ENCRYPTION_KEYS` and `MFA_ENCRYPTION_KEY` empty. The file holds one `ID:key` per line, `legacy` included. Compose mounts it as it is, so it must belong to the auth user, 65532, with mode 0400:

```bash
sudo install -o 65532 -g 65532 -m 0400 /dev/stdin /etc/baseveo/mfa-encryption-keys
```

To change keys without signing anyone out: put the new key in `JWT_SIGNING_KEY`, and in `JWT_PUBLIC_KEYS` the new public key followed by the old one, separated by a comma; restart the stack; remove the old public key one access token lifetime later (15 minutes by default). Then:

```bash
docker compose -f compose/docker-compose.yml up --build -d
```

The gateway is published on http://127.0.0.1:8000 and Studio on http://127.0.0.1:3000, on the loopback only, since Docker's port rules bypass the host's firewall; to reach the stack from other machines, use the production overlay, which puts Caddy and TLS in front of the gateway. Studio's port matters most: Studio's server holds the `SERVICE_ROLE_KEY` and calls the gateway with it, without asking for a password. The other services can only be reached on the Compose network. On top of that, each one only accepts requests that carry its own secret, which only the gateway shares with it.
