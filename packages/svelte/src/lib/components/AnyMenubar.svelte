<script lang="ts">
  import AnyElement from "../internal/AnyElement.svelte";

  let {
    items = [],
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
  tag="any-menubar"
  props={{
    items,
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
