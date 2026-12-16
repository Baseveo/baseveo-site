---
title: "Studio and its password"
editUrl: "https://github.com/Baseveo/baseveo-site/edit/main/src/docs/guides/production/README.md"
prev: false
next: false
tableOfContents: false
---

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
