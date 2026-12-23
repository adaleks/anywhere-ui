<script lang="ts">
  import AnyElement from "../internal/AnyElement.svelte";

  let {
    header,
    disabled = false,
    selected = false,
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
  tag="any-accordion-panel"
  props={{
    header,
    disabled,
    selected,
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
