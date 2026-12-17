<script lang="ts">
  import AnyElement from "../internal/AnyElement.svelte";

  let {
    visible = $bindable(false),
    header,
    modal = true,
    dismissableMask = true,
    closeOnEscape = true,
    closable = true,
    showHeader = true,
    blockScroll = true,
    width,
    height,
    position = "center",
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
    mobilePresentation,
    onVisibleChange,
    children,
    ...rest
  }: any = $props();
</script>

<AnyElement
  tag="any-dialog"
  model="visible"
  props={{
    header,
    modal,
    dismissableMask,
    closeOnEscape,
    closable,
    showHeader,
    blockScroll,
    width,
    height,
    position,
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
    mobilePresentation,
  }}
  bind:visible
  onVisibleChange={onVisibleChange}
  {...rest}
>
  {@render children?.()}
</AnyElement>
