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
    pt,
    unstyled,
    externalStyles,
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
    pt,
    unstyled,
    externalStyles,
  }}
  bind:visible
  onVisibleChange={onVisibleChange}
  {...rest}
>
  {@render children?.()}
</AnyElement>
