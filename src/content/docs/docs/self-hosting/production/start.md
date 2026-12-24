---
title: "Start"
editUrl: "https://github.com/Baseveo/baseveo-site/edit/main/src/docs/guides/production/README.md"
prev: false
next: false
tableOfContents: false
guideExamples: [{"title":"Start the release","language":"bash","code":"docker compose config --quiet\ndocker compose pull --ignore-buildable\ndocker compose build postgres\ndocker compose up -d --no-build --wait\ndocker compose ps"},{"title":"Check the Auth service","language":"bash","code":"curl -s https://api.example.com/auth/v1/healthz -H \"apikey: $ANON_KEY\""}]
---

Run the commands from the Infra checkout with the [release exports](/docs/self-hosting/production/get-the-release/) set.

Check the application image digests against the release manifest. `up --wait` returns once every service can serve requests, and each one should be `healthy`. `caddy` has no health check, and `database-users` has ended: it only prepares the database users. Then run the Auth health check from any machine with your anon key.

The probe answers `{"service":"auth","status":"ok",...}`. Open `https://studio.example.com` in a browser: it asks for the dashboard account, then shows Studio. If Caddy could not get a certificate, `docker compose logs caddy` says why.

Every service restarts with Docker, so with the server, unless you stopped it yourself.
