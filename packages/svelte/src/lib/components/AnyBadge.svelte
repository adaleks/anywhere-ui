<script lang="ts">
  import AnyElement from "../internal/AnyElement.svelte";

  let { value, severity, size, dot = false, deviceMode, ...rest }: any = $props();
</script>

<AnyElement tag="any-badge" props={{ value, severity, size, dot, deviceMode }} {...rest} />
