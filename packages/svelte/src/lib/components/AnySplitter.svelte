<script lang="ts">
  import AnyElement from "../internal/AnyElement.svelte";

  let {
    layout = "horizontal",
    gutterSize = 4,
    step = 5,
    disabled = false,
    stateKey,
    stateStorage = "local",
    mobileLayout = "stack",
    deviceMode,
    anyStyle,
    styleClass,
    pt,
    unstyled,
    externalStyles,
    onAOnResizeStart,
    onAOnResizeEnd,
    children,
    ...rest
  }: any = $props();

  const events = $derived({
    aOnResizeStart: onAOnResizeStart,
    aOnResizeEnd: onAOnResizeEnd,
  });
</script>

<AnyElement
  tag="any-splitter"
  props={{
    layout,
    gutterSize,
    step,
    disabled,
    stateKey,
    stateStorage,
    mobileLayout,
    deviceMode,
    anyStyle,
    styleClass,
    pt,
    unstyled,
    externalStyles,
  }}
  {events}
  {...rest}
>
  {@render children?.()}
</AnyElement>
