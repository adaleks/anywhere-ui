<script lang="ts">
  import AnyElement from "../internal/AnyElement.svelte";

  let {
    visible = $bindable(true),
    severity = "info",
    text,
    icon,
    showIcon = true,
    closable = false,
    closeAriaLabel,
    life,
    deviceMode,
    anyStyle,
    styleClass,
    pt,
    unstyled,
    externalStyles,
    onVisibleChange,
    children,
    ...rest
  }: any = $props();
</script>

<AnyElement
  tag="any-message"
  model="visible"
  props={{ severity, text, icon, showIcon, closable, closeAriaLabel, life, deviceMode, anyStyle, styleClass, pt, unstyled, externalStyles }}
  bind:visible
  onVisibleChange={onVisibleChange}
  {...rest}
>
  {@render children?.()}
</AnyElement>
