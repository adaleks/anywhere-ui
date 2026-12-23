<script lang="ts">
  import AnyElement from "../internal/AnyElement.svelte";

  let {
    items = [],
    separator = "/",
    anyStyle,
    styleClass,
    ariaLabel = "Breadcrumb",
    pt,
    unstyled,
    externalStyles,
    overflowLabel = "More pages",
    deviceMode,
    onAOnItemSelect,
    ...rest
  }: any = $props();

  const events = $derived({
    aOnItemSelect: onAOnItemSelect,
  });
</script>

<AnyElement
  tag="any-breadcrumb"
  props={{
    items,
    separator,
    anyStyle,
    styleClass,
    ariaLabel,
    pt,
    unstyled,
    externalStyles,
    overflowLabel,
    deviceMode,
  }}
  {events}
  {...rest}
/>
