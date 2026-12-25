---
title: "Go live"
editUrl: "https://github.com/Baseveo/baseveo-site/edit/main/src/docs/guides/edge-functions/README.md"
prev: false
next: false
tableOfContents: false
---

Turn functions on in [your install](/docs/self-hosting/docker-compose/edge-functions/) first. Then, from your project:

```bash
export BASEVEO_URL=https://api.example.com
read -rs BASEVEO_SERVICE_ROLE_KEY && export BASEVEO_SERVICE_ROLE_KEY
baseveo functions secrets set payments STRIPE_KEY --remote
baseveo functions secrets set payments STRIPE_WEBHOOK_SECRET --remote
baseveo functions deploy --remote
```

The command shows what will change and asks before it deploys. A version that does not start is refused, and the one in place keeps answering.

- Commit `baseveo/functions/` with `deno.json` and `deno.lock`.
- In CI, add `--yes`, and keep the `service_role` key in a protected secret: it opens the whole project.
- Read the list of `public` functions that the command prints. Each must check a signature.
- Sign in as two users, and compare what each one gets.
- Allow the address of your application in `CORS_ALLOWED_ORIGINS`, and your own request headers in `CORS_ALLOWED_HEADERS`.
- List the hosts that functions may reach in `FUNCTIONS_ALLOWED_HOSTS`, if you know them all.
