<script lang="ts">
  import AnyElement from "../internal/AnyElement.svelte";

  let {
    activeIndex,
    anyStyle,
    styleClass,
    pt,
    unstyled,
    externalStyles,
    swipeable = false,
    deviceMode,
    onAOnTabChange,
    children,
    ...rest
  }: any = $props();

  const events = $derived({
    aOnTabChange: onAOnTabChange,
  });
</script>

<AnyElement
  tag="any-tab-view"
  props={{
    activeIndex,
    anyStyle,
    styleClass,
    pt,
    unstyled,
    externalStyles,
    swipeable,
    deviceMode,
  }}
  {events}
  {...rest}
>
  {@render children?.()}
</AnyElement>
