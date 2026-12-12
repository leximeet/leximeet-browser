<script setup lang="ts">
import { onMounted, shallowRef } from "vue";
import { useWorkspace } from "./useWorkspace.ts";
import CardEditor from "./CardEditor.vue";
import type { CoreEntry } from "../../lib/lexicon.ts";
import type { WorkspacePreferences } from "../../lib/workspace-model.ts";
defineProps<{ initialLevel?: WorkspacePreferences["card"]["level"] }>();
const emit = defineEmits<{ close: [] }>();
const ctx = useWorkspace();
const preview = shallowRef<CoreEntry | null>(null);
onMounted(async () => {
  try {
    preview.value = (await ctx.lexicon.lookup("run"))?.raw || null;
  } catch {
    preview.value = null;
  }
});
async function save(card: WorkspacePreferences["card"]) {
  if (await ctx.savePreferences({ ...ctx.preferences.value, card })) emit("close");
}
</script>
<template>
  <CardEditor
    :current="ctx.preferences.value.card"
    :initial-level="initialLevel"
    :entry="preview"
    :busy="ctx.busy.value"
    @close="emit('close')"
    @save="save"
  />
</template>
