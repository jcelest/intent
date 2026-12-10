import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import test from "node:test";

const readSource = (path) => readFile(new URL(path, import.meta.url), "utf8");

test("the lead collection is projected and paginated", async () => {
  const source = await readSource("../src/app/api/dialer/leads/route.ts");
  const collectionQuery = source.slice(source.indexOf("const leads = await sql`"), source.indexOf("const hasMore"));

  assert.doesNotMatch(collectionQuery, /SELECT\s+l\.\*/i);
  assert.match(collectionQuery, /LIMIT \$\{limit \+ 1\}/);
  assert.match(collectionQuery, /OFFSET \$\{offset\}/);
  assert.match(collectionQuery, /AS business_owner/);
});

test("background refreshes use the compact overview and never reload call history", async () => {
  const source = await readSource("../src/components/dialer/dialer-workspace.tsx");
  const silentSync = source.slice(source.indexOf("const silentSync"), source.indexOf("const checkForUpdates"));

  assert.match(silentSync, /overviewRequestUrl/);
  assert.match(silentSync, /compact=true/);
  assert.doesNotMatch(silentSync, /api\/dialer\/calls/);
  assert.doesNotMatch(silentSync, /api\/dialer\/tasks/);
  assert.doesNotMatch(source, /}, 6000\)/);
});

test("call history omits the wide lead metadata document", async () => {
  const source = await readSource("../src/app/api/dialer/calls/route.ts");

  assert.doesNotMatch(source, /\bl\.metadata\s*,/);
  assert.match(source, /AS business_owner/);
});

test("automatic dialing defaults to the signed-in user's assignments", async () => {
  const queueSource = await readSource("../src/lib/dialer-queue.ts");
  const workspaceSource = await readSource("../src/components/dialer/dialer-workspace.tsx");

  assert.match(queueSource, /input\.assignee \|\| "me"/);
  assert.match(queueSource, /assignee.*=.*'me'.*assigned_user_id = \$\{input\.userId\}/s);
  assert.match(workspaceSource, /assigneeFilter === "all" \? "me" : assigneeFilter/);
});
