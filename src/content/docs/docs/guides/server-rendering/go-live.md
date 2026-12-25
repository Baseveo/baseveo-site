---
title: "Go live"
editUrl: "https://github.com/Baseveo/baseveo-site/edit/main/src/docs/guides/server-rendering/README.md"
prev: false
next: false
tableOfContents: false
---

Create the application's key on the server that runs Baseveo, and restart the gateway:

```bash
key=$(openssl rand -hex 32)
sed -i "s|^SSR_APPLICATION_KEYS=.*|SSR_APPLICATION_KEYS=web:$key|" compose/.env
docker compose -f compose/docker-compose.yml up -d gateway
echo "$key"
```

With the production files, use the same `docker compose` options as for [your install](/docs/self-hosting/production/start/).

- Serve your application and the gateway over TLS.
- Keep the key in your host's secrets. To replace it, list the name twice, `web:<old key>,web:<new key>`, deploy the new key, then remove the old one. Nobody is signed out.
- Pass `clientIp` to `server.client`, from the header that your own proxy sets, so that rate limits apply to each visitor. Never read it from a header that visitors can write.
- Run two instances, sign in on one and reload on the other.
- Sign in as two users in two browsers, and compare the pages.
- Sign out, then open the page again with the old cookie: it must show the sign-in form.
- Search the HTML of a signed-in page for `bvs_`, which starts every session value, and for your keys. It must find nothing.

`SSR_SESSION_INACTIVITY` (7 days) and `SSR_SESSION_LIFETIME` (30 days) say how long a session lasts. Auth deletes the ended ones by itself. [All the settings](/docs/self-hosting/docker-compose/server-rendered-applications/).
