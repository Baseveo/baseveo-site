---
title: "Protocol"
editUrl: "https://github.com/Baseveo/baseveo-realtime/edit/main/README.md"
prev: false
next: false
---

Connection through the gateway: `ws://<project>/realtime/v1/websocket?apikey=<key>` (browsers cannot set a header on the handshake). Text JSON messages, 64 KiB at most.

Client to server:

```json
{"type": "auth", "access_token": "<user JWT, or \"\" to sign out>"}
{"type": "subscribe", "id": "1", "table": "notes", "event": "*", "filter": "owner=eq.42"}
{"type": "unsubscribe", "id": "1"}
{"type": "join", "id": "2", "topic": "room:42", "private": false, "self": false, "presence_key": "alice"}
{"type": "broadcast", "id": "2", "event": "typing", "payload": {"user": "alice"}, "ref": "8"}
{"type": "track", "id": "2", "payload": {"status": "online"}, "ref": "9"}
{"type": "untrack", "id": "2"}
{"type": "leave", "id": "2"}
{"type": "ping", "ref": "7"}
```

Subscription: `event` is `*` (default), `INSERT`, `UPDATE` or `DELETE`. `filter` only accepts `column=eq.value`, compared according to the column's type.

Channel: `topic` from 1 to 255 bytes; a public channel and a private channel with the same `topic` are distinct. `self` sends the sender's own broadcasts back to them. `presence_key` (optional, random otherwise) groups the presences of the same client across several connections. `payload` is a JSON object, `{}` by default; a presence is 4 KiB at most. A `broadcast`, `track` or `untrack` that carries a `ref` receives `ack {id, ref}`; an error on a channel message also carries its `ref`.

Subscriptions and channels share `id`s (1 to 64 characters) and the limit of 100 per connection. A client sends at most 100 messages per second; beyond that, the message is dropped and the server answers `rate_limited`.

Server to client: `subscribed`, `unsubscribed`, `joined {id, presence_key}`, `left`, `ack {id, ref}`, `authenticated {role, expires_at}`, `pong {ref}`, `error {id?, code, reason?, message, parameter?, position?, expected?}` (see [Errors](../errors/)), and

```json
{"type": "broadcast", "id": "2", "event": "typing", "payload": {"user": "alice"}}
{"type": "presence_state", "id": "2", "state": {"alice": [{"presence_ref": "…", "payload": {"status": "online"}}]}}
{"type": "presence_diff", "id": "2", "joins": {"bob": [{"presence_ref": "…", "payload": {}}]}, "leaves": {}}
```

`presence_state` arrives after `joined` and after any gain of the right to see presence; `presence_diff` then gives each arrival and departure. A `track` that replaces a presence announces it in `leaves` and the new one in `joins`. For row changes:

```json
{"type": "change", "id": "1", "table": "notes", "event": "UPDATE",
 "record": {"id": "1", "title": "..."}, "old_record": null, "commit_timestamp": "2026-12-04T10:00:00.123Z"}
```

- `record` is the row as the subscriber reads it at send time, `null` for a delete. If a later transaction has already deleted it, the change is not sent.
- `old_record` only contains the old primary key, when the change deleted or modified it.
- Values have the same JSON form as in rest: `numeric` and `bigint` values, keys included, are strings with their exact digits (`"19.90"`, `"1"` for the `bigint` key above), as its ["Numbers"](https://github.com/Baseveo/baseveo-rest#numbers) section explains; `integer` and floats stay numbers. A `filter` on such a column still compares numbers: `amount=eq.150` matches `"150.00"`.
- A client that is too slow (256 messages pending) is disconnected with code 1013.
