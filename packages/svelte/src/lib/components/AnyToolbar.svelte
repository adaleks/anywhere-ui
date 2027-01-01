<script lang="ts">
  import AnyElement from "../internal/AnyElement.svelte";

  let {
    ariaLabel,
    overflow = "wrap",
    deviceMode,
    anyStyle,
    styleClass,
    pt,
    unstyled,
    externalStyles,
    start,
    center,
    end,
    children,
    ...rest
  }: any = $props();

  // A spread: a static slot="…" under a component is Svelte's own (legacy) slot,
  // not the custom element's slot. The wrappers have `display: contents`, so each
  // control in a snippet is its own item of the toolbar's group.
  const startSlot = { slot: "start", style: "display: contents" };
  const centerSlot = { slot: "center", style: "display: contents" };
  const endSlot = { slot: "end", style: "display: contents" };
</script>

<AnyElement
  tag="any-toolbar"
  props={{ ariaLabel, overflow, deviceMode, anyStyle, styleClass, pt, unstyled, externalStyles }}
  {...rest}
>
  {#if start}
    <div {...startSlot}>{@render start()}</div>
  {/if}
  {@render children?.()}
  {#if center}
    <div {...centerSlot}>{@render center()}</div>
  {/if}
  {#if end}
    <div {...endSlot}>{@render end()}</div>
  {/if}
</AnyElement>
