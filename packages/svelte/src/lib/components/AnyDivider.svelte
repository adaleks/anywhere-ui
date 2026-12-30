<script lang="ts">
  import AnyElement from "../internal/AnyElement.svelte";

  let {
    layout = "horizontal",
    type = "solid",
    align,
    ariaLabel,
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
  tag="any-divider"
  props={{ layout, type, align, ariaLabel, deviceMode, anyStyle, styleClass, pt, unstyled, externalStyles }}
  {...rest}
>
  {@render children?.()}
</AnyElement>
