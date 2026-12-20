<script lang="ts">
  import PreviewNode from "./PreviewNode.svelte";
  import type { PreviewTree } from "./preview-tree.svelte.js";

  let {
    tree,
    report,
  }: { tree: PreviewTree; report: (message: string, detail?: any) => void } = $props();
</script>

{#each tree.nodes as node, index (index)}
  <PreviewNode {node} {report} />
{/each}
