<script lang="ts">
  import AnyElement from "../internal/AnyElement.svelte";

  let {
    items = [],
    anyStyle,
    styleClass,
    ariaLabel,
    header,
    backLabel = "Back",
    pt,
    unstyled,
    externalStyles,
    deviceMode,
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
    header,
    backLabel,
    pt,
    unstyled,
    externalStyles,
    deviceMode,
  }}
  {events}
  {...rest}
/>
