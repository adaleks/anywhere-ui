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
    onAOnNodeSelect,
    onNodeSelect,
    onAOnNodeToggle,
    onNodeExpand,
    onTreeSelectionChange,
    ...rest
  }: any = $props();

  const events = $derived({
    aOnNodeSelect: onAOnNodeSelect,
    nodeSelect: onNodeSelect, // deprecated name, removed in 1.0.0
    aOnNodeToggle: onAOnNodeToggle,
    nodeExpand: onNodeExpand, // deprecated name, removed in 1.0.0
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
