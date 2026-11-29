<script lang="ts">
  import AnyElement from "../internal/AnyElement.svelte";

  let { value, severity, size, dot = false, ...rest }: any = $props();
</script>

<AnyElement tag="any-badge" props={{ value, severity, size, dot }} {...rest} />
