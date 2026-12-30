<script lang="ts">
  import AnyElement from "../internal/AnyElement.svelte";

  let {
    image,
    imageAlt,
    label,
    icon,
    size = "normal",
    shape = "square",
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
  tag="any-avatar"
  props={{ image, imageAlt, label, icon, size, shape, ariaLabel, deviceMode, anyStyle, styleClass, pt, unstyled, externalStyles }}
  {...rest}
>
  {@render children?.()}
</AnyElement>
