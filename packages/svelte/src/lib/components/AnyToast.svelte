<script lang="ts">
  import AnyElement from "../internal/AnyElement.svelte";

  let {
    position = "top-right",
    maxWidth = "24rem",
    baseZIndex = 2000,
    ariaLabel = "Notifications",
    group,
    mobileStackLimit = 3,
    deviceMode,
    anyStyle,
    pt,
    unstyled,
    externalStyles,
    ...rest
  }: any = $props();
</script>

<AnyElement
  tag="any-toast"
  props={{
    position,
    maxWidth,
    baseZIndex,
    ariaLabel,
    group,
    mobileStackLimit,
    deviceMode,
    anyStyle,
    pt,
    unstyled,
    externalStyles,
  }}
  {...rest}
/>
