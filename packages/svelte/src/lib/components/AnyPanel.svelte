<script lang="ts">
  import AnyElement from "../internal/AnyElement.svelte";

  let {
    header,
    toggleable = false,
    collapsed = $bindable(false),
    disabled = false,
    toggleAriaLabel,
    deviceMode,
    anyStyle,
    styleClass,
    pt,
    unstyled,
    externalStyles,
    onCollapsedChange,
    icons,
    footer,
    children,
    ...rest
  }: any = $props();

  // bind:collapsed follows the state the user changes (the toggle button or toggle())
  const events = $derived({
    collapsedChange: (event: CustomEvent<boolean>) => {
      collapsed = !!event.detail;
      onCollapsedChange?.(event);
    },
  });

  // A spread: a static slot="…" under a component is Svelte's own (legacy) slot,
  // not the custom element's slot.
  const iconsSlot = { slot: "icons" };
  const footerSlot = { slot: "footer" };
</script>

<AnyElement
  tag="any-panel"
  props={{
    header,
    toggleable,
    collapsed,
    disabled,
    toggleAriaLabel,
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
  {#if icons}
    <div {...iconsSlot}>{@render icons()}</div>
  {/if}
  {@render children?.()}
  {#if footer}
    <div {...footerSlot}>{@render footer()}</div>
  {/if}
</AnyElement>
