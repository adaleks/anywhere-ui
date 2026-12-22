<script lang="ts">
  import AnyElement from "../internal/AnyElement.svelte";

  let {
    content,
    target,
    position = "top",
    showDelay = 0,
    hideDelay = 0,
    touchHideDelay = 3000,
    disabled = false,
    anyStyle,
    styleClass,
    contentStyleClass,
    ariaLabel,
    pt,
    unstyled,
    externalStyles,
    deviceMode,
    children,
    ...rest
  }: any = $props();
</script>

<AnyElement
  tag="any-tooltip"
  props={{
    content,
    target,
    position,
    showDelay,
    hideDelay,
    touchHideDelay,
    disabled,
    anyStyle,
    styleClass,
    contentStyleClass,
    ariaLabel,
    pt,
    unstyled,
    externalStyles,
    deviceMode,
  }}
  {...rest}
>
  {@render children?.()}
</AnyElement>
