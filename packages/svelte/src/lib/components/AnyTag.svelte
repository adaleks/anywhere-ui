<script lang="ts">
  import AnyElement from "../internal/AnyElement.svelte";

  let {
    value,
    severity = "primary",
    rounded = false,
    icon,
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
  tag="any-tag"
  props={{ value, severity, rounded, icon, deviceMode, anyStyle, styleClass, pt, unstyled, externalStyles }}
  {...rest}
>
  {@render children?.()}
</AnyElement>
