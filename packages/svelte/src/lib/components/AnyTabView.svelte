<script lang="ts">
  import AnyElement from "../internal/AnyElement.svelte";

  let { activeIndex, children, ...rest }: any = $props();
</script>

<AnyElement tag="any-tab-view" props={{ activeIndex }} {...rest}>
  {@render children?.()}
</AnyElement>
