---
title: "Private channels"
editUrl: "https://github.com/Baseveo/baseveo-realtime/edit/main/README.md"
prev: false
next: false
---

A channel joined with `"private": true` is only open to clients that the RLS policies of `realtime.messages` let through. The `SELECT` policy grants the right to receive, the `INSERT` policy (`WITH CHECK`) the right to send, for each `extension`: `broadcast` or `presence`. Without a policy, a private channel is closed to `anon` and `authenticated`; `service_role` enters everywhere.

```sql
-- Each user receives and sends in their own room, and shares their presence there.
CREATE POLICY "own room: receive" ON realtime.messages FOR SELECT TO authenticated
    USING (topic = 'room:' || baseveo.user_id());
CREATE POLICY "own room: send" ON realtime.messages FOR INSERT TO authenticated
    WITH CHECK (topic = 'room:' || baseveo.user_id());
```

Permissions are read when joining the channel and read again on each identity change (`auth`, expired token): a channel that is no longer readable is closed (`channel_access_revoked`). A right removed in the database without an identity change applies on the next `join`. The table stays empty: the service inserts test rows into it in a transaction that it rolls back.
