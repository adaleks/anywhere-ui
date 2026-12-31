<script lang="ts">
  import AnyElement from "../internal/AnyElement.svelte";

  let {
    value = [],
    columns = [],
    expandedKeys = [],
    selectionMode,
    selectedKeys = [],
    sortField,
    sortOrder = 1,
    filters = {},
    filterMode = "lenient",
    globalFilter = "",
    loading = false,
    disabled = false,
    emptyMessage = "No records found.",
    emptyFilterMessage = "No matching records found.",
    deviceMode,
    anyStyle,
    styleClass,
    pt,
    unstyled,
    externalStyles,
    onAOnNodeToggle,
    onSelectedKeysChange,
    onSortChange,
    onFilterChange,
    ...rest
  }: any = $props();

  const events = $derived({
    aOnNodeToggle: onAOnNodeToggle,
    selectedKeysChange: onSelectedKeysChange,
    sortChange: onSortChange,
    filterChange: onFilterChange,
  });
</script>

<AnyElement
  tag="any-tree-table"
  props={{
    value,
    columns,
    expandedKeys,
    selectionMode,
    selectedKeys,
    sortField,
    sortOrder,
    filters,
    filterMode,
    globalFilter,
    loading,
    disabled,
    emptyMessage,
    emptyFilterMessage,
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
