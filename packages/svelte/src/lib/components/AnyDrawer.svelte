<script lang="ts">
  import AnyElement from "../internal/AnyElement.svelte";

  let {
    visible = $bindable(false),
    header,
    position = "right",
    size,
    modal = true,
    dismissableMask = true,
    closeOnEscape = true,
    closable = true,
    showHeader = true,
    blockScroll = true,
    anyStyle,
    styleClass,
    maskStyleClass,
    contentStyleClass,
    headerStyleClass,
    ariaLabel,
    ariaLabelledBy,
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
  tag="any-drawer"
  model="visible"
  props={{
    header,
    position,
    size,
    modal,
    dismissableMask,
    closeOnEscape,
    closable,
    showHeader,
    blockScroll,
    anyStyle,
    styleClass,
    maskStyleClass,
    contentStyleClass,
    headerStyleClass,
    ariaLabel,
    ariaLabelledBy,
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
