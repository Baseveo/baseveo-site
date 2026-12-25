---
title: "Server-rendered applications"
editUrl: "https://github.com/Baseveo/baseveo-infra/edit/main/README.md"
prev: false
next: false
tableOfContents: false
---

An application that renders pages on its own server, such as Next.js, Nuxt, SvelteKit or TanStack Start, keeps its sessions in a protected cookie with [`@baseveo/ssr`](https://github.com/baseveo/baseveo-js/tree/main/packages/ssr). The gateway must know it by a key of its own:

```bash
key=$(openssl rand -hex 32)
sed -i "s|^SSR_APPLICATION_KEYS=.*|SSR_APPLICATION_KEYS=web:$key|" compose/.env
docker compose -f compose/docker-compose.yml up -d gateway
echo "$key"
```

Give the key to that application's server only, as `BASEVEO_APPLICATION_KEY`. It opens no session and reads no private row by itself, but a browser must never have it.

- **Several applications**: `web:<key>,admin:<key>`. A session opened by one is refused to the other.
- **Replacing a key**: list the name twice, `web:<old key>,web:<new key>`, restart the gateway, give the application the new key, then remove the old one and restart the gateway. Nobody is signed out.
- **Removing a name** and restarting the gateway stops its sessions.
- **On the same server**: serve the application over TLS, under a domain of its own. To call the gateway without going through Caddy, join the application to the stack's `default` network and use `internalUrl: 'http://gateway:8000'`. Never join it to `edge`: the gateway trusts what the containers there say about visitors' addresses.

`SSR_SESSION_INACTIVITY` (7 days) and `SSR_SESSION_LIFETIME` (30 days) say how long a session lasts. The sessions are in PostgreSQL, so `compose/backup.sh` saves them, and restarting the services or the application signs nobody out. When PostgreSQL does not answer, these applications get a 503 for signed-in users within 2 seconds.
