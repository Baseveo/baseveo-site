---
title: "Run on a schedule or a change"
editUrl: "https://github.com/Baseveo/baseveo-site/edit/main/src/docs/guides/edge-functions/README.md"
prev: false
next: false
tableOfContents: false
---

Add schedules to `function.json`: five cron fields, a time zone and an optional path. They go live with the function.

```json title="baseveo/functions/cleanup/function.json"
{
  "schedules": [{ "cron": "0 8 * * 1-5", "timezone": "Europe/Paris", "path": "/morning" }]
}
```

```ts title="baseveo/functions/cleanup/index.ts"
import type { FunctionContext } from '../_shared/baseveo.ts';

export default async (request: Request, context: FunctionContext): Promise<Response> => {
  if (context.trigger === 'schedule') console.log('planned for', context.scheduledFor);
  return new Response(null, { status: 204 });
};
```

To call a function when a row changes, write a trigger in a migration. The call is part of the transaction: if the change is rolled back, there is no call.

```sql
CREATE TRIGGER welcome AFTER INSERT ON todos
  FOR EACH ROW EXECUTE FUNCTION baseveo_functions.call_on_change('welcome');
```

The function gets `{ type, schema, table, record, old_record }`. Another SQL function can call it with any JSON, now or later:

```sql
SELECT baseveo_functions.call('welcome', '{"todo": 12}', now() + interval '1 day');
```

These calls have no user. A function that changes the table that called it starts again without end: add a `WHEN` condition to the trigger.
