<script setup lang="ts">
import PronunciationHint from "../PronunciationHint.vue";
import DictionaryQuiz from "../DictionaryQuiz.vue";
import { computed, ref, watch } from "vue";
import { useWorkspace } from "./useWorkspace.ts";
import Icon from "../Icon.vue";
import CardSettings from "./CardSettings.vue";
import EncounterPractice from "./EncounterPractice.vue";
import { encounterQuestion, sourceUrl } from "../../lib/encounter-practice.ts";
import DictionaryEntry from "../DictionaryEntry.vue";
import CardSources from "../CardSources.vue";
import CardPronunciation from "../CardPronunciation.vue";
import type { LexiconEntry } from "../../lib/lexicon.ts";
import type { LibraryItem } from "../../lib/workspace-model.ts";
import { PRACTICE_LABELS } from "../../lib/practice-session.ts";
import { readableCardSections } from "../../lib/word-card-content.ts";
const props = defineProps<{
  item?: LibraryItem | null;
  word?: string;
  hideMeaning?: boolean;
  compact?: boolean;
  allowContextPractice?: boolean;
}>();
const ctx = useWorkspace();
const { preferences, encounters, reviews, audioState } = ctx;
const entry = ref<LexiconEntry | null>(null),
  loading = ref(false),
  error = ref(""),
  tab = ref("meaning"),
  configure = ref(false),
  expanded = ref(false);
