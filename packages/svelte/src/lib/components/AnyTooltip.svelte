<script lang="ts">
  import AnyElement from "../internal/AnyElement.svelte";

  let {
    content,
    target,
    position = "top",
    showDelay = 0,
    hideDelay = 0,
    disabled = false,
    anyStyle,
    styleClass,
    contentStyleClass,
    ariaLabel,
    pt,
    unstyled,
    externalStyles,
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
    disabled,
    anyStyle,
    styleClass,
    contentStyleClass,
    ariaLabel,
    pt,
    unstyled,
    externalStyles,
  }}
  {...rest}
>
  {@render children?.()}
</AnyElement>
