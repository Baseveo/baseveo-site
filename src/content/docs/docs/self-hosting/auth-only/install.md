---
title: "Install"
editUrl: "https://github.com/Baseveo/baseveo-site/edit/main/src/docs/guides/auth-only/README.md"
prev: false
next: false
tableOfContents: false
---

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
