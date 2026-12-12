<script setup lang="ts">
import { computed, ref } from "vue";
import Dialog from "./Dialog.vue";
import CardPreview from "../CardPreview.vue";
import DictionaryQuiz from "../DictionaryQuiz.vue";
import {
  cardSettingsDraft,
  CARD_SECTION_LABELS,
  readableCardSections,
} from "../../lib/word-card-content.ts";
import { DETAIL_GROUPS, moveGroup } from "../../lib/card-profile.ts";
import type { CoreEntry } from "../../lib/lexicon.ts";
import type { CardField, WorkspacePreferences } from "../../lib/workspace-model.ts";
type Layout = WorkspacePreferences["card"];
const props = defineProps<{
  current: Layout;
  initialLevel?: Layout["level"];
  entry?: CoreEntry | null;
  busy: boolean;
  paired?: boolean;
}>();
const emit = defineEmits<{ close: []; save: [layout: Layout] }>();
const draft = ref(cardSettingsDraft(props.current, props.initialLevel));
const sections = computed(() => readableCardSections(draft.value));
const fields = computed(() => {
  const present = sections.value.filter(
    (field): field is (typeof DETAIL_GROUPS)[number] =>
      (DETAIL_GROUPS as readonly string[]).includes(field),
  );
  const movable = [
    ...present,
    ...DETAIL_GROUPS.filter((field) => !present.includes(field)),
  ];
  return [
    "pronunciations",
    "senses",
    "explanations",
    "usage",
    ...movable,
    ...(props.paired ? [] : (["contexts"] as const)),
    "personal",
    "sources",
  ] as Exclude<CardField, "raw">[];
});
const enabled = computed(() =>
  fields.value.filter((field) => movable(field) && sections.value.includes(field)),
);
const fixed = (field: CardField) => ["senses", "sources"].includes(field);
const movable = (field: CardField) =>
  (DETAIL_GROUPS as readonly string[]).includes(field);
function choose(level: Layout["level"]) {
  draft.value = cardSettingsDraft(draft.value, level);
}
function toggle(field: CardField) {
  if (fixed(field)) return;
  const current = sections.value;
  draft.value = {
    level: "custom",
    sections: current.includes(field)
      ? current.filter((item) => item !== field)
      : [...current, field],
  };
}
function move(field: CardField, direction: number) {
  draft.value = {
    level: "custom",
    sections: moveGroup(sections.value, DETAIL_GROUPS, field, direction),
  };
}
</script>
<template>
  <Dialog title="词卡显示设置" class="layout-dialog" wide @close="emit('close')">
    <div class="presets" role="group" aria-label="词卡内容预设">
      <button
        v-for="[id, label] in [
          ['minimal', '简约'],
          ['moderate', '适中'],
          ['complete', '完整'],
          ['custom', '自定义'],
        ] as const"
        :key="id"
        type="button"
        :aria-pressed="draft.level === id"
        @click="choose(id)"
      >
        {{ label }}
      </button>
    </div>
    <p class="scope">
      {{
        paired ? "仅设置本机连接词卡。" : ""
      }}词头、释义与来源许可始终保留。选择预设可恢复默认顺序。
    </p>
    <div class="editor">
      <div class="fields">
        <div v-for="field in fields" :key="field" class="field">
          <label
            ><input
              type="checkbox"
              :checked="fixed(field) || sections.includes(field)"
              :disabled="fixed(field)"
              @change="toggle(field)"
            /><span>{{ CARD_SECTION_LABELS[field] }}</span></label
          >
          <template v-if="movable(field)">
            <button
              type="button"
              :aria-label="'上移' + CARD_SECTION_LABELS[field]"
              :disabled="enabled.indexOf(field) <= 0"
              @click="move(field, -1)"
            >
              ↑
            </button>
            <button
              type="button"
              :aria-label="'下移' + CARD_SECTION_LABELS[field]"
              :disabled="!enabled.includes(field) || enabled.at(-1) === field"
              @click="move(field, 1)"
            >
              ↓
            </button>
          </template>
        </div>
      </div>
      <CardPreview :entry="entry" :sections="sections">
        <template #quiz
          ><DictionaryQuiz
            v-if="entry"
            :entry-id="entry.entry_id"
            :questions="entry.learning?.practice?.questions"
        /></template>
        <p class="scope">
          {{
            [
              !paired && sections.includes("contexts") && "我的阅读语境",
              sections.includes("personal") && "个人笔记",
            ]
              .filter(Boolean)
              .join(" · ")
          }}
        </p>
      </CardPreview>
    </div>
    <footer class="v3-dialog-actions">
      <button class="v3-secondary" type="button" :disabled="busy" @click="emit('close')">
        取消
      </button>
      <button
        class="mg-primary"
        type="button"
        :disabled="busy"
        @click="
          emit('save', {
            level: draft.level,
            sections: [...new Set<CardField>([...sections, 'sources'])],
          })
        "
      >
        保存词卡设置
      </button>
    </footer>
  </Dialog>
</template>
<style scoped>
.layout-dialog :deep(header h2) {
  font: 600 1.08rem/1.5 system-ui;
}
.layout-dialog :deep(.v3-dialog-body) {
  padding: 14px 18px 0;
}
.presets {
  display: flex;
  border-radius: 10px;
  gap: 2px;
  padding: 3px;
  background: color-mix(in srgb, var(--text) 7%, var(--surface));
}
.presets button {
  flex: 1;
  min-width: 0;
  padding: 7px 2px;
  color: var(--muted);
  font: 500 0.84rem/1.5 system-ui;
  border: 0;
  border-radius: 8px;
}
.presets button[aria-pressed="true"] {
  color: var(--text);
  background: var(--surface);
  box-shadow: 0 1px 3px #0002;
}
.scope {
  font-size: 0.78rem;
  line-height: 1.65;
  color: var(--muted);
  margin: 12px 0;
}
.editor {
  display: grid;
  gap: 14px;
  grid-template-columns: minmax(215px, 1fr) minmax(0, 1fr);
  align-items: start;
}
.fields {
  max-height: min(48vh, 440px);
  overflow: auto;
  padding-right: 4px;
}
.field {
  display: flex;
  align-items: center;
  gap: 3px;
  min-height: 39px;
  border-top: 1px solid var(--line);
}
.field label {
  display: flex;
  gap: 8px;
  align-items: center;
  flex: 1;
  font-size: 0.85rem;
  min-width: 0;
  line-height: 1.4;
}
.field input {
  accent-color: var(--accent);
  flex: none;
}
.field button {
  color: var(--text);
  border: 1px solid var(--line);
  border-radius: 6px;
  width: 28px;
  min-height: 28px;
}
.field button:disabled {
  opacity: 0.36;
}
.field button:enabled:hover {
  background: var(--accent-soft);
}
.layout-dialog .v3-dialog-actions {
  position: sticky;
  bottom: 0;
  background: var(--surface);
  margin-top: 10px;
  padding: 12px 0;
  display: flex;
  justify-content: flex-end;
  gap: 8px;
}
@media (max-width: 640px) {
  .editor {
    grid-template-columns: minmax(0, 1fr);
    gap: 8px;
  }
  .fields,
  .editor .card-preview {
    max-height: 26vh;
  }
  .layout-dialog :deep(header) {
    padding: 12px 16px;
  }
  .layout-dialog :deep(.v3-dialog-body) {
    padding: 10px 14px 0;
  }
  .layout-dialog .v3-dialog-actions {
    margin-top: 4px;
  }
}
</style>
