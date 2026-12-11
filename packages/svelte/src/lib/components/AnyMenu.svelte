<script lang="ts">
  import AnyElement from "../internal/AnyElement.svelte";

  let {
    items = [],
    orientation = "vertical",
    anyStyle,
    styleClass,
    ariaLabel,
    pt,
    unstyled,
    externalStyles,
    onAOnItemSelect,
    ...rest
  }: any = $props();

  const events = $derived({
    aOnItemSelect: onAOnItemSelect,
  });
</script>

<AnyElement
  tag="any-menu"
  props={{
    items,
    orientation,
    anyStyle,
    styleClass,
    ariaLabel,
    pt,
    unstyled,
    externalStyles,
  }}
  {events}
  {...rest}
/>
