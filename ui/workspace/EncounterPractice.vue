<script setup lang="ts">
import { ref, shallowRef } from "vue";
import type { LibraryItem } from "../../lib/workspace-model.ts";
import type { LocalEncounter } from "../../lib/local-model.ts";
import type { LearningReceipt } from "../../lib/learning-repository.ts";
import { encounterQuestion, sourceUrl } from "../../lib/encounter-practice.ts";
import { useWorkspace } from "./useWorkspace.ts";
import Dialog from "./Dialog.vue";
const props = defineProps<{ item: LibraryItem; event: LocalEncounter }>();
const emit = defineEmits<{ close: [] }>();
const ctx = useWorkspace();
// 单句自测不改练习中心的队列和断点。首次作答才冻结题目，失败时沿用原提交身份及答案。
const question = encounterQuestion(props.item, props.event);
const session = crypto.randomUUID(),
  submissionId = crypto.randomUUID(),
  started = Date.now();
const input = ref(""),
  receipt = shallowRef<LearningReceipt>(),
  pending = ref(false);
let answer: string | undefined;
function close() {
  if (!pending.value) emit("close");
}
async function submit() {
  if (
    !question ||
    !input.value.trim() ||
    receipt.value ||
    pending.value ||
    ctx.busy.value
  )
    return;
  pending.value = true;
  answer ??= input.value.trim();
  const submission = answer;
  try {
    let result: LearningReceipt | undefined;
    const saved = await ctx.work(async () => {
      const active = ctx.encounters.value.find((e) => e.id === props.event.id);
      if (
        !active ||
        encounterQuestion(props.item, active)?.sentence !== question.sentence
      )
        throw new Error("原句已变更，请重新打开练习");
      const frozen = await ctx.learning.prepare(
        session,
        props.item,
        "cloze",
        ctx.preferences.value.practice.ignoreCase,
        [question.sentence],
      );
      if (frozen.sentence !== question.sentence || frozen.wordId !== active.wordId)
        throw new Error("原句与练习不匹配");
      result = await ctx.library.learning.submit({
        submissionId,
        attemptId: frozen.attemptId,
        answer: submission,
        durationMs: Math.max(0, Date.now() - started),
      });
    });
    if (saved) receipt.value = result;
  } finally {
    pending.value = false;
  }
}
</script>
<template>
  <Dialog title="原句填空" class="encounter-practice" @close="close">
    <blockquote>{{ receipt ? question?.sentence : question?.question }}</blockquote>
    <form v-if="!receipt" @submit.prevent="submit">
      <input
        v-model="input"
        aria-label="练习答案"
        autofocus
        autocomplete="off"
        spellcheck="false"
        maxlength="120"
        placeholder="填入缺少的单词"
        :readonly="!!answer"
        @keydown.enter="
          (event) => {
            if (event.isComposing || event.keyCode === 229) event.preventDefault();
          }
        "
      />
      <p v-if="ctx.error.value" role="alert">{{ ctx.error.value }}</p>
      <footer class="v3-dialog-actions">
        <button type="button" class="v3-secondary" :disabled="pending" @click="close">
          取消
        </button>
        <button
          type="submit"
          class="mg-primary"
          :disabled="pending || !input.trim() || ctx.busy.value"
        >
          {{ pending ? "保存中…" : answer ? "重试保存" : "确认答案" }}
        </button>
      </footer>
    </form>
    <template v-else>
      <p role="status">
        {{ receipt.event.correct ? "答对了" : "正确答案是 " + item.word }} ·
        {{ receipt.score }} / 30 分
      </p>
      <footer class="v3-dialog-actions">
        <a
          v-if="sourceUrl(event.source.url)"
          class="v3-secondary"
          :href="sourceUrl(event.source.url)"
          target="_blank"
          rel="noreferrer noopener"
          >返回来源 ↗</a
        >
        <button type="button" class="mg-primary" @click="close">回到词卡</button>
      </footer>
    </template>
  </Dialog>
</template>
<style scoped>
.encounter-practice::backdrop {
  background: color-mix(in srgb, var(--surface) 90%, transparent);
  backdrop-filter: blur(14px);
}
.encounter-practice blockquote {
  font: 500 1.1rem/1.65 system-ui;
  overflow-wrap: anywhere;
  margin: 0 0 18px;
}
.encounter-practice input {
  width: 100%;
  min-width: 0;
  box-sizing: border-box;
}
.encounter-practice a {
  display: inline-flex;
  align-items: center;
  justify-content: center;
}
</style>
