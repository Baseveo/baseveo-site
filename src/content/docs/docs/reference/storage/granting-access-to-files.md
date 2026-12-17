---
title: "Granting access to files"
editUrl: "https://github.com/Baseveo/baseveo-storage/edit/main/README.md"
prev: false
next: false
---

At startup, the service creates the `storage.buckets` and `storage.objects` tables. Only `service_role` creates and deletes buckets; `anon` and `authenticated` can list them. On `storage.objects`, RLS is enabled without a policy: nobody other than `service_role` accesses files until the project adds one. `CREATE POLICY` needs the table's owner, so the migrations give `storage.objects` to the owner of the database, the user of the project's migrations and Studio; `baseveo-infra` keeps that user from changing the table otherwise.

`owner` is the ID of the user who uploaded the file. One folder per user in the `avatars` bucket:

```sql
CREATE POLICY own_avatars ON storage.objects FOR ALL TO authenticated
    USING (bucket_id = 'avatars' AND owner = baseveo.user_id())
    WITH CHECK (bucket_id = 'avatars' AND owner = baseveo.user_id());
```

Read by every signed-in user, write by their owner only:

```sql
CREATE POLICY read_documents ON storage.objects FOR SELECT TO authenticated USING (bucket_id = 'documents');
CREATE POLICY write_own_documents ON storage.objects FOR INSERT TO authenticated
    WITH CHECK (bucket_id = 'documents' AND owner = baseveo.user_id());
```

Read restricted to subscribers, based on the token's `app_metadata`, which only `service_role` writes (`baseveo.user_metadata()` likewise returns the object the user writes, not to be used for access decisions):

```sql
CREATE POLICY paying_readers ON storage.objects FOR SELECT TO authenticated
    USING (bucket_id = 'reports' AND baseveo.app_metadata()->>'plan' = 'pro');
```

One folder per user, named by their ID, and images only, with the functions `storage.foldername(name)` (the folders, as `text[]`), `storage.filename(name)` (the last segment) and `storage.extension(name)` (after the last dot, `''` without a dot):

```sql
CREATE POLICY own_folder_images ON storage.objects FOR INSERT TO authenticated
    WITH CHECK (bucket_id = 'photos'
        AND (storage.foldername(name))[1] = baseveo.user_id()::text
        AND storage.extension(name) IN ('png', 'jpg', 'webp'));
```

Replacing a file (`X-Upsert: true`) also requires the `UPDATE` privilege on its row. Moving requires `UPDATE`, with a `WITH CHECK` that accepts the destination; copying requires `SELECT` on the source and `INSERT` on the destination. Emptying a bucket and bulk deletes only touch the files the caller can delete.
