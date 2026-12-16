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
    hiddenColumns = [],
    showColumnChooser = false,
    aggregateScope = "filtered",
    sortField,
    sortOrder = 1,
    loading = false,
    loadingRows,
    density = "comfortable",
    stripedRows = false,
    scrollable = false,
    scrollViewportHeight = "20rem",
    emptyMessage = "No records found.",
    emptyFilterMessage = "No rows match the filters.",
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
    onColumnVisibilityChange,
    ...rest
  }: any = $props();

  const events = $derived({
    sortChange: onSortChange,
    rowSelectionChange: onRowSelectionChange,
    pageChange: onPageChange,
    aOnSelectionClear: onAOnSelectionClear,
    filterChange: onFilterChange,
    columnVisibilityChange: onColumnVisibilityChange,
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
    hiddenColumns,
    showColumnChooser,
    aggregateScope,
    sortField,
    sortOrder,
    loading,
    loadingRows,
    density,
    stripedRows,
    scrollable,
    scrollViewportHeight,
    emptyMessage,
    emptyFilterMessage,
    anyStyle,
    styleClass,
    pt,
    unstyled,
    externalStyles,
  }}
  {events}
  {...rest}
/>
