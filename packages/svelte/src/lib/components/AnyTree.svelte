<script lang="ts">
  import AnyElement from "../internal/AnyElement.svelte";

  let {
    nodes = [],
    selectionMode,
    checkbox = false,
    expandedKeys = [],
    selectedKeys = [],
    disabled = false,
    emptyMessage = "No nodes",
    deviceMode,
    anyStyle,
    styleClass,
    pt,
    unstyled,
    externalStyles,
    onNodeSelect,
    onNodeExpand,
    onTreeSelectionChange,
    ...rest
  }: any = $props();

  const events = $derived({
    nodeSelect: onNodeSelect,
    nodeExpand: onNodeExpand,
    treeSelectionChange: onTreeSelectionChange,
  });
</script>

<AnyElement
  tag="any-tree"
  props={{
    nodes,
    selectionMode,
    checkbox,
    expandedKeys,
    selectedKeys,
    disabled,
    emptyMessage,
    deviceMode,
    anyStyle,
    styleClass,
    pt,
    unstyled,
    externalStyles,
  }}
  {events}
  {...rest}
/>
