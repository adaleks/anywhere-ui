<script lang="ts">
  import AnyElement from "../internal/AnyElement.svelte";

  let {
    size,
    minSize = 0,
    gutterAriaLabel,
    deviceMode,
    anyStyle,
    styleClass,
    pt,
    unstyled,
    externalStyles,
    children,
    ...rest
  }: any = $props();
</script>

<AnyElement
  tag="any-splitter-panel"
  props={{ size, minSize, gutterAriaLabel, deviceMode, anyStyle, styleClass, pt, unstyled, externalStyles }}
  {...rest}
>
  {@render children?.()}
</AnyElement>
