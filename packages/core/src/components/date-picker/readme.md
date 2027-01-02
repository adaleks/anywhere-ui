# any-date-picker



<!-- Auto Generated Below -->


## Overview

DatePicker selects a date, a range, a time, a month or a year from a calendar panel or an inline
calendar. In mobile mode (`deviceMode`) the calendar opens in a bottom sheet with touch-sized
cells, a horizontal swipe to change the month and Today, Clear and Done actions pinned below it.

## Properties

| Property              | Attribute               | Description                                                                                                                                                                                                                                                                                                                                                               | Type                                           | Default                                                           |
| --------------------- | ----------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------- | ----------------------------------------------------------------- |
| `anyStyle`            | `any-style`             | Inline style of the component.                                                                                                                                                                                                                                                                                                                                            | `any`                                          | `null`                                                            |
| `appendTo`            | `append-to`             | Where the calendar panel is shown: `self` next to the input, `body` in the browser's top layer, so a scroll container (a table cell, a dialog body) does not clip it.                                                                                                                                                                                                     | `"body" \| "self"`                             | `"self"`                                                          |
| `ariaLabel`           | `aria-label`            | Accessible label for the input.                                                                                                                                                                                                                                                                                                                                           | `string`                                       | `"Choose a date"`                                                 |
| `closeLabel`          | `close-label`           | Accessible label of the close button in the mobile sheet header.                                                                                                                                                                                                                                                                                                          | `string`                                       | `"Close"`                                                         |
| `dateTemplate`        | --                      | Renders the content of every day button. It receives the day and its state and returns text, a new DOM node, or `null` for the default day number.                                                                                                                                                                                                                        | `(meta: DatePickerDateMeta) => string \| Node` | `null`                                                            |
| `deviceMode`          | `device-mode`           | Desktop or mobile presentation: `mobile` opens the calendar in a bottom sheet with touch-sized cells and pinned Today/Clear/Done actions, `desktop` in the anchored panel and `auto` follows the viewport and touch input. Inherits the closest ancestor's `deviceMode`, then the global `deviceMode` config.                                                             | `"auto" \| "desktop" \| "mobile"`              | `undefined`                                                       |
| `disabled`            | `disabled`              | Disables the date picker.                                                                                                                                                                                                                                                                                                                                                 | `boolean`                                      | `false`                                                           |
| `disabledDates`       | --                      | Optional predicate for dates that cannot be selected.                                                                                                                                                                                                                                                                                                                     | `(date: Date) => boolean`                      | `null`                                                            |
| `doneLabel`           | `done-label`            | Label of the Done button pinned below the mobile sheet, which closes the calendar.                                                                                                                                                                                                                                                                                        | `string`                                       | `"Done"`                                                          |
| `externalStyles`      | --                      | External styles adopted into this component's shadow root.                                                                                                                                                                                                                                                                                                                | `AnywhereStyle[]`                              | `null`                                                            |
| `firstDayOfWeek`      | `first-day-of-week`     | First day of the week: 0 is Sunday, 1 is Monday.                                                                                                                                                                                                                                                                                                                          | `number`                                       | `0`                                                               |
| `floatLabel`          | `float-label`           | Floats the label: it lies in the empty field like a placeholder and moves out of the way on focus or when the field has a value. `over` (the same as `true`) puts it above the box, so leave about 1.25rem there, `on` on its top border and `in` inside a taller box.                                                                                                    | `"in" \| "on" \| "over" \| boolean`            | `false`                                                           |
| `floatLabelAnimation` | `float-label-animation` | How the floating label moves: `slide` in one movement, `fade` in at its new place, or `none`. With reduced motion `slide` fades too. `--anyFieldLabelDuration` and `--anyFieldLabelEasing` set the duration and the easing.                                                                                                                                               | `"fade" \| "none" \| "slide"`                  | `"slide"`                                                         |
| `header`              | `header`                | Title of the mobile bottom sheet, also its accessible name. Falls back to "Choose a date" ("Choose a date range", "Choose a time").                                                                                                                                                                                                                                       | `string`                                       | `undefined`                                                       |
| `helperText`          | `helper-text`           | Helper or error message shown below the input.                                                                                                                                                                                                                                                                                                                            | `string`                                       | `undefined`                                                       |
| `hourFormat`          | `hour-format`           | Hour format. When omitted, the locale decides between 12h with AM/PM and 24h.                                                                                                                                                                                                                                                                                             | `"12" \| "24"`                                 | `undefined`                                                       |
| `inline`              | `inline`                | Renders the calendar inline without an input or overlay.                                                                                                                                                                                                                                                                                                                  | `boolean`                                      | `false`                                                           |
| `inputId`             | `input-id`              | Input id used by an optional external label.                                                                                                                                                                                                                                                                                                                              | `string`                                       | `` `any-date-picker-${Math.random().toString(36).slice(2, 9)}` `` |
| `invalid`             | `invalid`               | Marks the field as invalid and styles the helper text as an error.                                                                                                                                                                                                                                                                                                        | `boolean`                                      | `false`                                                           |
| `label`               | `label`                 | Label of the field: it names the field for screen readers and stands above it, or in it with `floatLabel`.                                                                                                                                                                                                                                                                | `string`                                       | `null`                                                            |
| `locale`              | `locale`                | BCP 47 locale used for month, weekday and date labels.                                                                                                                                                                                                                                                                                                                    | `string`                                       | `undefined`                                                       |
| `maxDate`             | `max-date`              | Latest selectable date.                                                                                                                                                                                                                                                                                                                                                   | `Date \| string`                               | `null`                                                            |
| `minDate`             | `min-date`              | Earliest selectable date.                                                                                                                                                                                                                                                                                                                                                 | `Date \| string`                               | `null`                                                            |
| `name`                | `name`                  | The name of the control, which is submitted with the form data. The value is sent as `YYYY-MM-DD`, with `showTime` as `YYYY-MM-DDTHH:mm`, with `timeOnly` as `HH:mm`, in the `month` view as `YYYY-MM` and in the `year` view as `YYYY` (the formats of the native date inputs); a range sends its start and end joined with a comma. A disabled date picker is left out. | `string`                                       | `undefined`                                                       |
| `numberOfMonths`      | `number-of-months`      | Number of months shown side by side (1–12).                                                                                                                                                                                                                                                                                                                               | `number`                                       | `1`                                                               |
| `placeholder`         | `placeholder`           | Input placeholder.                                                                                                                                                                                                                                                                                                                                                        | `string`                                       | `"Select a date"`                                                 |
| `presets`             | --                      | Quick presets shown above the calendar. In range mode a preset can provide an end date. `start` and `end` may be functions, so relative ranges are computed when the preset is clicked.                                                                                                                                                                                   | `DatePickerPreset[]`                           | `[]`                                                              |
| `pt`                  | --                      | Pass Through options for the date picker sections.                                                                                                                                                                                                                                                                                                                        | `AnyDatePickerPassThroughOptions`              | `null`                                                            |
| `readonly`            | `readonly`              | Makes the input read-only and prevents opening.                                                                                                                                                                                                                                                                                                                           | `boolean`                                      | `false`                                                           |
| `required`            | `required`              | When present, the date picker is required.                                                                                                                                                                                                                                                                                                                                | `boolean`                                      | `false`                                                           |
| `selectionMode`       | `selection-mode`        | Single date or date range selection.                                                                                                                                                                                                                                                                                                                                      | `"range" \| "single"`                          | `"single"`                                                        |
| `showButtonBar`       | `show-button-bar`       | Shows the Today and Clear footer actions.                                                                                                                                                                                                                                                                                                                                 | `boolean`                                      | `true`                                                            |
| `showTime`            | `show-time`             | Shows a time picker below the calendar.                                                                                                                                                                                                                                                                                                                                   | `boolean`                                      | `false`                                                           |
| `showWeek`            | `show-week`             | Shows the ISO 8601 week number in front of every calendar row.                                                                                                                                                                                                                                                                                                            | `boolean`                                      | `false`                                                           |
| `styleClass`          | `style-class`           | Style class of the component.                                                                                                                                                                                                                                                                                                                                             | `string`                                       | `null`                                                            |
| `timeOnly`            | `time-only`             | Renders only the time picker. The value is still a Date.                                                                                                                                                                                                                                                                                                                  | `boolean`                                      | `false`                                                           |
| `unstyled`            | `unstyled`              | Removes the default styles. Falls back to the global `unstyled` config.                                                                                                                                                                                                                                                                                                   | `boolean`                                      | `undefined`                                                       |
| `value`               | `value`                 | Selected date, or an array of two dates in range mode.                                                                                                                                                                                                                                                                                                                    | `Date \| Date[] \| string`                     | `null`                                                            |
| `view`                | `view`                  | Initial calendar granularity: date, month or year.                                                                                                                                                                                                                                                                                                                        | `"date" \| "month" \| "year"`                  | `"date"`                                                          |
| `visible`             | `visible`               | Controls calendar visibility.                                                                                                                                                                                                                                                                                                                                             | `boolean`                                      | `false`                                                           |
| `weekHeader`          | `week-header`           | Header of the week number column.                                                                                                                                                                                                                                                                                                                                         | `string`                                       | `"Wk"`                                                            |


