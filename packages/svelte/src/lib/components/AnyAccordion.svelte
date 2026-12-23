<script lang="ts">
  import AnyElement from "../internal/AnyElement.svelte";

  let {
    multiple = false,
    collapsible = true,
    disabled = false,
    activeIndex = 0,
    anyStyle,
    styleClass,
    pt,
    unstyled,
    externalStyles,
    deviceMode,
    onAOnToggle,
    children,
    ...rest
  }: any = $props();

  const events = $derived({
    aOnToggle: onAOnToggle,
  });
</script>

<AnyElement
  tag="any-accordion"
  props={{
    multiple,
    collapsible,
    disabled,
    activeIndex,
    anyStyle,
    styleClass,
    pt,
    unstyled,
    externalStyles,
    deviceMode,
  }}
  {events}
  {...rest}
>
  {@render children?.()}
</AnyElement>
