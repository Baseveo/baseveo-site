---
title: "Errors"
editUrl: "https://github.com/Baseveo/baseveo-realtime/edit/main/README.md"
prev: false
next: false
---

Errors follow the format shared by the Baseveo services (`{"error", "message"}` plus optional fields), with one difference: in a WebSocket `error` message, the broad case is in `code` (the protocol had it first), not in `error`. Optional fields, present only when they have a value: `reason` (precise case), `parameter` (message field involved), `position` (character of the message where JSON parsing failed, starting at 1) and `expected` (accepted values). An unknown field in a message is refused.

| `code` | `reason` |
| --- | --- |
| `invalid_message` | `invalid_json`, `unknown_type`, `unknown_field`, `invalid_field_type`, `invalid_id`, `invalid_event`, `missing_table`, `invalid_topic`, `invalid_presence_key`, `invalid_payload`, `payload_too_large` |
| `not_found` | `unknown_table`, `unknown_subscription`, `unknown_channel` |
| `table_not_published`, `no_primary_key` | only for a role that has `SELECT`: the others receive `permission_denied` |
| `invalid_filter` | `invalid_filter_syntax`, `unsupported_operator` (operators in `expected`), `malformed_list`, `too_many_conditions`, `too_many_values`, `invalid_filter_value`, `unsupported_column_type`, `unknown_column` (the table's columns in `expected`, only for a role that has `SELECT`), `delete_filter_outside_key` (primary key in `expected`) |
| `permission_denied` | `insufficient_privilege`, `public_channels_disabled`, `channel_access_denied`, `channel_access_revoked` (the channel is closed), `broadcast_not_allowed`, `presence_not_allowed` |
| `duplicate_id`, `too_many_subscriptions`, `rate_limited` | |
| `internal_error` | on a private channel: unreadable policies; the channel is not opened, or closed if it was |
| `invalid_token` | `invalid_token`, `token_expired` (refresh the session and send another `auth`), `session_ended` (the session of a realtime token is over: ask the application for a new one); in all cases the connection falls back to the API key's role |
| `token_expired` | token expired during the connection: the connection falls back to the API key's role; send another `auth` |
| `changes_missed` | changes may have been lost: reread the data (see below) |

Except for the case above, `changes_missed` goes to every connection, whatever its subscriptions, in two cases: the change stream has just started or resumed, or a transaction was too big to stream. The stream is then already running, so data read after this message, plus the changes that follow, is complete. A change can be in both: apply it by primary key. Nothing is sent while the stream is down or when a reconnection attempt fails; those are in the service's logs. The message does not say which changes were lost, and does not cover the messages of channels.

The handshake answers in JSON, in the services' HTTP error format (`error` / `reason`): `unauthorized` / `missing_identity` (401), `invalid_token` / `token_expired` (401), `upgrade_required` / `not_a_websocket` or `unsupported_websocket_version` (426, only version 13 is accepted), `invalid_handshake` / `missing_websocket_key` (400), `not_found` / `unknown_route` (404) and `method_not_allowed` (405, with `Allow`).