## Events

| Event           | Description                                      | Type                          |
| --------------- | ------------------------------------------------ | ----------------------------- |
| `valueChange`   | Emitted when the selected date or range changes. | `CustomEvent<Date \| Date[]>` |
| `visibleChange` | Emitted when the calendar opens or closes.       | `CustomEvent<boolean>`        |


## Methods

### `clear() => Promise<void>`

Clears the selected value.

#### Returns

Type: `Promise<void>`



### `close() => Promise<void>`

Closes the calendar.

#### Returns

Type: `Promise<void>`



### `open() => Promise<void>`

Opens the calendar.

#### Returns

Type: `Promise<void>`



### `toggle() => Promise<void>`

Toggles the calendar.

#### Returns

Type: `Promise<void>`




## Slots

| Slot           | Description                                                                                     |
| -------------- | ----------------------------------------------------------------------------------------------- |
| `"fieldEnd"`   | An icon or a button inside the box, after the text.                                             |
| `"fieldStart"` | An icon or a button inside the box, before the text.                                            |
| `"footer"`     | Custom content rendered at the bottom of the calendar panel, below the Today and Clear actions. |


## Shadow Parts

| Part              | Description                                         |
| ----------------- | --------------------------------------------------- |
| `"clearButton"`   | Clear action.                                       |
| `"day"`           | Day button.                                         |
| `"fieldEnd"`      | The holder of the `fieldEnd` slot inside the box.   |
| `"fieldStart"`    | The holder of the `fieldStart` slot inside the box. |
| `"footer"`        | Footer actions container.                           |
| `"footerContent"` | Custom footer slot container.                       |
| `"group"`         | One month: header and day grid.                     |
| `"groups"`        | Container of the month calendars.                   |
| `"header"`        | Calendar header.                                    |
| `"helper"`        | Helper or error message.                            |
| `"inline"`        | Inline calendar wrapper.                            |
| `"input"`         | Text input.                                         |
| `"label"`         | The label of the field (`label`).                   |
| `"monthButton"`   | Month picker option.                                |
| `"navButton"`     | Previous/next navigation buttons.                   |
| `"panel"`         | Calendar panel.                                     |
| `"presetButton"`  | Quick preset button.                                |
| `"presets"`       | Quick preset container.                             |
| `"root"`          | Date picker host.                                   |
| `"table"`         | Calendar grid.                                      |
| `"time"`          | Time controls container.                            |
| `"timeSelect"`    | Hour or minute select.                              |
| `"title"`         | Month and year title.                               |
| `"todayButton"`   | Today action.                                       |
| `"weekHeader"`    | Week number column header.                          |
| `"weekNumber"`    | Week number cell.                                   |
| `"weekday"`       | Weekday label.                                      |
| `"yearButton"`    | Year picker option.                                 |


## Dependencies

### Used by

 - [any-data-table](../data-table)

### Depends on

- [any-dropdown](../dropdown)
- [any-button](../button)
- [any-overlay](../overlay)

### Graph
```mermaid
graph TD;
  any-date-picker --> any-dropdown
  any-date-picker --> any-button
  any-date-picker --> any-overlay
  any-dropdown --> any-overlay
  any-dropdown --> any-listbox
  any-listbox --> any-checkbox
  any-listbox --> any-ripple-effect
  any-listbox --> any-input-text
  any-listbox --> any-virtual-scroller
  any-button --> any-badge
  any-button --> any-ripple-effect
  any-data-table --> any-date-picker
  style any-date-picker fill:#f9f,stroke:#333,stroke-width:4px
```

----------------------------------------------

*Built with love by **AdaleksTech!***
