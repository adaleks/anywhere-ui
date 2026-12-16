<script lang="ts">
  import AnyElement from "../internal/AnyElement.svelte";

  let {
    value = [],
    columns = [],
    rows = 10,
    page = 1,
    paginator = false,
    showCurrentPageReport = false,
    selectionMode,
    selection = [],
    dataKey,
    showSelectAll = true,
    selectAllScope = "filtered",
    globalFilter = "",
    filters = {},
    filterDisplay = "row",
    sortField,
    sortOrder = 1,
    loading = false,
    scrollable = false,
    scrollViewportHeight = "20rem",
    emptyMessage = "No records found.",
    anyStyle,
    styleClass,
    pt,
    unstyled,
    externalStyles,
    onSortChange,
    onRowSelectionChange,
    onPageChange,
    onAOnSelectionClear,
    onFilterChange,
    ...rest
  }: any = $props();

  const events = $derived({
    sortChange: onSortChange,
    rowSelectionChange: onRowSelectionChange,
    pageChange: onPageChange,
    aOnSelectionClear: onAOnSelectionClear,
    filterChange: onFilterChange,
  });
</script>

<AnyElement
  tag="any-data-table"
  props={{
    value,
    columns,
    rows,
    page,
    paginator,
    showCurrentPageReport,
    selectionMode,
    selection,
    dataKey,
    showSelectAll,
    selectAllScope,
    globalFilter,
    filters,
    filterDisplay,
    sortField,
    sortOrder,
    loading,
    scrollable,
    scrollViewportHeight,
    emptyMessage,
    anyStyle,
    styleClass,
    pt,
    unstyled,
    externalStyles,
  }}
  {events}
  {...rest}
/>
