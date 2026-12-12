# any-paginator



<!-- Auto Generated Below -->


## Properties

| Property                    | Attribute                      | Description                                                             | Type                             | Default                                 |
| --------------------------- | ------------------------------ | ----------------------------------------------------------------------- | -------------------------------- | --------------------------------------- |
| `anyStyle`                  | `any-style`                    | Inline style of the component.                                          | `any`                            | `null`                                  |
| `currentPageReportTemplate` | `current-page-report-template` | Report template. Supports {first}, {last}, {totalRecords} and {page}.   | `string`                         | `"{first} to {last} of {totalRecords}"` |
| `disabled`                  | `disabled`                     | Disables all paginator controls.                                        | `boolean`                        | `false`                                 |
| `externalStyles`            | --                             | External styles adopted into this component's shadow root.              | `AnywhereStyle[]`                | `null`                                  |
| `maxPageLinks`              | `max-page-links`               | Maximum number of numbered page buttons to render.                      | `number`                         | `5`                                     |
| `page`                      | `page`                         | Current page, starting at 1.                                            | `number`                         | `1`                                     |
| `pt`                        | --                             | Pass Through options for the paginator sections.                        | `AnyPaginatorPassThroughOptions` | `null`                                  |
| `rows`                      | `rows`                         | Number of rows per page.                                                | `number`                         | `10`                                    |
| `rowsPerPageOptions`        | --                             | Available rows-per-page values.                                         | `number[]`                       | `[10, 20, 50]`                          |
| `showCurrentPageReport`     | `show-current-page-report`     | Shows the "1 to 10 of 100" report.                                      | `boolean`                        | `false`                                 |
| `showPageLinks`             | `show-page-links`              | Shows the numbered page buttons.                                        | `boolean`                        | `true`                                  |
| `showRowsPerPage`           | `show-rows-per-page`           | Shows the rows-per-page selector.                                       | `boolean`                        | `true`                                  |
| `styleClass`                | `style-class`                  | Style class of the component.                                           | `string`                         | `null`                                  |
| `totalRecords`              | `total-records`                | Total number of records.                                                | `number`                         | `0`                                     |
| `unstyled`                  | `unstyled`                     | Removes the default styles. Falls back to the global `unstyled` config. | `boolean`                        | `undefined`                             |


## Events

| Event        | Description                                           | Type                                    |
| ------------ | ----------------------------------------------------- | --------------------------------------- |
| `pageChange` | Emitted when the page or rows-per-page value changes. | `CustomEvent<PaginatorPageChangeEvent>` |


## Dependencies

### Used by

 - [any-data-table](../data-table)
 - [paginator-basic](../app-showcase/pages/paginator/paginator-basic)
 - [paginator-controlled](../app-showcase/pages/paginator/paginator-controlled)
 - [paginator-disabled](../app-showcase/pages/paginator/paginator-disabled)
 - [paginator-report](../app-showcase/pages/paginator/paginator-report)
 - [paginator-rows](../app-showcase/pages/paginator/paginator-rows)

### Graph
```mermaid
graph TD;
  any-data-table --> any-paginator
  paginator-basic --> any-paginator
  paginator-controlled --> any-paginator
  paginator-disabled --> any-paginator
  paginator-report --> any-paginator
  paginator-rows --> any-paginator
  style any-paginator fill:#f9f,stroke:#333,stroke-width:4px
```

----------------------------------------------

*Built with love by **AdaleksTech!***
