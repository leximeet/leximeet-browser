import test from "node:test";
import assert from "node:assert/strict";
import { encounterQuestion, sourceUrl } from "../lib/encounter-practice.ts";
import type { LibraryItem } from "../lib/workspace-model.ts";
import type { LocalEncounter } from "../lib/local-model.ts";

test("原句练习只采用本人选中的有效语境，不用其他词或词典例句补题", () => {
  const item = { word: "run", personal: { id: "a", deletedAt: null } } as LibraryItem;
  const event = { wordId: "a", savedExcerpt: "I run. We RUN." } as LocalEncounter;
  assert.equal(encounterQuestion(item, event)?.question, "I _____. We _____.");
  assert.equal(encounterQuestion(item, { ...event, savedExcerpt: "A runner." }), null);
  assert.equal(encounterQuestion(item, { ...event, wordId: "b" }), null);
  assert.equal(encounterQuestion(item, { ...event, undoneAt: "2026-01-01" }), null);
  assert.equal(encounterQuestion(null, event), null);
});
test("回到原文只接收无凭据的 HTTP(S) 链接，不附加摘录和笔记", () => {
  assert.equal(
    sourceUrl("https://example.org/page#section"),
    "https://example.org/page#section",
  );
  for (const input of [
    "",
    "file:///tmp/file",
    "data:text/plain,x",
    "https://user@example.org/",
    "javascript:void(0)",
  ])
    assert.equal(sourceUrl(input), undefined);
});
