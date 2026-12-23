<script lang="ts">
  import AnyElement from "../internal/AnyElement.svelte";

  let {
    items = [],
    itemSize,
    scrollerHeight,
    lazy = false,
    rowsPerPage,
    itemTag,
    itemElemClass,
    deviceMode,
    itemTemplate = "#=item.label#",
    children,
    ...rest
  }: any = $props();
</script>

<AnyElement
  tag="any-virtual-scroller"
  props={{ items, itemSize, scrollerHeight, lazy, rowsPerPage, itemTag, itemElemClass, deviceMode }}
  {...rest}
>
  {#if children}
    {@render children()}
  {:else}
    {@html `<div slot="item">${itemTemplate}</div>`}
  {/if}
</AnyElement>
