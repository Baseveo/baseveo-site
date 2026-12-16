---
title: "Check service health"
editUrl: "https://github.com/Baseveo/baseveo-auth/edit/main/README.md"
prev: false
next: false
description: "Check that Auth is running through the gateway."
tableOfContents: false
authOperation: {"method":"GET","path":"/auth/v1/healthz","input":"","response":"200 and `{\"service\":\"auth\",\"status\":\"ok\",\"version\"}`: the release tag, or `dev` for a local build; through the gateway, `GET /auth/v1/healthz` with an API key","fields":[]}
---

## Responses

- `200` `{"service":"auth","status":"ok","version"}`: the release tag, or `dev` for a local build; through the gateway, `GET /auth/v1/healthz` with an API key
