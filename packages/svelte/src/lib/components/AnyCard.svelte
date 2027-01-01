<script lang="ts">
  import AnyElement from "../internal/AnyElement.svelte";

  let {
    header,
    subtitle,
    deviceMode,
    anyStyle,
    styleClass,
    pt,
    unstyled,
    externalStyles,
    media,
    footer,
    children,
    ...rest
  }: any = $props();

  // A spread: a static slot="…" under a component is Svelte's own (legacy) slot,
  // not the custom element's slot. `media` fills the card's `header` slot (the
  // `header` prop is the title text).
  const mediaSlot = { slot: "header" };
  const footerSlot = { slot: "footer" };
</script>

<AnyElement
  tag="any-card"
  props={{ header, subtitle, deviceMode, anyStyle, styleClass, pt, unstyled, externalStyles }}
  {...rest}
>
  {#if media}
    <div {...mediaSlot}>{@render media()}</div>
  {/if}
  {@render children?.()}
  {#if footer}
    <div {...footerSlot}>{@render footer()}</div>
  {/if}
</AnyElement>
