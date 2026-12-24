---
title: "Health probes"
editUrl: "https://github.com/Baseveo/baseveo-site/edit/main/src/docs/guides/production/README.md"
prev: false
next: false
tableOfContents: false
guideExamples: [{"title":"Probe the REST service","language":"bash","code":"curl -s https://api.example.com/rest/v1/healthz -H \"apikey: $ANON_KEY\""},{"title":"Expected response","language":"json","code":"{\"service\":\"rest\",\"status\":\"ok\",\"version\":\"v1.0.0\"}"}]
---

Give the uptime checker these URLs, with `api.example.com` replaced by your `BASEVEO_DOMAIN`:

| URL | Header |
| --- | --- |
| `https://api.example.com/healthz` | none: the gateway answers without a key |
| `https://api.example.com/auth/v1/healthz` | `apikey`: your anon key |
| `https://api.example.com/rest/v1/healthz` | `apikey`: your anon key |
| `https://api.example.com/realtime/v1/healthz` | `apikey`: your anon key |
| `https://api.example.com/storage/v1/healthz` | `apikey`: your anon key |

The anon key is public, it already ships in your applications, so the uptime checker may hold it. Each probe answers 200 with the service's name, status and version:

A probe only says that the service's process answers. It does not touch the database: with Postgres stopped, every probe still answers 200 while every read fails. `/readyz` in place of `/healthz` says whether the service can serve requests now: it answers 503 while the database is down. Watch it too if you want an alert for such an outage.
