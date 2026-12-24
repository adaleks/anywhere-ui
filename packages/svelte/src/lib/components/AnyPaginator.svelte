<script lang="ts">
  import AnyElement from "../internal/AnyElement.svelte";

  let {
    page = 1,
    rows = 10,
    totalRecords = 0,
    rowsPerPageOptions = [10, 20, 50],
    showRowsPerPage = true,
    showPageLinks = true,
    maxPageLinks = 5,
    showCurrentPageReport = false,
    currentPageReportTemplate,
    pageStatusTemplate = "Page {page} of {pageCount}",
    rowsPerPageLabel = "Rows per page",
    deviceMode,
    disabled = false,
    anyStyle,
    styleClass,
    pt,
    unstyled,
    externalStyles,
    onPageChange,
    ...rest
  }: any = $props();

  const events = $derived({
    pageChange: onPageChange,
  });
</script>

<AnyElement
  tag="any-paginator"
  props={{
    page,
    rows,
    totalRecords,
    rowsPerPageOptions,
    showRowsPerPage,
    showPageLinks,
    maxPageLinks,
    showCurrentPageReport,
    currentPageReportTemplate,
    pageStatusTemplate,
    rowsPerPageLabel,
    deviceMode,
    disabled,
    anyStyle,
    styleClass,
    pt,
    unstyled,
    externalStyles,
  }}
  {events}
  {...rest}
/>
