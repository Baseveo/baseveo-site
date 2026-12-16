---
title: "Trying it out"
editUrl: "https://github.com/Baseveo/baseveo-infra/edit/main/README.md"
prev: false
next: false
tableOfContents: false
---

Create a table protected by RLS (full example in `baseveo-rest/README.md`), as the `baseveo_api` user, as Studio does:

```bash
docker compose -f compose/docker-compose.yml exec -T postgres psql -U baseveo_api -d baseveo <<'SQL'
CREATE TABLE todos (
    id bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    owner uuid NOT NULL DEFAULT baseveo.user_id(),
    title text NOT NULL
);
ALTER TABLE todos ENABLE ROW LEVEL SECURITY;
GRANT SELECT, INSERT, UPDATE, DELETE ON todos TO authenticated;
CREATE POLICY own_todos ON todos USING (owner = baseveo.user_id()) WITH CHECK (owner = baseveo.user_id());
SQL
```

Sign up, sign in, then write and read with the token obtained:

```bash
set -a; . compose/.env; set +a
curl -s localhost:8000/auth/v1/signup -H "apikey: $ANON_KEY" -d '{"email":"alice@example.com","password":"correct horse battery"}'
TOKEN=$(curl -s 'localhost:8000/auth/v1/token?grant_type=password' -H "apikey: $ANON_KEY" -d '{"email":"alice@example.com","password":"correct horse battery"}' | jq -r .access_token)
curl -s localhost:8000/rest/v1/todos -H "apikey: $ANON_KEY" -H "Authorization: Bearer $TOKEN" -d '{"title":"milk"}'
curl -s 'localhost:8000/rest/v1/todos?select=title' -H "apikey: $ANON_KEY" -H "Authorization: Bearer $TOKEN"
```

Another user reads `[]`, a call with only the anon key gets 403, and a call with `SERVICE_ROLE_KEY` sees every row.

Files: buckets are created with the `service_role` key, and file permissions come from policies on `storage.objects` (examples in `baseveo-storage/README.md`).

```bash
curl -s localhost:8000/storage/v1/bucket -H "apikey: $SERVICE_ROLE_KEY" -d '{"id":"logos","public":true}'
curl -s localhost:8000/storage/v1/object/logos/logo.svg -H "apikey: $SERVICE_ROLE_KEY" -H 'Content-Type: image/svg+xml' --data-binary @logo.svg
curl -s localhost:8000/storage/v1/public/logos/logo.svg   # no key: public bucket
```
