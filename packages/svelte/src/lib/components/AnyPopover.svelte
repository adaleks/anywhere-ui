<script lang="ts">
  import AnyElement from "../internal/AnyElement.svelte";

  let {
    visible = $bindable(false),
    target,
    position = "bottom-start",
    dismissable = true,
    closeOnEscape = true,
    anyStyle,
    styleClass,
    contentStyleClass,
    ariaLabel,
    header,
    pt,
    unstyled,
    externalStyles,
    deviceMode,
    onVisibleChange,
    children,
    ...rest
  }: any = $props();
</script>

<AnyElement
  tag="any-popover"
  model="visible"
  props={{
    target,
    position,
    dismissable,
    closeOnEscape,
    anyStyle,
    styleClass,
    contentStyleClass,
    ariaLabel,
    header,
    pt,
    unstyled,
    externalStyles,
    deviceMode,
  }}
  bind:visible
  onVisibleChange={onVisibleChange}
  {...rest}
>
  {@render children?.()}
</AnyElement>
