<script lang="ts">
  import AnyElement from "../internal/AnyElement.svelte";

  let {
    items = [],
    target,
    disabled = false,
    anyStyle,
    styleClass,
    pt,
    unstyled,
    externalStyles,
    onAOnItemSelect,
    onAOnShow,
    onAOnHide,
    children,
    ...rest
  }: any = $props();

  const events = $derived({
    aOnItemSelect: onAOnItemSelect,
    aOnShow: onAOnShow,
    aOnHide: onAOnHide,
  });
</script>

<AnyElement
  tag="any-contextmenu"
  props={{
    items,
    target,
    disabled,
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