let generation = 0;
const fields = computed(() => readableCardSections(preferences.value.card));
const visible = computed(() => new Set(fields.value));
const minimal = computed(() => preferences.value.card.level === "minimal");
const showRecords = computed(() => !minimal.value);
const tabs = computed(() => [
  { key: "meaning", label: "释义" },
  ...(visible.value.has("contexts")
    ? [
        {
          key: "context",
          label: "语境" + (contexts.value.length ? " " + contexts.value.length : ""),
        },
      ]
    : []),
  ...(showRecords.value ? [{ key: "records", label: "记录" }] : []),
]);
function moveTab(event: KeyboardEvent) {
  const buttons = Array.from(
    (event.currentTarget as HTMLElement).querySelectorAll("button"),
  );
  const index = buttons.indexOf(event.target as HTMLButtonElement);
  const target = {
    ArrowLeft: index - 1,
    ArrowRight: index + 1,
    Home: 0,
    End: buttons.length - 1,
  }[event.key];
  if (target === undefined || index < 0) return;
  event.preventDefault();
  const next = (target + buttons.length) % buttons.length;
  buttons[next]?.focus();
  tab.value = tabs.value[next]?.key || "meaning";
}
const cardItem = computed(
  () =>
    props.item ||
    ctx.items.value.find((i) => i.key === entry.value?.word.toLowerCase()) ||
    null,
);
const contexts = computed(() =>
  encounters.value.filter(
    (e) => e.wordId === cardItem.value?.personal?.id && !e.undoneAt,
  ),
);
const practiceId = ref("");
const practiceEvent = computed(() =>
  contexts.value.find((e) => e.id === practiceId.value),
);
watch(practiceEvent, (value) => {
  if (!value) practiceId.value = "";
});
watch(tabs, (list) => {
  if (!list.some((item) => item.key === tab.value)) tab.value = "meaning";
});
const meaning = computed(
  () => entry.value?.translation || props.item?.meaning || "本词暂无释义",
);
watch(
  () => props.word || props.item?.word,
  async (word) => {
    const current = ++generation;
    expanded.value = false;
    entry.value = null;
    loading.value = true;
    error.value = "";
    try {
      const found = word ? await ctx.lexicon.lookup(word) : null;
      if (current === generation) entry.value = found;
    } catch (e) {
      if (current === generation) error.value = (e as Error).message;
    } finally {
      if (current === generation) loading.value = false;
    }
  },
  { immediate: true },
);
function openSettings() {
  configure.value = true;
}
function collectionName(value: unknown) {
  const id = (value as { catalog_id?: string })?.catalog_id;
  return ctx.catalogs.value.find((catalog) => catalog.id === id)?.title || "";
}
</script>
<template>
  <article class="v3-word-card" :class="{ compact }" aria-label="单词词卡">
    <header>
      <h2>{{ word || cardItem?.word }}</h2>
      <button
        type="button"
        class="v3-pronounce"
        :aria-label="`朗读 ${word || cardItem?.word}`"
        @click="
          ctx.audio.play(
            entry?.word || word || cardItem?.word || '',
            preferences.pronunciation,
          )
        "
      >
        <Icon name="volume" />
      </button>
      <button
        type="button"
        class="card-config"
        title="词卡显示设置"
        aria-label="词卡显示设置"
        @click="openSettings"
      >
        <Icon name="adjustments-horizontal" />
      </button>
    </header>
    <CardPronunciation
      v-if="visible.has('pronunciations') && !hideMeaning && entry"
      class="v3-card-pronunciation"
      :entry="entry.raw"
      @play="
        (accent) =>
          entry && ctx.audio.play(entry.word, { ...preferences.pronunciation, accent })
      "
    />
    <PronunciationHint
      v-if="visible.has('pronunciations') && !hideMeaning"
      :hint="entry?.raw?.learning?.pronunciation_hint_zh"
    />
    <p v-if="audioState.phase === 'error'" role="status" class="v3-muted">
      {{ audioState.message }}
    </p>
    <p v-if="error" role="alert">{{ error }}</p>
    <p
      v-if="
        !hideMeaning &&
        (!minimal ||
          !entry?.senses.length ||
          entry.raw.editorial?.display_zh ||
          (compact && !expanded))
      "
      class="v3-card-summary"
    >
      {{ meaning }}
    </p>
    <div v-if="cardItem && !minimal" class="v3-card-origin">
      <span v-if="cardItem.inTarget">学习目标</span
      ><span v-if="cardItem.collected">手动采集</span
      ><span v-if="contexts.length">遇见 {{ contexts.length }}</span
      ><span>{{
        ["due", "review"].includes(cardItem.status)
          ? "待复习"
          : cardItem.status === "learning"
            ? "学习中"
            : cardItem.status === "mastered"
              ? "已熟悉"
              : cardItem.scheduled
                ? "待学习"
                : "未学习"
      }}</span
      ><span
        v-if="cardItem.familiarity"
        :title="
          cardItem.dueAt
            ? `复习时间：${new Date(cardItem.dueAt).toLocaleString()}`
            : cardItem.familiarity.nextDecayAt
              ? `下一次衰减：${new Date(cardItem.familiarity.nextDecayAt).toLocaleString()}`
              : '初始 10 分，20 分完成初学，30 分进入休息期'
        "
        >{{ cardItem.familiarity.score }} / 30 分</span
      >
    </div>
    <button
      v-if="compact && !hideMeaning"
      type="button"
      class="v3-card-expand"
      :aria-expanded="expanded"
      @click="expanded = !expanded"
    >
      {{ expanded ? "收起详情" : "更多词卡信息" }}
    </button>
    <div v-if="!hideMeaning && (!compact || expanded)" class="v3-card-details">
      <nav
        v-if="tabs.length > 1"
        class="v3-tabs"
        aria-label="词卡内容"
        @keydown="moveTab"
      >
        <button
          v-for="item in tabs"
          :key="item.key"
          type="button"
          :class="{ active: tab === item.key }"
          :aria-pressed="tab === item.key"
          @click="tab = item.key"
        >
          {{ item.label }}
        </button>
      </nav>
      <div class="v3-card-scroll" :key="(entry?.entryId || '') + tab">
        <template v-if="tab === 'context' && visible.has('contexts')"
          ><p v-if="!contexts.length" class="v3-muted">尚未保存阅读语境</p>
          <section v-for="event in contexts" :key="event.id" class="v3-context">
            <small
              >{{ event.source.title }} ·
              {{ new Date(event.occurredAt).toLocaleDateString() }}</small
            >
            <blockquote>{{ event.savedExcerpt }}</blockquote>
            <p v-if="event.annotation.note">{{ event.annotation.note }}</p>
            <div class="context-actions">
              <button
                v-if="allowContextPractice && encounterQuestion(cardItem, event)"
                type="button"
                class="v3-secondary"
                @click="practiceId = event.id"
              >
                用这句练习
              </button>
              <a
                v-if="sourceUrl(event.source.url)"
                :href="sourceUrl(event.source.url)"
                target="_blank"
                rel="noreferrer noopener"
                >返回来源 ↗</a
              >
            </div>
          </section></template
        >
        <template v-else-if="tab === 'records'">
          <section v-if="visible.has('personal') && cardItem?.personal">
            <h3>个人笔记</h3>
            <p>{{ cardItem.personal.note || "尚未添加笔记" }}</p>
            <small v-if="cardItem.personal.notebookIds.length"
              >单词本：{{
                ctx.notebooks.value
                  .filter(
                    (book) =>
                      !book.deletedAt &&
                      cardItem?.personal?.notebookIds.includes(book.id),
                  )
                  .map((book) => book.name)
                  .join(" · ")
              }}</small
            >
          </section>
          <p
            v-for="p in ctx.attempts.value.filter(
              (p) => p.wordId === cardItem?.personal?.id && p.learning,
            )"
            :key="p.id"
          >
            {{ new Date(p.createdAt).toLocaleString() }} ·
            {{ PRACTICE_LABELS.find((m) => m[0] === p.mode)?.[1] }} ·
            {{
              p.learning?.signal === "reveal"
                ? "查看答案"
                : p.correct
                  ? "正确"
                  : "未掌握"
            }}{{ p.learning?.assisted ? " · 辅助" : ""
            }}{{ p.learning?.undoneAt ? " · 已撤销" : "" }}
          </p>
          <p
            v-for="f in reviews.filter(
              (f) => f.wordId === cardItem?.personal?.id && !f.sourceSubmissionId,
            )"
            :key="f.id"
          >
            {{ new Date(f.createdAt).toLocaleString() }} ·
            {{
              {
                again: "再想想",
                hard: "有点难",
                good: "记住了",
                easy: "很熟悉",
              }[f.rating]
            }}{{ f.undoneAt ? " · 已撤销" : "" }}
          </p>
          <p
            v-if="
              !reviews.some((f) => f.wordId === cardItem?.personal?.id) &&
              !ctx.attempts.value.some((p) => p.wordId === cardItem?.personal?.id)
            "
            class="v3-muted"
          >
            尚未留下学习评价
          </p></template
        >
        <DictionaryEntry
          v-else-if="entry"
          :entry="entry.raw"
          :sections="fields"
          :minimal="minimal"
          :catalog-name="collectionName"
        >
          <template #quiz
            ><DictionaryQuiz
              :entry-id="entry.raw.entry_id"
              :questions="entry.raw.learning?.practice?.questions"
          /></template>
        </DictionaryEntry>
        <p v-else class="v3-muted">
          {{ loading ? "正在读取词条…" : "词典未匹配，可继续保存个人笔记。" }}
        </p>
      </div>
    </div>
    <CardSources
      v-if="entry && !hideMeaning"
      :entry="entry.raw"
      :edition="
        entry.source.revision +
        (entry.source.edition === 'lite-text' ? ' · 轻量' : ' · 核心')
      "
    />
    <EncounterPractice
      v-if="allowContextPractice && cardItem && practiceEvent && visible.has('contexts')"
      :key="practiceEvent.id"
      :item="cardItem"
      :event="practiceEvent"
      @close="practiceId = ''"
    />
    <CardSettings v-if="configure" @close="configure = false" />
  </article>
