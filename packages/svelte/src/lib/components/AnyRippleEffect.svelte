<script lang="ts">
  import AnyElement from "../internal/AnyElement.svelte";

  let { children, ...rest }: any = $props();
</script>

<AnyElement tag="any-ripple-effect" {...rest}>
  {@render children?.()}
</AnyElement>
