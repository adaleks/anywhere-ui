<script lang="ts">
  import AnyElement from "../internal/AnyElement.svelte";

  let {
    legend,
    toggleable = false,
    collapsed = $bindable(false),
    deviceMode,
    anyStyle,
    styleClass,
    pt,
    unstyled,
    externalStyles,
    onCollapsedChange,
    children,
    ...rest
  }: any = $props();

  // bind:collapsed follows the state the user changes (the legend button or toggle())
  const events = $derived({
    collapsedChange: (event: CustomEvent<boolean>) => {
      collapsed = !!event.detail;
      onCollapsedChange?.(event);
    },
  });
</script>

<AnyElement
  tag="any-fieldset"
  props={{ legend, toggleable, collapsed, deviceMode, anyStyle, styleClass, pt, unstyled, externalStyles }}
  {events}
  {...rest}
>
  {@render children?.()}
</AnyElement>
