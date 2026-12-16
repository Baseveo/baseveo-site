---
title: "A read through the API"
editUrl: "https://github.com/Baseveo/baseveo-site/edit/main/src/docs/guides/production/README.md"
prev: false
next: false
tableOfContents: false
---

To know that requests actually reach the data, add a check that reads a row through the API, the way your applications do. Create a table that exists only for it, with a [migration](/docs/guides/getting-started/#create-a-table) like any other:

```sql
CREATE TABLE monitoring_probe (id integer PRIMARY KEY);
INSERT INTO monitoring_probe VALUES (1);
ALTER TABLE monitoring_probe ENABLE ROW LEVEL SECURITY;
GRANT SELECT ON monitoring_probe TO anon;
CREATE POLICY monitoring_probe_read ON monitoring_probe FOR SELECT TO anon USING (true);
```

The table holds nothing secret, so the anon key may read it. Then have the uptime checker call this URL with the `apikey` header set to the anon key, and look for `"id":1` in the answer:

```bash
curl -s "https://api.example.com/rest/v1/monitoring_probe?select=id" -H "apikey: $ANON_KEY"
```

```json
[{"id":1}]
```

This check goes through Caddy, the gateway, the rest service and Postgres. When it fails while the probes answer 200, look at the data path first: Postgres, its disk, and the rest service's logs.
