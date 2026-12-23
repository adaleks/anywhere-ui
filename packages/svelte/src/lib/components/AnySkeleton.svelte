<script lang="ts">
  import AnyElement from "../internal/AnyElement.svelte";

  let {
    width = "100%",
    height,
    shape = "rectangle",
    animation = "shimmer",
    respectReducedMotion = false,
    borderRadius,
    deviceMode,
    anyStyle,
    styleClass,
    pt,
    unstyled,
    externalStyles,
    ...rest
  }: any = $props();
</script>

<AnyElement
  tag="any-skeleton"
  props={{
    width,
    height,
    shape,
    animation,
    respectReducedMotion,
    borderRadius,
    deviceMode,
    anyStyle,
    styleClass,
    pt,
    unstyled,
    externalStyles,
  }}
  {...rest}
/>
