import AbstractView from "../AbstractView.js";

export default class extends AbstractView {
  constructor(params) {
    super(params);
    this.setTitle("DataTable");
  }

  executeScript() {
    this.appDoc = document.querySelector("#app-doc");
    this.appDoc.apiDocs = ["any-data-table"];
    this.appDoc.docs = [
      { id: "basic", label: "Basic", component: "data-table-basic" },
      { id: "sorting", label: "Sorting", component: "data-table-sorting" },
      { id: "multi-sort", label: "Multiple sort", component: "data-table-multi-sort" },
      { id: "filtering", label: "Filtering", component: "data-table-filtering" },
      { id: "filter-operators", label: "Filter operators", component: "data-table-filter-operators" },
      { id: "filter-menu", label: "Filter menu", component: "data-table-filter-menu" },
      { id: "range-filters", label: "Date and range filters", component: "data-table-range-filters" },
      { id: "selection", label: "Selection", component: "data-table-selection" },
      { id: "select-all", label: "Select all", component: "data-table-select-all" },
      { id: "cell-selection", label: "Cell selection", component: "data-table-cell-selection" },
      { id: "row-events", label: "Row events and context menu", component: "data-table-row-events" },
      { id: "row-expansion", label: "Row expansion", component: "data-table-expansion" },
      { id: "row-group", label: "Row groups", component: "data-table-row-group" },
      { id: "row-reorder", label: "Row reorder", component: "data-table-reorder" },
      { id: "dynamic-columns", label: "Dynamic columns", component: "data-table-columns" },
      { id: "column-resize", label: "Column resize", component: "data-table-resize" },
      { id: "column-reorder", label: "Column reorder", component: "data-table-column-reorder" },
      { id: "pinned-columns", label: "Pinned columns", component: "data-table-frozen" },
      { id: "column-groups", label: "Grouped headers", component: "data-table-column-groups" },
      { id: "cell-editing", label: "Cell editing", component: "data-table-cell-edit" },
      { id: "row-editing", label: "Row editing", component: "data-table-row-edit" },
      { id: "custom-editor", label: "Custom editor and locking", component: "data-table-edit-states" },
      { id: "footer", label: "Footer aggregates", component: "data-table-footer" },
      { id: "pagination", label: "Pagination", component: "data-table-pagination" },
      { id: "lazy", label: "Lazy loading", component: "data-table-lazy" },
      { id: "virtual-scroll", label: "Virtual scroll", component: "data-table-virtual" },
      { id: "lazy-virtual-scroll", label: "Lazy virtual scroll", component: "data-table-virtual-lazy" },
      { id: "export", label: "Export and print", component: "data-table-export" },
      { id: "state", label: "State persistence", component: "data-table-persist" },
      { id: "templates", label: "Templates", component: "data-table-templates" },
      { id: "scrollable", label: "Scrollable", component: "data-table-scrollable" },
      { id: "density", label: "Density and stripes", component: "data-table-density" },
      { id: "loading", label: "Loading and empty", component: "data-table-loading" },
      { id: "mobile", label: "Mobile", component: "data-table-mobile" },
    ];
  }

  async getHtml() {
    return fetch("app/views/DataTable/DataTable.html").then((data) => {
      return data.text();
    });
  }
}