</template>

<style scoped>
.context-actions {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 8px 14px;
  margin-top: 12px;
}
.v3-word-card > header {
  margin: 0;
  gap: 10px;
  flex-wrap: wrap;
}
.v3-word-card > header h2 {
  min-width: 0;
  font:
    650 1.9rem/1.25 -apple-system,
    BlinkMacSystemFont,
    system-ui,
    sans-serif;
  letter-spacing: -0.025em;
  margin: 0;
}
.v3-word-card .card-config {
  margin-left: auto;
  color: var(--muted);
  border-radius: 8px;
  padding: 6px;
}
.v3-word-card .card-config:hover {
  background: var(--accent-soft);
  color: var(--accent);
}
.v3-word-card .v3-card-summary {
  font: 500 1rem/1.55 system-ui;
  margin: 10px 0;
  overflow-wrap: anywhere;
}
.v3-word-card .v3-card-origin {
  gap: 6px 12px;
  margin: 8px 0 14px;
}
.v3-word-card .v3-card-origin span {
  font-size: 0.78rem;
  border: none;
  padding: 0;
}
.v3-word-card .v3-tabs {
  display: flex;
  gap: 3px;
  padding: 3px;
  background: color-mix(in srgb, var(--text) 6%, var(--surface));
  border: 0;
  border-radius: 10px;
  flex-wrap: wrap;
}
.v3-word-card .v3-tabs button {
  flex: 1 0 auto;
  padding: 6px 10px;
  color: var(--muted);
  border: 0;
  margin: 0;
  line-height: 1.5;
  font-size: 0.86rem;
}
.v3-word-card .v3-tabs button.active {
  background: var(--surface);
  color: var(--text);
  border: 0;
  box-shadow: 0 1px 3px #0002;
  border-radius: 8px;
  font-weight: 600;
}
.v3-word-card .v3-card-scroll {
  overflow-wrap: anywhere;
}
</style>
