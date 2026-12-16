---
title: "Create a table"
editUrl: "https://github.com/Baseveo/baseveo-site/edit/main/src/docs/guides/getting-started/README.md"
prev: false
next: false
tableOfContents: false
guideExamples: [{"title":"Create a migration","language":"bash","code":"baseveo migration new todos"},{"title":"Define the table and policy","language":"sql","code":"-- baseveo/migrations/<date>_todos.sql\nCREATE TABLE todos (\n    id bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,\n    owner uuid NOT NULL DEFAULT baseveo.user_id(),\n    title text NOT NULL\n);\nALTER TABLE todos ENABLE ROW LEVEL SECURITY;\nGRANT SELECT, INSERT, UPDATE, DELETE ON todos TO authenticated;\nCREATE POLICY own_todos ON todos\n    USING (owner = baseveo.user_id()) WITH CHECK (owner = baseveo.user_id());"},{"title":"Apply and generate types","language":"bash","code":"baseveo db push                        # applies the migration\nbaseveo gen types -o src/database.ts   # zod schemas and types of your tables"}]
---

Create a migration, then paste the SQL from the example into the new file. The policy limits each signed-in user to their own rows. Apply the migration before generating the types for your app.
