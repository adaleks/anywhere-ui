<script lang="ts">
  import AnyElement from "../internal/AnyElement.svelte";

  let {
    width = "100%",
    height = "1rem",
    shape = "rectangle",
    animation = "shimmer",
    respectReducedMotion = false,
    borderRadius,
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
    anyStyle,
    styleClass,
    pt,
    unstyled,
    externalStyles,
  }}
  {...rest}
/>
