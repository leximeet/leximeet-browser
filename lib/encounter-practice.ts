import type { LocalEncounter } from "./local-model.ts";
import type { LibraryItem } from "./workspace-model.ts";
import { clozeQuestion } from "./practice-session.ts";

// 只接受所选词仍有效的已保存原句。找不到完整词位时不换用另一个语境或词典例句。
export function encounterQuestion(item: LibraryItem | null, event: LocalEncounter) {
  if (
    !item?.personal ||
    item.personal.deletedAt ||
    event.undoneAt ||
    event.wordId !== item.personal.id
  )
    return null;
  return clozeQuestion(item.word, [event.savedExcerpt]);
}

export function sourceUrl(value: string) {
  try {
    const url = new URL(value);
    if (["https:", "http:"].includes(url.protocol) && !url.username && !url.password)
      return url.href;
  } catch {
    /* 旧语境可能没有网址。 */
  }
  return undefined;
}
