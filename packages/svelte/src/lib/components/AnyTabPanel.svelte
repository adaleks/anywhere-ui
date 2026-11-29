<script lang="ts">
  import AnyElement from "../internal/AnyElement.svelte";

  let { header, disabled = false, children, ...rest }: any = $props();
</script>

<AnyElement tag="any-tab-panel" props={{ header, disabled }} {...rest}>
  {@render children?.()}
</AnyElement>
