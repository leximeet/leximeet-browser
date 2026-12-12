import { LEVELS } from "./card-profile.ts";
export { lexicalText } from "./card-profile.ts";
import type { CardField, WorkspacePreferences } from "./workspace-model.ts";

// 完整词卡展示面向阅读的全部模块，公共资源原始 JSON 不属于产品显示字段。
export const CARD_SECTION_LABELS: Record<Exclude<CardField, "raw">, string> = {
  pronunciations: "候选音标",
  senses: "逐义释义",
  explanations: "学习解释与英语义项",
  usage: "用法与义项标签",
  examples: "词典例句",
  contexts: "我的阅读语境",
  forms: "词形变化",
  memory: "短助记与学习提示",
  articles: "助记文章",
  lexical: "词汇关系与短语",
  collections: "词书归属与词频",
  quiz: "词条自测",
  personal: "个人笔记",
  sources: "来源与审核",
};
export const CARD_PRESETS: Record<
  Exclude<WorkspacePreferences["card"]["level"], "custom">,
  CardField[]
> = {
  minimal: [...LEVELS.minimal],
  moderate: [...LEVELS.moderate],
  complete: [...LEVELS.complete],
  detailed: [...LEVELS.complete], // 旧设置继续可读。
};
export function readableCardSections(card: WorkspacePreferences["card"]): CardField[] {
  return card.level === "custom"
    ? [
        ...new Set<CardField>([
          "senses",
          ...card.sections.filter((field) => Object.hasOwn(CARD_SECTION_LABELS, field)),
        ]),
      ]
    : [...CARD_PRESETS[card.level]];
}
// 字段确认以独立草稿开始；完整默认全选，自定义继承当前可读字段，取消不写设置。
export function cardSettingsDraft(
  current: WorkspacePreferences["card"],
  initialLevel = current.level,
): WorkspacePreferences["card"] {
  return {
    level: initialLevel === "detailed" ? "complete" : initialLevel,
    sections:
      initialLevel === "custom"
        ? readableCardSections(current)
        : [...CARD_PRESETS[initialLevel]],
  };
}
