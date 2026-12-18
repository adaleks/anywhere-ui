/* tslint:disable */
/* auto-generated angular directive proxies */
import { ChangeDetectionStrategy, ChangeDetectorRef, Component, ElementRef, EventEmitter, Output, NgZone } from '@angular/core';

import { ProxyCmp } from './angular-component-lib/utils';

import { Components } from '@anywhere-ui/core';


@ProxyCmp({
  inputs: ['textId', 'textTitle']
})
@Component({
  selector: 'accordion-basic',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: '<ng-content></ng-content>',
  // eslint-disable-next-line @angular-eslint/no-inputs-metadata-property
  inputs: ['textId', 'textTitle'],
  standalone: false
})
export class AccordionBasic {
  protected el: HTMLAccordionBasicElement;
  constructor(c: ChangeDetectorRef, r: ElementRef, protected z: NgZone) {
    c.detach();
    this.el = r.nativeElement;
  }
}


export declare interface AccordionBasic extends Components.AccordionBasic {}


@ProxyCmp({
  inputs: ['textId', 'textTitle']
})
@Component({
  selector: 'accordion-collapsible',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: '<ng-content></ng-content>',
  // eslint-disable-next-line @angular-eslint/no-inputs-metadata-property
  inputs: ['textId', 'textTitle'],
  standalone: false
})
export class AccordionCollapsible {
  protected el: HTMLAccordionCollapsibleElement;
  constructor(c: ChangeDetectorRef, r: ElementRef, protected z: NgZone) {
    c.detach();
    this.el = r.nativeElement;
  }
}


export declare interface AccordionCollapsible extends Components.AccordionCollapsible {}


@ProxyCmp({
  inputs: ['textId', 'textTitle']
})
@Component({
  selector: 'accordion-disabled',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: '<ng-content></ng-content>',
  // eslint-disable-next-line @angular-eslint/no-inputs-metadata-property
  inputs: ['textId', 'textTitle'],
  standalone: false
})
export class AccordionDisabled {
  protected el: HTMLAccordionDisabledElement;
  constructor(c: ChangeDetectorRef, r: ElementRef, protected z: NgZone) {
    c.detach();
    this.el = r.nativeElement;
  }
}


export declare interface AccordionDisabled extends Components.AccordionDisabled {}


@ProxyCmp({
  inputs: ['textId', 'textTitle']
})
@Component({
  selector: 'accordion-multiple',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: '<ng-content></ng-content>',
  // eslint-disable-next-line @angular-eslint/no-inputs-metadata-property
  inputs: ['textId', 'textTitle'],
  standalone: false
})
export class AccordionMultiple {
  protected el: HTMLAccordionMultipleElement;
  constructor(c: ChangeDetectorRef, r: ElementRef, protected z: NgZone) {
    c.detach();
    this.el = r.nativeElement;
  }
}


export declare interface AccordionMultiple extends Components.AccordionMultiple {}


@ProxyCmp({
  inputs: ['activeIndex', 'anyStyle', 'collapsible', 'disabled', 'externalStyles', 'multiple', 'pt', 'styleClass', 'unstyled']
})
@Component({
  selector: 'any-accordion',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: '<ng-content></ng-content>',
  // eslint-disable-next-line @angular-eslint/no-inputs-metadata-property
  inputs: ['activeIndex', 'anyStyle', 'collapsible', 'disabled', 'externalStyles', 'multiple', 'pt', 'styleClass', 'unstyled'],
  standalone: false
})
export class AnyAccordion {
  protected el: HTMLAnyAccordionElement;
  constructor(c: ChangeDetectorRef, r: ElementRef, protected z: NgZone) {
    c.detach();
    this.el = r.nativeElement;
  }
}


export declare interface AnyAccordion extends Components.AnyAccordion {}


@ProxyCmp({
  inputs: ['anyStyle', 'disabled', 'externalStyles', 'header', 'pt', 'selected', 'styleClass', 'unstyled']
})
@Component({
  selector: 'any-accordion-panel',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: '<ng-content></ng-content>',
  // eslint-disable-next-line @angular-eslint/no-inputs-metadata-property
  inputs: ['anyStyle', 'disabled', 'externalStyles', 'header', 'pt', 'selected', 'styleClass', 'unstyled'],
  outputs: ['aOnToggle'],
  standalone: false
})
export class AnyAccordionPanel {
  protected el: HTMLAnyAccordionPanelElement;
  @Output() aOnToggle = new EventEmitter<AnyAccordionPanelCustomEvent<{ panel: HTMLElement }>>();
  constructor(c: ChangeDetectorRef, r: ElementRef, protected z: NgZone) {
    c.detach();
    this.el = r.nativeElement;
  }
}


import type { AnyAccordionPanelCustomEvent } from '@anywhere-ui/core';

export declare interface AnyAccordionPanel extends Components.AnyAccordionPanel {

  aOnToggle: EventEmitter<AnyAccordionPanelCustomEvent<{ panel: HTMLElement }>>;
}


@ProxyCmp({
  inputs: ['allowCustom', 'anyStyle', 'delay', 'disabled', 'emptyMessage', 'externalStyles', 'filter', 'filterMatchMode', 'helperText', 'hideAnimation', 'inputId', 'invalid', 'loading', 'minLength', 'name', 'optionLabel', 'optionValue', 'options', 'panelScrollHeight', 'placeholder', 'pt', 'readonly', 'required', 'showAnimation', 'showClear', 'styleClass', 'unstyled', 'value']
})
@Component({
  selector: 'any-autocomplete',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: '<ng-content></ng-content>',
  // eslint-disable-next-line @angular-eslint/no-inputs-metadata-property
  inputs: ['allowCustom', 'anyStyle', 'delay', 'disabled', 'emptyMessage', 'externalStyles', 'filter', 'filterMatchMode', 'helperText', 'hideAnimation', 'inputId', 'invalid', 'loading', 'minLength', 'name', 'optionLabel', 'optionValue', 'options', 'panelScrollHeight', 'placeholder', 'pt', 'readonly', 'required', 'showAnimation', 'showClear', 'styleClass', 'unstyled', 'value'],
  outputs: ['valueChange', 'aOnQuery', 'aOnFocus', 'aOnBlur', 'aOnClear'],
  standalone: false
})
export class AnyAutocomplete {
  protected el: HTMLAnyAutocompleteElement;
  @Output() valueChange = new EventEmitter<AnyAutocompleteCustomEvent<any>>();
  @Output() aOnQuery = new EventEmitter<AnyAutocompleteCustomEvent<{ query: string }>>();
  @Output() aOnFocus = new EventEmitter<AnyAutocompleteCustomEvent<FocusEvent>>();
  @Output() aOnBlur = new EventEmitter<AnyAutocompleteCustomEvent<FocusEvent>>();
  @Output() aOnClear = new EventEmitter<AnyAutocompleteCustomEvent<void>>();
  constructor(c: ChangeDetectorRef, r: ElementRef, protected z: NgZone) {
    c.detach();
    this.el = r.nativeElement;
  }
}


import type { AnyAutocompleteCustomEvent } from '@anywhere-ui/core';

export declare interface AnyAutocomplete extends Components.AnyAutocomplete {
  /**
   * Emitted when the selected value changes.
   */
  valueChange: EventEmitter<AnyAutocompleteCustomEvent<any>>;
  /**
   * Emitted with the current typed query for async suggestions.
   */
  aOnQuery: EventEmitter<AnyAutocompleteCustomEvent<{ query: string }>>;
  /**
   * Emitted when the input receives focus.
   */
  aOnFocus: EventEmitter<AnyAutocompleteCustomEvent<FocusEvent>>;
  /**
   * Emitted when the input loses focus.
   */
  aOnBlur: EventEmitter<AnyAutocompleteCustomEvent<FocusEvent>>;
  /**
   * Emitted when the clear button is used.
   */
  aOnClear: EventEmitter<AnyAutocompleteCustomEvent<void>>;
}


@ProxyCmp({
  inputs: ['anyStyle', 'externalStyles', 'pt', 'severity', 'size', 'styleClass', 'unstyled', 'value']
})
@Component({
  selector: 'any-badge',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: '<ng-content></ng-content>',
  // eslint-disable-next-line @angular-eslint/no-inputs-metadata-property
  inputs: ['anyStyle', 'externalStyles', 'pt', 'severity', 'size', 'styleClass', 'unstyled', 'value'],
  standalone: false
})
export class AnyBadge {
  protected el: HTMLAnyBadgeElement;
  constructor(c: ChangeDetectorRef, r: ElementRef, protected z: NgZone) {
    c.detach();
    this.el = r.nativeElement;
  }
}


export declare interface AnyBadge extends Components.AnyBadge {}


@ProxyCmp({
  inputs: ['styleClass']
})
@Component({
  selector: 'any-badge-overlay',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: '<ng-content></ng-content>',
  // eslint-disable-next-line @angular-eslint/no-inputs-metadata-property
  inputs: ['styleClass'],
  standalone: false
})
export class AnyBadgeOverlay {
  protected el: HTMLAnyBadgeOverlayElement;
  constructor(c: ChangeDetectorRef, r: ElementRef, protected z: NgZone) {
    c.detach();
    this.el = r.nativeElement;
  }
}


export declare interface AnyBadgeOverlay extends Components.AnyBadgeOverlay {}


@ProxyCmp({
  inputs: ['anyStyle', 'ariaLabel', 'externalStyles', 'items', 'pt', 'separator', 'styleClass', 'unstyled']
})
@Component({
  selector: 'any-breadcrumb',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: '<ng-content></ng-content>',
  // eslint-disable-next-line @angular-eslint/no-inputs-metadata-property
  inputs: ['anyStyle', 'ariaLabel', 'externalStyles', 'items', 'pt', 'separator', 'styleClass', 'unstyled'],
  outputs: ['aOnItemSelect'],
  standalone: false
})
export class AnyBreadcrumb {
  protected el: HTMLAnyBreadcrumbElement;
  @Output() aOnItemSelect = new EventEmitter<AnyBreadcrumbCustomEvent<IAnyBreadcrumbMenuItemCommandEvent>>();
  constructor(c: ChangeDetectorRef, r: ElementRef, protected z: NgZone) {
    c.detach();
    this.el = r.nativeElement;
  }
}


import type { AnyBreadcrumbCustomEvent } from '@anywhere-ui/core';
import type { MenuItemCommandEvent as IAnyBreadcrumbMenuItemCommandEvent } from '@anywhere-ui/core';

export declare interface AnyBreadcrumb extends Components.AnyBreadcrumb {
  /**
   * Emitted when an item is selected.
   */
  aOnItemSelect: EventEmitter<AnyBreadcrumbCustomEvent<IAnyBreadcrumbMenuItemCommandEvent>>;
}


@ProxyCmp({
  inputs: ['anyStyle', 'badge', 'badgeClass', 'deviceMode', 'disabled', 'externalStyles', 'icon', 'iconHeight', 'iconPos', 'iconWidth', 'label', 'loading', 'loadingIcon', 'loadingIconStyleClass', 'pt', 'ripple', 'styleClass', 'type', 'unstyled'],
  methods: ['getButtonRef', 'resetRipple']
})
@Component({
  selector: 'any-button',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: '<ng-content></ng-content>',
  // eslint-disable-next-line @angular-eslint/no-inputs-metadata-property
  inputs: ['anyStyle', 'badge', 'badgeClass', 'deviceMode', 'disabled', 'externalStyles', 'icon', 'iconHeight', 'iconPos', 'iconWidth', 'label', 'loading', 'loadingIcon', 'loadingIconStyleClass', 'pt', 'ripple', 'styleClass', 'type', 'unstyled'],
  outputs: ['aOnClick', 'aOnFocus', 'aOnBlur'],
  standalone: false
})
export class AnyButton {
  protected el: HTMLAnyButtonElement;
  @Output() aOnClick = new EventEmitter<AnyButtonCustomEvent<any>>();
  @Output() aOnFocus = new EventEmitter<AnyButtonCustomEvent<any>>();
  @Output() aOnBlur = new EventEmitter<AnyButtonCustomEvent<any>>();
  constructor(c: ChangeDetectorRef, r: ElementRef, protected z: NgZone) {
    c.detach();
    this.el = r.nativeElement;
  }
}


import type { AnyButtonCustomEvent } from '@anywhere-ui/core';

export declare interface AnyButton extends Components.AnyButton {
  /**
   * Callback to execute when button is clicked.
   */
  aOnClick: EventEmitter<AnyButtonCustomEvent<any>>;
  /**
   * Callback to execute when button is focused.
   */
  aOnFocus: EventEmitter<AnyButtonCustomEvent<any>>;
  /**
   * Callback to execute when button loses focus.
   */
  aOnBlur: EventEmitter<AnyButtonCustomEvent<any>>;
}


@ProxyCmp({
  inputs: ['anyStyle', 'anyTabIndex', 'binary', 'checkboxIcon', 'checked', 'disabled', 'externalStyles', 'helperText', 'indeterminate', 'inputId', 'invalid', 'label', 'labelStyleClass', 'name', 'pt', 'readonly', 'required', 'styleClass', 'unstyled', 'value'],
  methods: ['inputFocus']
})
@Component({
  selector: 'any-checkbox',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: '<ng-content></ng-content>',
  // eslint-disable-next-line @angular-eslint/no-inputs-metadata-property
  inputs: ['anyStyle', 'anyTabIndex', 'binary', 'checkboxIcon', 'checked', 'disabled', 'externalStyles', 'helperText', 'indeterminate', 'inputId', 'invalid', 'label', 'labelStyleClass', 'name', 'pt', 'readonly', 'required', 'styleClass', 'unstyled', 'value'],
  outputs: ['valueChange', 'aOnFocus', 'aOnBlur'],
  standalone: false
})
export class AnyCheckbox {
  protected el: HTMLAnyCheckboxElement;
  @Output() valueChange = new EventEmitter<AnyCheckboxCustomEvent<any>>();
  @Output() aOnFocus = new EventEmitter<AnyCheckboxCustomEvent<any>>();
  @Output() aOnBlur = new EventEmitter<AnyCheckboxCustomEvent<any>>();
  constructor(c: ChangeDetectorRef, r: ElementRef, protected z: NgZone) {
    c.detach();
    this.el = r.nativeElement;
  }
}


import type { AnyCheckboxCustomEvent } from '@anywhere-ui/core';

export declare interface AnyCheckbox extends Components.AnyCheckbox {
  /**
   * Callback to invoke when value of dropdown changes.
   */
  valueChange: EventEmitter<AnyCheckboxCustomEvent<any>>;
  /**
   * Emitted when the toggle has focus.
   */
  aOnFocus: EventEmitter<AnyCheckboxCustomEvent<any>>;
  /**
   * Emitted when the toggle loses focus.
   */
  aOnBlur: EventEmitter<AnyCheckboxCustomEvent<any>>;
}


@ProxyCmp({
  inputs: ['anyStyle', 'anyTabIndex', 'disabled', 'externalStyles', 'icon', 'image', 'imageAlt', 'label', 'pt', 'removable', 'removeAriaLabel', 'removeIcon', 'styleClass', 'unstyled']
})
@Component({
  selector: 'any-chip',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: '<ng-content></ng-content>',
  // eslint-disable-next-line @angular-eslint/no-inputs-metadata-property
  inputs: ['anyStyle', 'anyTabIndex', 'disabled', 'externalStyles', 'icon', 'image', 'imageAlt', 'label', 'pt', 'removable', 'removeAriaLabel', 'removeIcon', 'styleClass', 'unstyled'],
  outputs: ['aOnRemove'],
  standalone: false
})
export class AnyChip {
  protected el: HTMLAnyChipElement;
  @Output() aOnRemove = new EventEmitter<AnyChipCustomEvent<IAnyChipChipRemoveEvent>>();
  constructor(c: ChangeDetectorRef, r: ElementRef, protected z: NgZone) {
    c.detach();
    this.el = r.nativeElement;
  }
}


import type { AnyChipCustomEvent } from '@anywhere-ui/core';
import type { ChipRemoveEvent as IAnyChipChipRemoveEvent } from '@anywhere-ui/core';

export declare interface AnyChip extends Components.AnyChip {
  /**
   * Emitted when the remove button is clicked or activated with Enter,
Space, Backspace or Delete. The chip hides itself unless the event is
cancelled with `preventDefault()`, for example when a list re-renders it.
   */
  aOnRemove: EventEmitter<AnyChipCustomEvent<IAnyChipChipRemoveEvent>>;
}


@ProxyCmp({
  inputs: ['acceptLabel', 'deviceMode', 'externalStyles', 'header', 'message', 'pt', 'rejectLabel', 'severity', 'unstyled', 'visible']
})
@Component({
  selector: 'any-confirm-dialog',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: '<ng-content></ng-content>',
  // eslint-disable-next-line @angular-eslint/no-inputs-metadata-property
  inputs: ['acceptLabel', 'deviceMode', 'externalStyles', 'header', 'message', 'pt', 'rejectLabel', 'severity', 'unstyled', 'visible'],
  outputs: ['accept', 'reject', 'visibleChange'],
  standalone: false
})
export class AnyConfirmDialog {
  protected el: HTMLAnyConfirmDialogElement;
  @Output() accept = new EventEmitter<AnyConfirmDialogCustomEvent<void>>();
  @Output() reject = new EventEmitter<AnyConfirmDialogCustomEvent<void>>();
  @Output() visibleChange = new EventEmitter<AnyConfirmDialogCustomEvent<boolean>>();
  constructor(c: ChangeDetectorRef, r: ElementRef, protected z: NgZone) {
    c.detach();
    this.el = r.nativeElement;
  }
}


import type { AnyConfirmDialogCustomEvent } from '@anywhere-ui/core';

export declare interface AnyConfirmDialog extends Components.AnyConfirmDialog {

  accept: EventEmitter<AnyConfirmDialogCustomEvent<void>>;

  reject: EventEmitter<AnyConfirmDialogCustomEvent<void>>;

  visibleChange: EventEmitter<AnyConfirmDialogCustomEvent<boolean>>;
}


@ProxyCmp({
  inputs: ['anyStyle', 'disabled', 'externalStyles', 'items', 'pt', 'styleClass', 'target', 'unstyled'],
  methods: ['openAt', 'close']
})
@Component({
  selector: 'any-contextmenu',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: '<ng-content></ng-content>',
  // eslint-disable-next-line @angular-eslint/no-inputs-metadata-property
  inputs: ['anyStyle', 'disabled', 'externalStyles', 'items', 'pt', 'styleClass', 'target', 'unstyled'],
  outputs: ['aOnItemSelect', 'aOnShow', 'aOnHide'],
  standalone: false
})
export class AnyContextmenu {
  protected el: HTMLAnyContextmenuElement;
  @Output() aOnItemSelect = new EventEmitter<AnyContextmenuCustomEvent<IAnyContextmenuMenuItemCommandEvent>>();
  @Output() aOnShow = new EventEmitter<AnyContextmenuCustomEvent<void>>();
  @Output() aOnHide = new EventEmitter<AnyContextmenuCustomEvent<void>>();
  constructor(c: ChangeDetectorRef, r: ElementRef, protected z: NgZone) {
    c.detach();
    this.el = r.nativeElement;
  }
}


import type { AnyContextmenuCustomEvent } from '@anywhere-ui/core';
import type { MenuItemCommandEvent as IAnyContextmenuMenuItemCommandEvent } from '@anywhere-ui/core';

export declare interface AnyContextmenu extends Components.AnyContextmenu {
  /**
   * Emitted when an item is selected.
   */
  aOnItemSelect: EventEmitter<AnyContextmenuCustomEvent<IAnyContextmenuMenuItemCommandEvent>>;
  /**
   * Emitted after the context menu becomes visible.
   */
  aOnShow: EventEmitter<AnyContextmenuCustomEvent<void>>;
  /**
   * Emitted after the context menu becomes hidden.
   */
  aOnHide: EventEmitter<AnyContextmenuCustomEvent<void>>;
}


@ProxyCmp({
  inputs: ['aggregateScope', 'anyStyle', 'columnOrder', 'columnResizeMode', 'columnWidths', 'columns', 'contextMenuSelection', 'csvSeparator', 'dataKey', 'density', 'disabled', 'editMode', 'emptyFilterMessage', 'emptyMessage', 'expandableRowGroups', 'expandedRowGroups', 'expandedRows', 'exportFilename', 'externalStyles', 'filterDelay', 'filterDisplay', 'filters', 'globalFilter', 'groupFooter', 'groupHeader', 'groupRowsBy', 'hiddenColumns', 'lazy', 'loading', 'loadingRows', 'multiSortMeta', 'page', 'paginator', 'pt', 'readonly', 'reorderableColumns', 'resizableColumns', 'rowClass', 'rowExpansion', 'rowStyle', 'rows', 'scrollViewportHeight', 'scrollable', 'selectAllScope', 'selection', 'selectionMode', 'showColumnChooser', 'showCurrentPageReport', 'showFilterChips', 'showSelectAll', 'sortField', 'sortMode', 'sortOrder', 'stateKey', 'stateStorage', 'stripedRows', 'styleClass', 'totalRecords', 'unstyled', 'value', 'virtualRowHeight', 'virtualScroll'],
  methods: ['getState', 'clearState', 'reload', 'setColumnVisible', 'setFilter', 'clearFilters', 'exportCSV', 'print', 'startEdit', 'saveEdit', 'cancelEdit', 'selectAll', 'clearSelection']
})
@Component({
  selector: 'any-data-table',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: '<ng-content></ng-content>',
  // eslint-disable-next-line @angular-eslint/no-inputs-metadata-property
  inputs: ['aggregateScope', 'anyStyle', 'columnOrder', 'columnResizeMode', 'columnWidths', 'columns', 'contextMenuSelection', 'csvSeparator', 'dataKey', 'density', 'disabled', 'editMode', 'emptyFilterMessage', 'emptyMessage', 'expandableRowGroups', 'expandedRowGroups', 'expandedRows', 'exportFilename', 'externalStyles', 'filterDelay', 'filterDisplay', 'filters', 'globalFilter', 'groupFooter', 'groupHeader', 'groupRowsBy', 'hiddenColumns', 'lazy', 'loading', 'loadingRows', 'multiSortMeta', 'page', 'paginator', 'pt', 'readonly', 'reorderableColumns', 'resizableColumns', 'rowClass', 'rowExpansion', 'rowStyle', 'rows', 'scrollViewportHeight', 'scrollable', 'selectAllScope', 'selection', 'selectionMode', 'showColumnChooser', 'showCurrentPageReport', 'showFilterChips', 'showSelectAll', 'sortField', 'sortMode', 'sortOrder', 'stateKey', 'stateStorage', 'stripedRows', 'styleClass', 'totalRecords', 'unstyled', 'value', 'virtualRowHeight', 'virtualScroll'],
  outputs: ['sortChange', 'rowSelectionChange', 'aOnSelectionClear', 'pageChange', 'filterChange', 'columnVisibilityChange', 'lazyLoad', 'stateRestore', 'rowClick', 'rowDblClick', 'rowContextMenu', 'cellSelectionChange', 'rowToggle', 'rowGroupToggle', 'rowReorder', 'columnResize', 'columnReorder', 'editInit', 'editComplete', 'editCancel', 'virtualRangeChange'],
  standalone: false
})
export class AnyDataTable {
  protected el: HTMLAnyDataTableElement;
  @Output() sortChange = new EventEmitter<AnyDataTableCustomEvent<IAnyDataTableDataTableSortEvent>>();
  @Output() rowSelectionChange = new EventEmitter<AnyDataTableCustomEvent<IAnyDataTableDataTableSelectionEvent>>();
  @Output() aOnSelectionClear = new EventEmitter<AnyDataTableCustomEvent<IAnyDataTableDataTableSelectionClearEvent>>();
  @Output() pageChange = new EventEmitter<AnyDataTableCustomEvent<{ page: number; rows: number; first: number; pageCount: number; }>>();
  @Output() filterChange = new EventEmitter<AnyDataTableCustomEvent<IAnyDataTableDataTableFilterEvent>>();
  @Output() columnVisibilityChange = new EventEmitter<AnyDataTableCustomEvent<IAnyDataTableDataTableColumnVisibilityEvent>>();
  @Output() lazyLoad = new EventEmitter<AnyDataTableCustomEvent<IAnyDataTableDataTableLazyLoadEvent>>();
  @Output() stateRestore = new EventEmitter<AnyDataTableCustomEvent<IAnyDataTableDataTableState>>();
  @Output() rowClick = new EventEmitter<AnyDataTableCustomEvent<IAnyDataTableDataTableRowEvent>>();
  @Output() rowDblClick = new EventEmitter<AnyDataTableCustomEvent<IAnyDataTableDataTableRowEvent>>();
  @Output() rowContextMenu = new EventEmitter<AnyDataTableCustomEvent<IAnyDataTableDataTableRowContextMenuEvent>>();
  @Output() cellSelectionChange = new EventEmitter<AnyDataTableCustomEvent<IAnyDataTableDataTableCellSelectionEvent>>();
  @Output() rowToggle = new EventEmitter<AnyDataTableCustomEvent<IAnyDataTableDataTableRowToggleEvent>>();
  @Output() rowGroupToggle = new EventEmitter<AnyDataTableCustomEvent<IAnyDataTableDataTableRowGroupToggleEvent>>();
  @Output() rowReorder = new EventEmitter<AnyDataTableCustomEvent<IAnyDataTableDataTableRowReorderEvent>>();
  @Output() columnResize = new EventEmitter<AnyDataTableCustomEvent<IAnyDataTableDataTableColumnResizeEvent>>();
  @Output() columnReorder = new EventEmitter<AnyDataTableCustomEvent<IAnyDataTableDataTableColumnReorderEvent>>();
  @Output() editInit = new EventEmitter<AnyDataTableCustomEvent<IAnyDataTableDataTableEditEvent>>();
  @Output() editComplete = new EventEmitter<AnyDataTableCustomEvent<IAnyDataTableDataTableEditCompleteEvent>>();
  @Output() editCancel = new EventEmitter<AnyDataTableCustomEvent<IAnyDataTableDataTableEditEvent>>();
  @Output() virtualRangeChange = new EventEmitter<AnyDataTableCustomEvent<IAnyDataTableDataTableVirtualRangeEvent>>();
  constructor(c: ChangeDetectorRef, r: ElementRef, protected z: NgZone) {
    c.detach();
    this.el = r.nativeElement;
  }
}


import type { AnyDataTableCustomEvent } from '@anywhere-ui/core';
import type { DataTableSortEvent as IAnyDataTableDataTableSortEvent } from '@anywhere-ui/core';
import type { DataTableSelectionEvent as IAnyDataTableDataTableSelectionEvent } from '@anywhere-ui/core';
import type { DataTableSelectionClearEvent as IAnyDataTableDataTableSelectionClearEvent } from '@anywhere-ui/core';
import type { DataTableFilterEvent as IAnyDataTableDataTableFilterEvent } from '@anywhere-ui/core';
import type { DataTableColumnVisibilityEvent as IAnyDataTableDataTableColumnVisibilityEvent } from '@anywhere-ui/core';
import type { DataTableLazyLoadEvent as IAnyDataTableDataTableLazyLoadEvent } from '@anywhere-ui/core';
import type { DataTableState as IAnyDataTableDataTableState } from '@anywhere-ui/core';
import type { DataTableRowEvent as IAnyDataTableDataTableRowEvent } from '@anywhere-ui/core';
import type { DataTableRowContextMenuEvent as IAnyDataTableDataTableRowContextMenuEvent } from '@anywhere-ui/core';
import type { DataTableCellSelectionEvent as IAnyDataTableDataTableCellSelectionEvent } from '@anywhere-ui/core';
import type { DataTableRowToggleEvent as IAnyDataTableDataTableRowToggleEvent } from '@anywhere-ui/core';
import type { DataTableRowGroupToggleEvent as IAnyDataTableDataTableRowGroupToggleEvent } from '@anywhere-ui/core';
import type { DataTableRowReorderEvent as IAnyDataTableDataTableRowReorderEvent } from '@anywhere-ui/core';
import type { DataTableColumnResizeEvent as IAnyDataTableDataTableColumnResizeEvent } from '@anywhere-ui/core';
import type { DataTableColumnReorderEvent as IAnyDataTableDataTableColumnReorderEvent } from '@anywhere-ui/core';
import type { DataTableEditEvent as IAnyDataTableDataTableEditEvent } from '@anywhere-ui/core';
import type { DataTableEditCompleteEvent as IAnyDataTableDataTableEditCompleteEvent } from '@anywhere-ui/core';
import type { DataTableVirtualRangeEvent as IAnyDataTableDataTableVirtualRangeEvent } from '@anywhere-ui/core';

export declare interface AnyDataTable extends Components.AnyDataTable {
  /**
   * Emitted when sorting changes.
   */
  sortChange: EventEmitter<AnyDataTableCustomEvent<IAnyDataTableDataTableSortEvent>>;
  /**
   * Emitted when row selection changes: a row toggle, the select-all checkbox,
`selectAll()` or `clearSelection()`. `type` tells them apart.
   */
  rowSelectionChange: EventEmitter<AnyDataTableCustomEvent<IAnyDataTableDataTableSelectionEvent>>;
  /**
   * Emitted when the selection is cleared through `clearSelection()`.
   */
  aOnSelectionClear: EventEmitter<AnyDataTableCustomEvent<IAnyDataTableDataTableSelectionClearEvent>>;
  /**
   * Emitted when the page changes.
   */
  pageChange: EventEmitter<AnyDataTableCustomEvent<{ page: number; rows: number; first: number; pageCount: number; }>>;
  /**
   * Emitted when a column filter changes from the filter row, a filter menu,
`setFilter()` or `clearFilters()`.
   */
  filterChange: EventEmitter<AnyDataTableCustomEvent<IAnyDataTableDataTableFilterEvent>>;
  /**
   * Emitted when the column chooser or `setColumnVisible()` shows or hides a column.
   */
  columnVisibilityChange: EventEmitter<AnyDataTableCustomEvent<IAnyDataTableDataTableColumnVisibilityEvent>>;
  /**
   * `lazy` mode: emitted after load and whenever the page, rows, sorting or
filters change. Load the requested page into `value` and set `totalRecords`.
   */
  lazyLoad: EventEmitter<AnyDataTableCustomEvent<IAnyDataTableDataTableLazyLoadEvent>>;
  /**
   * Emitted after load when `stateKey` restored a saved state, so the page can
sync its own controls (for example a global search input).
   */
  stateRestore: EventEmitter<AnyDataTableCustomEvent<IAnyDataTableDataTableState>>;
  /**
   * Emitted when a body row is clicked (not on a button, link or input inside it).
   */
  rowClick: EventEmitter<AnyDataTableCustomEvent<IAnyDataTableDataTableRowEvent>>;
  /**
   * Emitted when a body row is double-clicked.
   */
  rowDblClick: EventEmitter<AnyDataTableCustomEvent<IAnyDataTableDataTableRowEvent>>;
  /**
   * Emitted on a right-click or the context menu key on a row. Call
`originalEvent.preventDefault()` and open a menu at `x`/`y`.
   */
  rowContextMenu: EventEmitter<AnyDataTableCustomEvent<IAnyDataTableDataTableRowContextMenuEvent>>;
  /**
   * Emitted when the cell selection changes (`selectionMode="cell"`).
   */
  cellSelectionChange: EventEmitter<AnyDataTableCustomEvent<IAnyDataTableDataTableCellSelectionEvent>>;
  /**
   * Emitted when a row is expanded or collapsed.
   */
  rowToggle: EventEmitter<AnyDataTableCustomEvent<IAnyDataTableDataTableRowToggleEvent>>;
  /**
   * Emitted when a row group is expanded or collapsed.
   */
  rowGroupToggle: EventEmitter<AnyDataTableCustomEvent<IAnyDataTableDataTableRowGroupToggleEvent>>;
  /**
   * Emitted after a row was moved with its drag handle or the keyboard.
   */
  rowReorder: EventEmitter<AnyDataTableCustomEvent<IAnyDataTableDataTableRowReorderEvent>>;
  /**
   * Emitted when a column resize ends (pointer released, or each key press).
   */
  columnResize: EventEmitter<AnyDataTableCustomEvent<IAnyDataTableDataTableColumnResizeEvent>>;
  /**
   * Emitted after a column was moved by dragging its header or with the keyboard.
   */
  columnReorder: EventEmitter<AnyDataTableCustomEvent<IAnyDataTableDataTableColumnReorderEvent>>;
  /**
   * A cell or row editor opened (`editMode`).
   */
  editInit: EventEmitter<AnyDataTableCustomEvent<IAnyDataTableDataTableEditEvent>>;
  /**
   * A valid edit is saved: `newRow` replaces the row in `value`. Call
`preventDefault()` to reject it; the editor then stays open.
   */
  editComplete: EventEmitter<AnyDataTableCustomEvent<IAnyDataTableDataTableEditCompleteEvent>>;
  /**
   * An edit was cancelled (Escape, the Cancel button or `cancelEdit()`).
   */
  editCancel: EventEmitter<AnyDataTableCustomEvent<IAnyDataTableDataTableEditEvent>>;
  /**
   * Virtual scrolling rendered another range of rows (`virtualScroll`).
   */
  virtualRangeChange: EventEmitter<AnyDataTableCustomEvent<IAnyDataTableDataTableVirtualRangeEvent>>;
}


@ProxyCmp({
  inputs: ['anyStyle', 'appendTo', 'ariaLabel', 'dateTemplate', 'disabled', 'disabledDates', 'externalStyles', 'firstDayOfWeek', 'helperText', 'hourFormat', 'inline', 'inputId', 'invalid', 'locale', 'maxDate', 'minDate', 'numberOfMonths', 'placeholder', 'presets', 'pt', 'readonly', 'required', 'selectionMode', 'showButtonBar', 'showTime', 'showWeek', 'styleClass', 'timeOnly', 'unstyled', 'value', 'view', 'visible', 'weekHeader'],
  methods: ['show', 'hide', 'toggle', 'clear']
})
@Component({
  selector: 'any-date-picker',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: '<ng-content></ng-content>',
  // eslint-disable-next-line @angular-eslint/no-inputs-metadata-property
  inputs: ['anyStyle', 'appendTo', 'ariaLabel', 'dateTemplate', 'disabled', 'disabledDates', 'externalStyles', 'firstDayOfWeek', 'helperText', 'hourFormat', 'inline', 'inputId', 'invalid', 'locale', 'maxDate', 'minDate', 'numberOfMonths', 'placeholder', 'presets', 'pt', 'readonly', 'required', 'selectionMode', 'showButtonBar', 'showTime', 'showWeek', 'styleClass', 'timeOnly', 'unstyled', 'value', 'view', 'visible', 'weekHeader'],
  outputs: ['valueChange', 'visibleChange'],
  standalone: false
})
export class AnyDatePicker {
  protected el: HTMLAnyDatePickerElement;
  @Output() valueChange = new EventEmitter<AnyDatePickerCustomEvent<Date | Date[] | null>>();
  @Output() visibleChange = new EventEmitter<AnyDatePickerCustomEvent<boolean>>();
  constructor(c: ChangeDetectorRef, r: ElementRef, protected z: NgZone) {
    c.detach();
    this.el = r.nativeElement;
  }
}


import type { AnyDatePickerCustomEvent } from '@anywhere-ui/core';

export declare interface AnyDatePicker extends Components.AnyDatePicker {
  /**
   * Emitted when the selected date or range changes.
   */
  valueChange: EventEmitter<AnyDatePickerCustomEvent<Date | Date[] | null>>;
  /**
   * Emitted when the calendar opens or closes.
   */
  visibleChange: EventEmitter<AnyDatePickerCustomEvent<boolean>>;
}


@ProxyCmp({
  inputs: ['anyStyle', 'ariaLabel', 'ariaLabelledBy', 'blockScroll', 'closable', 'closeOnEscape', 'contentStyleClass', 'deviceMode', 'dismissableMask', 'externalStyles', 'header', 'headerStyleClass', 'height', 'maskStyleClass', 'mobilePresentation', 'modal', 'position', 'pt', 'showHeader', 'styleClass', 'unstyled', 'visible', 'width'],
  methods: ['open', 'close', 'toggle']
})
@Component({
  selector: 'any-dialog',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: '<ng-content></ng-content>',
  // eslint-disable-next-line @angular-eslint/no-inputs-metadata-property
  inputs: ['anyStyle', 'ariaLabel', 'ariaLabelledBy', 'blockScroll', 'closable', 'closeOnEscape', 'contentStyleClass', 'deviceMode', 'dismissableMask', 'externalStyles', 'header', 'headerStyleClass', 'height', 'maskStyleClass', 'mobilePresentation', 'modal', 'position', 'pt', 'showHeader', 'styleClass', 'unstyled', 'visible', 'width'],
  outputs: ['visibleChange', 'aOnShow', 'aOnHide'],
  standalone: false
})
export class AnyDialog {
  protected el: HTMLAnyDialogElement;
  @Output() visibleChange = new EventEmitter<AnyDialogCustomEvent<boolean>>();
  @Output() aOnShow = new EventEmitter<AnyDialogCustomEvent<void>>();
  @Output() aOnHide = new EventEmitter<AnyDialogCustomEvent<void>>();
  constructor(c: ChangeDetectorRef, r: ElementRef, protected z: NgZone) {
    c.detach();
    this.el = r.nativeElement;
  }
}


import type { AnyDialogCustomEvent } from '@anywhere-ui/core';

export declare interface AnyDialog extends Components.AnyDialog {
  /**
   * Emitted when visibility changes.
   */
  visibleChange: EventEmitter<AnyDialogCustomEvent<boolean>>;
  /**
   * Emitted after the dialog becomes visible.
   */
  aOnShow: EventEmitter<AnyDialogCustomEvent<void>>;
  /**
   * Emitted after the dialog becomes hidden.
   */
  aOnHide: EventEmitter<AnyDialogCustomEvent<void>>;
}


@ProxyCmp({
  inputs: ['anyStyle', 'ariaLabel', 'ariaLabelledBy', 'blockScroll', 'closable', 'closeOnEscape', 'contentStyleClass', 'dismissableMask', 'externalStyles', 'header', 'headerStyleClass', 'maskStyleClass', 'modal', 'position', 'pt', 'showHeader', 'size', 'styleClass', 'unstyled', 'visible'],
  methods: ['open', 'close', 'toggle']
})
@Component({
  selector: 'any-drawer',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: '<ng-content></ng-content>',
  // eslint-disable-next-line @angular-eslint/no-inputs-metadata-property
  inputs: ['anyStyle', 'ariaLabel', 'ariaLabelledBy', 'blockScroll', 'closable', 'closeOnEscape', 'contentStyleClass', 'dismissableMask', 'externalStyles', 'header', 'headerStyleClass', 'maskStyleClass', 'modal', 'position', 'pt', 'showHeader', 'size', 'styleClass', 'unstyled', 'visible'],
  outputs: ['visibleChange', 'aOnShow', 'aOnHide'],
  standalone: false
})
export class AnyDrawer {
  protected el: HTMLAnyDrawerElement;
  @Output() visibleChange = new EventEmitter<AnyDrawerCustomEvent<boolean>>();
  @Output() aOnShow = new EventEmitter<AnyDrawerCustomEvent<void>>();
  @Output() aOnHide = new EventEmitter<AnyDrawerCustomEvent<void>>();
  constructor(c: ChangeDetectorRef, r: ElementRef, protected z: NgZone) {
    c.detach();
    this.el = r.nativeElement;
  }
}


import type { AnyDrawerCustomEvent } from '@anywhere-ui/core';

export declare interface AnyDrawer extends Components.AnyDrawer {
  /**
   * Emitted when visibility changes.
   */
  visibleChange: EventEmitter<AnyDrawerCustomEvent<boolean>>;
  /**
   * Emitted after the drawer becomes visible.
   */
  aOnShow: EventEmitter<AnyDrawerCustomEvent<void>>;
  /**
   * Emitted after the drawer becomes hidden.
   */
  aOnHide: EventEmitter<AnyDrawerCustomEvent<void>>;
}


@ProxyCmp({
  inputs: ['anyStyle', 'anyTabIndex', 'appendTo', 'autoZIndex', 'baseZIndex', 'clearIcon', 'closeLabel', 'deviceMode', 'disabled', 'dropdownIcon', 'externalStyles', 'filter', 'header', 'helperText', 'hideAnimation', 'inputId', 'invalid', 'isOpened', 'name', 'optionLabel', 'optionValue', 'options', 'panelScrollHeight', 'placeholder', 'pt', 'readonly', 'required', 'showAnimation', 'showClear', 'unstyled', 'value', 'virtualScroll'],
  methods: ['open', 'close']
})
@Component({
  selector: 'any-dropdown',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: '<ng-content></ng-content>',
  // eslint-disable-next-line @angular-eslint/no-inputs-metadata-property
  inputs: ['anyStyle', 'anyTabIndex', 'appendTo', 'autoZIndex', 'baseZIndex', 'clearIcon', 'closeLabel', 'deviceMode', 'disabled', 'dropdownIcon', 'externalStyles', 'filter', 'header', 'helperText', 'hideAnimation', 'inputId', 'invalid', 'isOpened', 'name', 'optionLabel', 'optionValue', 'options', 'panelScrollHeight', 'placeholder', 'pt', 'readonly', 'required', 'showAnimation', 'showClear', 'unstyled', 'value', 'virtualScroll'],
  outputs: ['valueChange', 'aOnPanelShow', 'aOnPanelShowStart', 'aOnPanelHide', 'aOnPanelHideStart', 'aOnFocus', 'aOnBlur', 'aOnClick'],
  standalone: false
})
export class AnyDropdown {
  protected el: HTMLAnyDropdownElement;
  @Output() valueChange = new EventEmitter<AnyDropdownCustomEvent<any>>();
  @Output() aOnPanelShow = new EventEmitter<AnyDropdownCustomEvent<any>>();
  @Output() aOnPanelShowStart = new EventEmitter<AnyDropdownCustomEvent<any>>();
  @Output() aOnPanelHide = new EventEmitter<AnyDropdownCustomEvent<any>>();
  @Output() aOnPanelHideStart = new EventEmitter<AnyDropdownCustomEvent<any>>();
  @Output() aOnFocus = new EventEmitter<AnyDropdownCustomEvent<any>>();
  @Output() aOnBlur = new EventEmitter<AnyDropdownCustomEvent<any>>();
  @Output() aOnClick = new EventEmitter<AnyDropdownCustomEvent<any>>();
  constructor(c: ChangeDetectorRef, r: ElementRef, protected z: NgZone) {
    c.detach();
    this.el = r.nativeElement;
  }
}


import type { AnyDropdownCustomEvent } from '@anywhere-ui/core';

export declare interface AnyDropdown extends Components.AnyDropdown {
  /**
   * Callback to invoke when value of dropdown changes.
   */
  valueChange: EventEmitter<AnyDropdownCustomEvent<any>>;
  /**
   * Callback to invoke when dropdown overlay gets visible.
   */
  aOnPanelShow: EventEmitter<AnyDropdownCustomEvent<any>>;
  /**
   * Callback to invoke when dropdown overlay before gets visible.
   */
  aOnPanelShowStart: EventEmitter<AnyDropdownCustomEvent<any>>;
  /**
   * Callback to invoke when dropdown overlay gets hidden.
   */
  aOnPanelHide: EventEmitter<AnyDropdownCustomEvent<any>>;
  /**
   * Callback to invoke when dropdown overlay before gets hidden.
   */
  aOnPanelHideStart: EventEmitter<AnyDropdownCustomEvent<any>>;
  /**
   * Callback to invoke when dropdown gets focus.
   */
  aOnFocus: EventEmitter<AnyDropdownCustomEvent<any>>;
  /**
   * Callback to invoke when dropdown loses focus.
   */
  aOnBlur: EventEmitter<AnyDropdownCustomEvent<any>>;
  /**
   * Callback to invoke when component is clicked.
   */
  aOnClick: EventEmitter<AnyDropdownCustomEvent<any>>;
}


@ProxyCmp({
  inputs: ['aPrefix', 'aSuffix', 'aTitle', 'allowEmpty', 'anyAriaRequired', 'anyStyle', 'anyTabIndex', 'autocomplete', 'buttonLayout', 'currency', 'currencyDisplay', 'decrementButtonClass', 'decrementButtonIcon', 'disabled', 'floatLabel', 'format', 'helperText', 'incrementButtonClass', 'incrementButtonIcon', 'inputId', 'inputStyle', 'inputStyleClass', 'inputWrapperClass', 'invalid', 'label', 'locale', 'localeMatcher', 'max', 'maxFractionDigits', 'maxlength', 'min', 'minFractionDigits', 'mode', 'name', 'placeholder', 'pt', 'readonly', 'required', 'showButtons', 'size', 'step', 'styleClass', 'unstyled', 'useGrouping', 'value']
})
@Component({
  selector: 'any-input-number',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: '<ng-content></ng-content>',
  // eslint-disable-next-line @angular-eslint/no-inputs-metadata-property
  inputs: ['aPrefix', 'aSuffix', 'aTitle', 'allowEmpty', 'anyAriaRequired', 'anyStyle', 'anyTabIndex', 'autocomplete', 'buttonLayout', 'currency', 'currencyDisplay', 'decrementButtonClass', 'decrementButtonIcon', 'disabled', 'floatLabel', 'format', 'helperText', 'incrementButtonClass', 'incrementButtonIcon', 'inputId', 'inputStyle', 'inputStyleClass', 'inputWrapperClass', 'invalid', 'label', 'locale', 'localeMatcher', 'max', 'maxFractionDigits', 'maxlength', 'min', 'minFractionDigits', 'mode', 'name', 'placeholder', 'pt', 'readonly', 'required', 'showButtons', 'size', 'step', 'styleClass', 'unstyled', 'useGrouping', 'value'],
  outputs: ['aOnInput', 'aOnFocus', 'aOnBlur', 'aOnKeyDown', 'valueChange'],
  standalone: false
})
export class AnyInputNumber {
  protected el: HTMLAnyInputNumberElement;
  @Output() aOnInput = new EventEmitter<AnyInputNumberCustomEvent<any>>();
  @Output() aOnFocus = new EventEmitter<AnyInputNumberCustomEvent<any>>();
  @Output() aOnBlur = new EventEmitter<AnyInputNumberCustomEvent<any>>();
  @Output() aOnKeyDown = new EventEmitter<AnyInputNumberCustomEvent<any>>();
  @Output() valueChange = new EventEmitter<AnyInputNumberCustomEvent<any>>();
  constructor(c: ChangeDetectorRef, r: ElementRef, protected z: NgZone) {
    c.detach();
    this.el = r.nativeElement;
  }
}


import type { AnyInputNumberCustomEvent } from '@anywhere-ui/core';

export declare interface AnyInputNumber extends Components.AnyInputNumber {
  /**
   * Callback to invoke when the value is entered.
   */
  aOnInput: EventEmitter<AnyInputNumberCustomEvent<any>>;
  /**
   * Callback to invoke when input receives focus.
   */
  aOnFocus: EventEmitter<AnyInputNumberCustomEvent<any>>;
  /**
   * Callback to invoke when input loses focus.
   */
  aOnBlur: EventEmitter<AnyInputNumberCustomEvent<any>>;
  /**
   * Callback to invoke when keyboard key is down.
   */
  aOnKeyDown: EventEmitter<AnyInputNumberCustomEvent<any>>;
  /**
   * Callback to invoke when value of componnt changes
   */
  valueChange: EventEmitter<AnyInputNumberCustomEvent<any>>;
}


@ProxyCmp({
  inputs: ['anyStyle', 'anyTabIndex', 'ariaLabeledBy', 'checked', 'disabled', 'externalStyles', 'falseValue', 'helperText', 'inputId', 'invalid', 'name', 'pt', 'readonly', 'required', 'styleClass', 'trueValue', 'unstyled']
})
@Component({
  selector: 'any-input-switch',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: '<ng-content></ng-content>',
  // eslint-disable-next-line @angular-eslint/no-inputs-metadata-property
  inputs: ['anyStyle', 'anyTabIndex', 'ariaLabeledBy', 'checked', 'disabled', 'externalStyles', 'falseValue', 'helperText', 'inputId', 'invalid', 'name', 'pt', 'readonly', 'required', 'styleClass', 'trueValue', 'unstyled'],
  outputs: ['valueChange', 'aOnFocus', 'aOnBlur'],
  standalone: false
})
export class AnyInputSwitch {
  protected el: HTMLAnyInputSwitchElement;
  @Output() valueChange = new EventEmitter<AnyInputSwitchCustomEvent<any>>();
  @Output() aOnFocus = new EventEmitter<AnyInputSwitchCustomEvent<any>>();
  @Output() aOnBlur = new EventEmitter<AnyInputSwitchCustomEvent<any>>();
  constructor(c: ChangeDetectorRef, r: ElementRef, protected z: NgZone) {
    c.detach();
    this.el = r.nativeElement;
  }
}


import type { AnyInputSwitchCustomEvent } from '@anywhere-ui/core';

export declare interface AnyInputSwitch extends Components.AnyInputSwitch {
  /**
   * Callback to invoke when value of dropdown changes.
   */
  valueChange: EventEmitter<AnyInputSwitchCustomEvent<any>>;
  /**
   * Emitted when the toggle has focus.
   */
  aOnFocus: EventEmitter<AnyInputSwitchCustomEvent<any>>;
  /**
   * Emitted when the toggle loses focus.
   */
  aOnBlur: EventEmitter<AnyInputSwitchCustomEvent<any>>;
}


@ProxyCmp({
  inputs: ['aTitle', 'anyAriaRequired', 'anyTabIndex', 'autocomplete', 'deviceMode', 'disabled', 'floatLabel', 'helperText', 'inputClass', 'inputHolderClass', 'inputId', 'inputStyle', 'inputWrapperClass', 'invalid', 'label', 'leftIconClass', 'maxlength', 'name', 'placeholder', 'pt', 'readonly', 'required', 'rightIconClass', 'size', 'unstyled', 'value'],
  methods: ['getInputRef']
})
@Component({
  selector: 'any-input-text',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: '<ng-content></ng-content>',
  // eslint-disable-next-line @angular-eslint/no-inputs-metadata-property
  inputs: ['aTitle', 'anyAriaRequired', 'anyTabIndex', 'autocomplete', 'deviceMode', 'disabled', 'floatLabel', 'helperText', 'inputClass', 'inputHolderClass', 'inputId', 'inputStyle', 'inputWrapperClass', 'invalid', 'label', 'leftIconClass', 'maxlength', 'name', 'placeholder', 'pt', 'readonly', 'required', 'rightIconClass', 'size', 'unstyled', 'value'],
  outputs: ['valueChange'],
  standalone: false
})
export class AnyInputText {
  protected el: HTMLAnyInputTextElement;
  @Output() valueChange = new EventEmitter<AnyInputTextCustomEvent<any>>();
  constructor(c: ChangeDetectorRef, r: ElementRef, protected z: NgZone) {
    c.detach();
    this.el = r.nativeElement;
  }
}


import type { AnyInputTextCustomEvent } from '@anywhere-ui/core';

export declare interface AnyInputText extends Components.AnyInputText {
  /**
   * Callback to invoke when value of input text changes
   */
  valueChange: EventEmitter<AnyInputTextCustomEvent<any>>;
}


@ProxyCmp({
  inputs: ['autoResize', 'autocapitalize', 'cols', 'deviceMode', 'disabled', 'floatLabel', 'helperText', 'inputId', 'inputWrapperClass', 'invalid', 'label', 'name', 'placeholder', 'pt', 'readonly', 'required', 'rows', 'spellcheck', 'unstyled', 'value', 'wrap'],
  methods: ['setFocus', 'getInputElement']
})
@Component({
  selector: 'any-input-textarea',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: '<ng-content></ng-content>',
  // eslint-disable-next-line @angular-eslint/no-inputs-metadata-property
  inputs: ['autoResize', 'autocapitalize', 'cols', 'deviceMode', 'disabled', 'floatLabel', 'helperText', 'inputId', 'inputWrapperClass', 'invalid', 'label', 'name', 'placeholder', 'pt', 'readonly', 'required', 'rows', 'spellcheck', 'unstyled', 'value', 'wrap'],
  outputs: ['aOnBlur', 'aOnFocus', 'aOnResize', 'aOnInput', 'valueChange'],
  standalone: false
})
export class AnyInputTextarea {
  protected el: HTMLAnyInputTextareaElement;
  @Output() aOnBlur = new EventEmitter<AnyInputTextareaCustomEvent<FocusEvent>>();
  @Output() aOnFocus = new EventEmitter<AnyInputTextareaCustomEvent<FocusEvent>>();
  @Output() aOnResize = new EventEmitter<AnyInputTextareaCustomEvent<any>>();
  @Output() aOnInput = new EventEmitter<AnyInputTextareaCustomEvent<InputEvent>>();
  @Output() valueChange = new EventEmitter<AnyInputTextareaCustomEvent<IAnyInputTextareaTextareaChangeEventDetail>>();
  constructor(c: ChangeDetectorRef, r: ElementRef, protected z: NgZone) {
    c.detach();
    this.el = r.nativeElement;
  }
}


import type { AnyInputTextareaCustomEvent } from '@anywhere-ui/core';
import type { TextareaChangeEventDetail as IAnyInputTextareaTextareaChangeEventDetail } from '@anywhere-ui/core';

export declare interface AnyInputTextarea extends Components.AnyInputTextarea {
  /**
   * Emitted when the input loses focus.
   */
  aOnBlur: EventEmitter<AnyInputTextareaCustomEvent<FocusEvent>>;
  /**
   * Emitted when the input has focus.
   */
  aOnFocus: EventEmitter<AnyInputTextareaCustomEvent<FocusEvent>>;
  /**
   * Emitted when the input has resized.
   */
  aOnResize: EventEmitter<AnyInputTextareaCustomEvent<any>>;
  /**
   * Emitted when a keyboard input occurred.
   */
  aOnInput: EventEmitter<AnyInputTextareaCustomEvent<InputEvent>>;
  /**
   * Emitted when the input value has changed.
   */
  valueChange: EventEmitter<AnyInputTextareaCustomEvent<IAnyInputTextareaTextareaChangeEventDetail>>;
}


@ProxyCmp({
  inputs: ['anyStyle', 'checkbox', 'checkmark', 'dataKey', 'disabled', 'emptyFilterMessage', 'emptyMessage', 'externalStyles', 'filter', 'filterBy', 'filterLocale', 'filterMatchMode', 'filterValue', 'group', 'inputId', 'listStyle', 'metaKeySelection', 'multiple', 'name', 'optionDisabled', 'optionGroupChildren', 'optionLabel', 'optionValue', 'options', 'pt', 'readonly', 'scrollerHeight', 'searchIcon', 'showToggleAll', 'unstyled', 'value', 'virtualScroll'],
  methods: ['setFilterInputFocus']
})
@Component({
  selector: 'any-listbox',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: '<ng-content></ng-content>',
  // eslint-disable-next-line @angular-eslint/no-inputs-metadata-property
  inputs: ['anyStyle', 'checkbox', 'checkmark', 'dataKey', 'disabled', 'emptyFilterMessage', 'emptyMessage', 'externalStyles', 'filter', 'filterBy', 'filterLocale', 'filterMatchMode', 'filterValue', 'group', 'inputId', 'listStyle', 'metaKeySelection', 'multiple', 'name', 'optionDisabled', 'optionGroupChildren', 'optionLabel', 'optionValue', 'options', 'pt', 'readonly', 'scrollerHeight', 'searchIcon', 'showToggleAll', 'unstyled', 'value', 'virtualScroll'],
  outputs: ['valueChange'],
  standalone: false
})
export class AnyListbox {
  protected el: HTMLAnyListboxElement;
  @Output() valueChange = new EventEmitter<AnyListboxCustomEvent<IAnyListboxSelectChangeEventDetail>>();
  constructor(c: ChangeDetectorRef, r: ElementRef, protected z: NgZone) {
    c.detach();
    this.el = r.nativeElement;
  }
}


import type { AnyListboxCustomEvent } from '@anywhere-ui/core';
import type { SelectChangeEventDetail as IAnyListboxSelectChangeEventDetail } from '@anywhere-ui/core';

export declare interface AnyListbox extends Components.AnyListbox {
  /**
   * Callback to invoke when value of listbox changes
   */
  valueChange: EventEmitter<AnyListboxCustomEvent<IAnyListboxSelectChangeEventDetail>>;
}


@ProxyCmp({
  inputs: ['anyStyle', 'ariaLabel', 'externalStyles', 'items', 'orientation', 'pt', 'styleClass', 'unstyled'],
  methods: ['focusFirst', 'closeSubmenus']
})
@Component({
  selector: 'any-menu',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: '<ng-content></ng-content>',
  // eslint-disable-next-line @angular-eslint/no-inputs-metadata-property
  inputs: ['anyStyle', 'ariaLabel', 'externalStyles', 'items', 'orientation', 'pt', 'styleClass', 'unstyled'],
  outputs: ['aOnItemSelect'],
  standalone: false
})
export class AnyMenu {
  protected el: HTMLAnyMenuElement;
  @Output() aOnItemSelect = new EventEmitter<AnyMenuCustomEvent<IAnyMenuMenuItemCommandEvent>>();
  constructor(c: ChangeDetectorRef, r: ElementRef, protected z: NgZone) {
    c.detach();
    this.el = r.nativeElement;
  }
}


import type { AnyMenuCustomEvent } from '@anywhere-ui/core';
import type { MenuItemCommandEvent as IAnyMenuMenuItemCommandEvent } from '@anywhere-ui/core';

export declare interface AnyMenu extends Components.AnyMenu {
  /**
   * Emitted when an item is selected.
   */
  aOnItemSelect: EventEmitter<AnyMenuCustomEvent<IAnyMenuMenuItemCommandEvent>>;
}


@ProxyCmp({
  inputs: ['anyStyle', 'ariaLabel', 'externalStyles', 'items', 'pt', 'styleClass', 'unstyled']
})
@Component({
  selector: 'any-menubar',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: '<ng-content></ng-content>',
  // eslint-disable-next-line @angular-eslint/no-inputs-metadata-property
  inputs: ['anyStyle', 'ariaLabel', 'externalStyles', 'items', 'pt', 'styleClass', 'unstyled'],
  outputs: ['aOnItemSelect'],
  standalone: false
})
export class AnyMenubar {
  protected el: HTMLAnyMenubarElement;
  @Output() aOnItemSelect = new EventEmitter<AnyMenubarCustomEvent<IAnyMenubarMenuItemCommandEvent>>();
  constructor(c: ChangeDetectorRef, r: ElementRef, protected z: NgZone) {
    c.detach();
    this.el = r.nativeElement;
  }
}


import type { AnyMenubarCustomEvent } from '@anywhere-ui/core';
import type { MenuItemCommandEvent as IAnyMenubarMenuItemCommandEvent } from '@anywhere-ui/core';

export declare interface AnyMenubar extends Components.AnyMenubar {
  /**
   * Emitted when an item is selected.
   */
  aOnItemSelect: EventEmitter<AnyMenubarCustomEvent<IAnyMenubarMenuItemCommandEvent>>;
}


@ProxyCmp({
  inputs: ['anyStyle', 'anyTabIndex', 'checkbox', 'clearIcon', 'dataKey', 'defaultLabel', 'disabled', 'display', 'dropdownIcon', 'externalStyles', 'filter', 'group', 'helperText', 'hideAnimation', 'inputId', 'invalid', 'isOpened', 'name', 'optionGroupChildren', 'optionLabel', 'optionValue', 'options', 'panelScrollHeight', 'placeholder', 'pt', 'readonly', 'required', 'showAnimation', 'showClear', 'showToggleAll', 'unstyled', 'value', 'virtualScroll'],
  methods: ['open', 'close']
})
@Component({
  selector: 'any-multiselect',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: '<ng-content></ng-content>',
  // eslint-disable-next-line @angular-eslint/no-inputs-metadata-property
  inputs: ['anyStyle', 'anyTabIndex', 'checkbox', 'clearIcon', 'dataKey', 'defaultLabel', 'disabled', 'display', 'dropdownIcon', 'externalStyles', 'filter', 'group', 'helperText', 'hideAnimation', 'inputId', 'invalid', 'isOpened', 'name', 'optionGroupChildren', 'optionLabel', 'optionValue', 'options', 'panelScrollHeight', 'placeholder', 'pt', 'readonly', 'required', 'showAnimation', 'showClear', 'showToggleAll', 'unstyled', 'value', 'virtualScroll'],
  outputs: ['valueChange', 'aOnPanelShow', 'aOnPanelShowStart', 'aOnPanelHide', 'aOnPanelHideStart', 'aOnFocus', 'aOnBlur', 'aOnClick'],
  standalone: false
})
export class AnyMultiselect {
  protected el: HTMLAnyMultiselectElement;
  @Output() valueChange = new EventEmitter<AnyMultiselectCustomEvent<any>>();
  @Output() aOnPanelShow = new EventEmitter<AnyMultiselectCustomEvent<any>>();
  @Output() aOnPanelShowStart = new EventEmitter<AnyMultiselectCustomEvent<any>>();
  @Output() aOnPanelHide = new EventEmitter<AnyMultiselectCustomEvent<any>>();
  @Output() aOnPanelHideStart = new EventEmitter<AnyMultiselectCustomEvent<any>>();
  @Output() aOnFocus = new EventEmitter<AnyMultiselectCustomEvent<any>>();
  @Output() aOnBlur = new EventEmitter<AnyMultiselectCustomEvent<any>>();
  @Output() aOnClick = new EventEmitter<AnyMultiselectCustomEvent<any>>();
  constructor(c: ChangeDetectorRef, r: ElementRef, protected z: NgZone) {
    c.detach();
    this.el = r.nativeElement;
  }
}


import type { AnyMultiselectCustomEvent } from '@anywhere-ui/core';

export declare interface AnyMultiselect extends Components.AnyMultiselect {
  /**
   * Callback to invoke when value of dropdown changes
   */
  valueChange: EventEmitter<AnyMultiselectCustomEvent<any>>;
  /**
   * Callback to invoke when dropdown overlay gets visible
   */
  aOnPanelShow: EventEmitter<AnyMultiselectCustomEvent<any>>;
  /**
   * Callback to invoke when dropdown overlay before gets visible
   */
  aOnPanelShowStart: EventEmitter<AnyMultiselectCustomEvent<any>>;
  /**
   * Callback to invoke when dropdown overlay gets hidden
   */
  aOnPanelHide: EventEmitter<AnyMultiselectCustomEvent<any>>;
  /**
   * Callback to invoke when dropdown overlay before gets hidden
   */
  aOnPanelHideStart: EventEmitter<AnyMultiselectCustomEvent<any>>;
  /**
   * Callback to invoke when dropdown gets focus
   */
  aOnFocus: EventEmitter<AnyMultiselectCustomEvent<any>>;
  /**
   * Callback to invoke when dropdown loses focus
   */
  aOnBlur: EventEmitter<AnyMultiselectCustomEvent<any>>;
  /**
   * Callback to invoke when component is clicked
   */
  aOnClick: EventEmitter<AnyMultiselectCustomEvent<any>>;
}


@ProxyCmp({
  inputs: ['appendTo', 'autoZIndex', 'baseZIndex', 'closeLabel', 'deviceMode', 'externalStyles', 'header', 'hideAnimation', 'mobilePresentation', 'pt', 'showAnimation', 'showClose', 'target', 'unstyled', 'visible']
})
@Component({
  selector: 'any-overlay',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: '<ng-content></ng-content>',
  // eslint-disable-next-line @angular-eslint/no-inputs-metadata-property
  inputs: ['appendTo', 'autoZIndex', 'baseZIndex', 'closeLabel', 'deviceMode', 'externalStyles', 'header', 'hideAnimation', 'mobilePresentation', 'pt', 'showAnimation', 'showClose', 'target', 'unstyled', 'visible'],
  outputs: ['aOnShow', 'aOnShowStart', 'aOnHide', 'aOnHideStart', 'aOnDismiss'],
  standalone: false
})
export class AnyOverlay {
  protected el: HTMLAnyOverlayElement;
  @Output() aOnShow = new EventEmitter<AnyOverlayCustomEvent<any>>();
  @Output() aOnShowStart = new EventEmitter<AnyOverlayCustomEvent<any>>();
  @Output() aOnHide = new EventEmitter<AnyOverlayCustomEvent<any>>();
  @Output() aOnHideStart = new EventEmitter<AnyOverlayCustomEvent<any>>();
  @Output() aOnDismiss = new EventEmitter<AnyOverlayCustomEvent<{ reason: IAnyOverlayOverlayDismissReason }>>();
  constructor(c: ChangeDetectorRef, r: ElementRef, protected z: NgZone) {
    c.detach();
    this.el = r.nativeElement;
  }
}


import type { AnyOverlayCustomEvent } from '@anywhere-ui/core';
import type { OverlayDismissReason as IAnyOverlayOverlayDismissReason } from '@anywhere-ui/core';

export declare interface AnyOverlay extends Components.AnyOverlay {
  /**
   * Callback to invoke when the dropdown overlay becomes visible.
   */
  aOnShow: EventEmitter<AnyOverlayCustomEvent<any>>;
  /**
   * Callback to invoke when the dropdown overlay is about to become visible.
   */
  aOnShowStart: EventEmitter<AnyOverlayCustomEvent<any>>;
  /**
   * Callback to invoke when the dropdown overlay becomes hidden.
   */
  aOnHide: EventEmitter<AnyOverlayCustomEvent<any>>;
  /**
   * Callback to invoke when the dropdown overlay is about to become hidden.
   */
  aOnHideStart: EventEmitter<AnyOverlayCustomEvent<any>>;
  /**
   * Mobile: the user dismissed the sheet with a backdrop tap, a swipe down, the
Escape key or the full-screen close button. The owner closes it by setting
`visible` to `false`.
   */
  aOnDismiss: EventEmitter<AnyOverlayCustomEvent<{ reason: IAnyOverlayOverlayDismissReason }>>;
}


@ProxyCmp({
  inputs: ['anyStyle', 'currentPageReportTemplate', 'disabled', 'externalStyles', 'maxPageLinks', 'page', 'pt', 'rows', 'rowsPerPageOptions', 'showCurrentPageReport', 'showPageLinks', 'showRowsPerPage', 'styleClass', 'totalRecords', 'unstyled']
})
@Component({
  selector: 'any-paginator',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: '<ng-content></ng-content>',
  // eslint-disable-next-line @angular-eslint/no-inputs-metadata-property
  inputs: ['anyStyle', 'currentPageReportTemplate', 'disabled', 'externalStyles', 'maxPageLinks', 'page', 'pt', 'rows', 'rowsPerPageOptions', 'showCurrentPageReport', 'showPageLinks', 'showRowsPerPage', 'styleClass', 'totalRecords', 'unstyled'],
  outputs: ['pageChange'],
  standalone: false
})
export class AnyPaginator {
  protected el: HTMLAnyPaginatorElement;
  @Output() pageChange = new EventEmitter<AnyPaginatorCustomEvent<IAnyPaginatorPaginatorPageChangeEvent>>();
  constructor(c: ChangeDetectorRef, r: ElementRef, protected z: NgZone) {
    c.detach();
    this.el = r.nativeElement;
  }
}


import type { AnyPaginatorCustomEvent } from '@anywhere-ui/core';
import type { PaginatorPageChangeEvent as IAnyPaginatorPaginatorPageChangeEvent } from '@anywhere-ui/core';

export declare interface AnyPaginator extends Components.AnyPaginator {
  /**
   * Emitted when the page or rows-per-page value changes.
   */
  pageChange: EventEmitter<AnyPaginatorCustomEvent<IAnyPaginatorPaginatorPageChangeEvent>>;
}


@ProxyCmp({
  inputs: ['anyStyle', 'ariaLabel', 'closeOnEscape', 'contentStyleClass', 'dismissable', 'externalStyles', 'position', 'pt', 'styleClass', 'target', 'unstyled', 'visible'],
  methods: ['show', 'close', 'toggle']
})
@Component({
  selector: 'any-popover',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: '<ng-content></ng-content>',
  // eslint-disable-next-line @angular-eslint/no-inputs-metadata-property
  inputs: ['anyStyle', 'ariaLabel', 'closeOnEscape', 'contentStyleClass', 'dismissable', 'externalStyles', 'position', 'pt', 'styleClass', 'target', 'unstyled', 'visible'],
  outputs: ['visibleChange', 'aOnShow', 'aOnHide'],
  standalone: false
})
export class AnyPopover {
  protected el: HTMLAnyPopoverElement;
  @Output() visibleChange = new EventEmitter<AnyPopoverCustomEvent<boolean>>();
  @Output() aOnShow = new EventEmitter<AnyPopoverCustomEvent<void>>();
  @Output() aOnHide = new EventEmitter<AnyPopoverCustomEvent<void>>();
  constructor(c: ChangeDetectorRef, r: ElementRef, protected z: NgZone) {
    c.detach();
    this.el = r.nativeElement;
  }
}


import type { AnyPopoverCustomEvent } from '@anywhere-ui/core';

export declare interface AnyPopover extends Components.AnyPopover {
  /**
   * Emitted when visibility changes.
   */
  visibleChange: EventEmitter<AnyPopoverCustomEvent<boolean>>;
  /**
   * Emitted after the popover becomes visible.
   */
  aOnShow: EventEmitter<AnyPopoverCustomEvent<void>>;
  /**
   * Emitted after the popover becomes hidden.
   */
  aOnHide: EventEmitter<AnyPopoverCustomEvent<void>>;
}


@ProxyCmp({
  inputs: ['animated', 'anyStyle', 'externalStyles', 'label', 'max', 'mode', 'pt', 'respectReducedMotion', 'showValue', 'striped', 'styleClass', 'unit', 'unstyled', 'value']
})
@Component({
  selector: 'any-progress-bar',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: '<ng-content></ng-content>',
  // eslint-disable-next-line @angular-eslint/no-inputs-metadata-property
  inputs: ['animated', 'anyStyle', 'externalStyles', 'label', 'max', 'mode', 'pt', 'respectReducedMotion', 'showValue', 'striped', 'styleClass', 'unit', 'unstyled', 'value'],
  standalone: false
})
export class AnyProgressBar {
  protected el: HTMLAnyProgressBarElement;
  constructor(c: ChangeDetectorRef, r: ElementRef, protected z: NgZone) {
    c.detach();
    this.el = r.nativeElement;
  }
}


export declare interface AnyProgressBar extends Components.AnyProgressBar {}


@ProxyCmp({
  inputs: ['anyStyle', 'anyTabIndex', 'disabled', 'externalStyles', 'helperText', 'inputId', 'invalid', 'label', 'labelStyleClass', 'name', 'pt', 'required', 'styleClass', 'unstyled', 'value'],
  methods: ['setFocus']
})
@Component({
  selector: 'any-radio-button',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: '<ng-content></ng-content>',
  // eslint-disable-next-line @angular-eslint/no-inputs-metadata-property
  inputs: ['anyStyle', 'anyTabIndex', 'disabled', 'externalStyles', 'helperText', 'inputId', 'invalid', 'label', 'labelStyleClass', 'name', 'pt', 'required', 'styleClass', 'unstyled', 'value'],
  outputs: ['aOnSelect', 'aOnFocus', 'aOnBlur'],
  standalone: false
})
export class AnyRadioButton {
  protected el: HTMLAnyRadioButtonElement;
  @Output() aOnSelect = new EventEmitter<AnyRadioButtonCustomEvent<any>>();
  @Output() aOnFocus = new EventEmitter<AnyRadioButtonCustomEvent<any>>();
  @Output() aOnBlur = new EventEmitter<AnyRadioButtonCustomEvent<any>>();
  constructor(c: ChangeDetectorRef, r: ElementRef, protected z: NgZone) {
    c.detach();
    this.el = r.nativeElement;
  }
}


import type { AnyRadioButtonCustomEvent } from '@anywhere-ui/core';

export declare interface AnyRadioButton extends Components.AnyRadioButton {
  /**
   * Callback to invoke on radio button select.
   */
  aOnSelect: EventEmitter<AnyRadioButtonCustomEvent<any>>;
  /**
   * Callback to invoke when the radio button receives focus.
   */
  aOnFocus: EventEmitter<AnyRadioButtonCustomEvent<any>>;
  /**
   * Callback to invoke when the radio button loses focus.
   */
  aOnBlur: EventEmitter<AnyRadioButtonCustomEvent<any>>;
}


@ProxyCmp({
  inputs: ['allowEmptySelection', 'name', 'pt', 'unstyled', 'value']
})
@Component({
  selector: 'any-radio-group',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: '<ng-content></ng-content>',
  // eslint-disable-next-line @angular-eslint/no-inputs-metadata-property
  inputs: ['allowEmptySelection', 'name', 'pt', 'unstyled', 'value'],
  outputs: ['valueChange'],
  standalone: false
})
export class AnyRadioGroup {
  protected el: HTMLAnyRadioGroupElement;
  @Output() valueChange = new EventEmitter<AnyRadioGroupCustomEvent<IAnyRadioGroupRadioGroupChangeEventDetail>>();
  constructor(c: ChangeDetectorRef, r: ElementRef, protected z: NgZone) {
    c.detach();
    this.el = r.nativeElement;
  }
}


import type { AnyRadioGroupCustomEvent } from '@anywhere-ui/core';
import type { RadioGroupChangeEventDetail as IAnyRadioGroupRadioGroupChangeEventDetail } from '@anywhere-ui/core';

export declare interface AnyRadioGroup extends Components.AnyRadioGroup {
  /**
   * Emitted when the value has changed.
   */
  valueChange: EventEmitter<AnyRadioGroupCustomEvent<IAnyRadioGroupRadioGroupChangeEventDetail>>;
}


@ProxyCmp({
  inputs: ['anyStyle', 'externalStyles', 'pt', 'type', 'unstyled']
})
@Component({
  selector: 'any-ripple-effect',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: '<ng-content></ng-content>',
  // eslint-disable-next-line @angular-eslint/no-inputs-metadata-property
  inputs: ['anyStyle', 'externalStyles', 'pt', 'type', 'unstyled'],
  standalone: false
})
export class AnyRippleEffect {
  protected el: HTMLAnyRippleEffectElement;
  constructor(c: ChangeDetectorRef, r: ElementRef, protected z: NgZone) {
    c.detach();
    this.el = r.nativeElement;
  }
}


export declare interface AnyRippleEffect extends Components.AnyRippleEffect {}


@ProxyCmp({
  inputs: ['allowEmpty', 'anyStyle', 'ariaLabel', 'ariaLabelledBy', 'disabled', 'externalStyles', 'helperText', 'inputId', 'invalid', 'multiple', 'name', 'optionDisabled', 'optionIcon', 'optionLabel', 'optionValue', 'options', 'pt', 'readonly', 'required', 'size', 'styleClass', 'unstyled', 'value'],
  methods: ['setFocus']
})
@Component({
  selector: 'any-select-button',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: '<ng-content></ng-content>',
  // eslint-disable-next-line @angular-eslint/no-inputs-metadata-property
  inputs: ['allowEmpty', 'anyStyle', 'ariaLabel', 'ariaLabelledBy', 'disabled', 'externalStyles', 'helperText', 'inputId', 'invalid', 'multiple', 'name', 'optionDisabled', 'optionIcon', 'optionLabel', 'optionValue', 'options', 'pt', 'readonly', 'required', 'size', 'styleClass', 'unstyled', 'value'],
  outputs: ['valueChange', 'aOnFocus', 'aOnBlur'],
  standalone: false
})
export class AnySelectButton {
  protected el: HTMLAnySelectButtonElement;
  @Output() valueChange = new EventEmitter<AnySelectButtonCustomEvent<IAnySelectButtonSelectButtonChangeEvent>>();
  @Output() aOnFocus = new EventEmitter<AnySelectButtonCustomEvent<FocusEvent>>();
  @Output() aOnBlur = new EventEmitter<AnySelectButtonCustomEvent<FocusEvent>>();
  constructor(c: ChangeDetectorRef, r: ElementRef, protected z: NgZone) {
    c.detach();
    this.el = r.nativeElement;
  }
}


import type { AnySelectButtonCustomEvent } from '@anywhere-ui/core';
import type { SelectButtonChangeEvent as IAnySelectButtonSelectButtonChangeEvent } from '@anywhere-ui/core';

export declare interface AnySelectButton extends Components.AnySelectButton {
  /**
   * Emitted when the user changes the selection.
   */
  valueChange: EventEmitter<AnySelectButtonCustomEvent<IAnySelectButtonSelectButtonChangeEvent>>;
  /**
   * Emitted when focus enters the group.
   */
  aOnFocus: EventEmitter<AnySelectButtonCustomEvent<FocusEvent>>;
  /**
   * Emitted when focus leaves the group.
   */
  aOnBlur: EventEmitter<AnySelectButtonCustomEvent<FocusEvent>>;
}


@ProxyCmp({
  inputs: ['animation', 'anyStyle', 'borderRadius', 'externalStyles', 'height', 'pt', 'respectReducedMotion', 'shape', 'styleClass', 'unstyled', 'width']
})
@Component({
  selector: 'any-skeleton',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: '<ng-content></ng-content>',
  // eslint-disable-next-line @angular-eslint/no-inputs-metadata-property
  inputs: ['animation', 'anyStyle', 'borderRadius', 'externalStyles', 'height', 'pt', 'respectReducedMotion', 'shape', 'styleClass', 'unstyled', 'width'],
  standalone: false
})
export class AnySkeleton {
  protected el: HTMLAnySkeletonElement;
  constructor(c: ChangeDetectorRef, r: ElementRef, protected z: NgZone) {
    c.detach();
    this.el = r.nativeElement;
  }
}


export declare interface AnySkeleton extends Components.AnySkeleton {}


@ProxyCmp({
  inputs: ['anyStyle', 'ariaLabel', 'ariaLabelledBy', 'disabled', 'externalStyles', 'helperText', 'inputId', 'invalid', 'max', 'min', 'name', 'orientation', 'pt', 'range', 'readonly', 'required', 'showTicks', 'step', 'styleClass', 'tooltip', 'unstyled', 'value', 'valueFormat'],
  methods: ['setFocus']
})
@Component({
  selector: 'any-slider',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: '<ng-content></ng-content>',
  // eslint-disable-next-line @angular-eslint/no-inputs-metadata-property
  inputs: ['anyStyle', 'ariaLabel', 'ariaLabelledBy', 'disabled', 'externalStyles', 'helperText', 'inputId', 'invalid', 'max', 'min', 'name', 'orientation', 'pt', 'range', 'readonly', 'required', 'showTicks', 'step', 'styleClass', 'tooltip', 'unstyled', 'value', 'valueFormat'],
  outputs: ['valueChange', 'slideEnd', 'aOnFocus', 'aOnBlur'],
  standalone: false
})
export class AnySlider {
  protected el: HTMLAnySliderElement;
  @Output() valueChange = new EventEmitter<AnySliderCustomEvent<IAnySliderSliderChangeEvent>>();
  @Output() slideEnd = new EventEmitter<AnySliderCustomEvent<IAnySliderSliderChangeEvent>>();
  @Output() aOnFocus = new EventEmitter<AnySliderCustomEvent<FocusEvent>>();
  @Output() aOnBlur = new EventEmitter<AnySliderCustomEvent<FocusEvent>>();
  constructor(c: ChangeDetectorRef, r: ElementRef, protected z: NgZone) {
    c.detach();
    this.el = r.nativeElement;
  }
}


import type { AnySliderCustomEvent } from '@anywhere-ui/core';
import type { SliderChangeEvent as IAnySliderSliderChangeEvent } from '@anywhere-ui/core';

export declare interface AnySlider extends Components.AnySlider {
  /**
   * Emitted on every change while dragging, clicking or using the keyboard.
   */
  valueChange: EventEmitter<AnySliderCustomEvent<IAnySliderSliderChangeEvent>>;
  /**
   * Emitted once when a drag or a key press ends.
   */
  slideEnd: EventEmitter<AnySliderCustomEvent<IAnySliderSliderChangeEvent>>;
  /**
   * Emitted when a handle receives focus.
   */
  aOnFocus: EventEmitter<AnySliderCustomEvent<FocusEvent>>;
  /**
   * Emitted when a handle loses focus.
   */
  aOnBlur: EventEmitter<AnySliderCustomEvent<FocusEvent>>;
}


@ProxyCmp({
  inputs: ['disabled', 'header', 'selected']
})
@Component({
  selector: 'any-tab-panel',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: '<ng-content></ng-content>',
  // eslint-disable-next-line @angular-eslint/no-inputs-metadata-property
  inputs: ['disabled', 'header', 'selected'],
  standalone: false
})
export class AnyTabPanel {
  protected el: HTMLAnyTabPanelElement;
  constructor(c: ChangeDetectorRef, r: ElementRef, protected z: NgZone) {
    c.detach();
    this.el = r.nativeElement;
  }
}


export declare interface AnyTabPanel extends Components.AnyTabPanel {}


@ProxyCmp({
  inputs: ['activeIndex', 'anyStyle', 'externalStyles', 'pt', 'styleClass', 'unstyled']
})
@Component({
  selector: 'any-tab-view',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: '<ng-content></ng-content>',
  // eslint-disable-next-line @angular-eslint/no-inputs-metadata-property
  inputs: ['activeIndex', 'anyStyle', 'externalStyles', 'pt', 'styleClass', 'unstyled'],
  standalone: false
})
export class AnyTabView {
  protected el: HTMLAnyTabViewElement;
  constructor(c: ChangeDetectorRef, r: ElementRef, protected z: NgZone) {
    c.detach();
    this.el = r.nativeElement;
  }
}


export declare interface AnyTabView extends Components.AnyTabView {}


@ProxyCmp({
  inputs: ['anyStyle', 'externalStyles', 'icon', 'pt', 'rounded', 'severity', 'styleClass', 'unstyled', 'value']
})
@Component({
  selector: 'any-tag',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: '<ng-content></ng-content>',
  // eslint-disable-next-line @angular-eslint/no-inputs-metadata-property
  inputs: ['anyStyle', 'externalStyles', 'icon', 'pt', 'rounded', 'severity', 'styleClass', 'unstyled', 'value'],
  standalone: false
})
export class AnyTag {
  protected el: HTMLAnyTagElement;
  constructor(c: ChangeDetectorRef, r: ElementRef, protected z: NgZone) {
    c.detach();
    this.el = r.nativeElement;
  }
}


export declare interface AnyTag extends Components.AnyTag {}


@ProxyCmp({
  inputs: ['anyStyle', 'ariaLabel', 'baseZIndex', 'externalStyles', 'maxWidth', 'position', 'pt', 'unstyled'],
  methods: ['show', 'clear']
})
@Component({
  selector: 'any-toast',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: '<ng-content></ng-content>',
  // eslint-disable-next-line @angular-eslint/no-inputs-metadata-property
  inputs: ['anyStyle', 'ariaLabel', 'baseZIndex', 'externalStyles', 'maxWidth', 'position', 'pt', 'unstyled'],
  standalone: false
})
export class AnyToast {
  protected el: HTMLAnyToastElement;
  constructor(c: ChangeDetectorRef, r: ElementRef, protected z: NgZone) {
    c.detach();
    this.el = r.nativeElement;
  }
}


export declare interface AnyToast extends Components.AnyToast {}


@ProxyCmp({
  inputs: ['anyStyle', 'anyTabIndex', 'ariaLabel', 'ariaLabelledBy', 'checked', 'checkedIcon', 'checkedLabel', 'disabled', 'externalStyles', 'helperText', 'iconPos', 'inputId', 'invalid', 'name', 'pt', 'readonly', 'required', 'size', 'styleClass', 'uncheckedIcon', 'uncheckedLabel', 'unstyled'],
  methods: ['setFocus']
})
@Component({
  selector: 'any-toggle-button',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: '<ng-content></ng-content>',
  // eslint-disable-next-line @angular-eslint/no-inputs-metadata-property
  inputs: ['anyStyle', 'anyTabIndex', 'ariaLabel', 'ariaLabelledBy', 'checked', 'checkedIcon', 'checkedLabel', 'disabled', 'externalStyles', 'helperText', 'iconPos', 'inputId', 'invalid', 'name', 'pt', 'readonly', 'required', 'size', 'styleClass', 'uncheckedIcon', 'uncheckedLabel', 'unstyled'],
  outputs: ['valueChange', 'aOnFocus', 'aOnBlur'],
  standalone: false
})
export class AnyToggleButton {
  protected el: HTMLAnyToggleButtonElement;
  @Output() valueChange = new EventEmitter<AnyToggleButtonCustomEvent<IAnyToggleButtonToggleButtonChangeEvent>>();
  @Output() aOnFocus = new EventEmitter<AnyToggleButtonCustomEvent<FocusEvent>>();
  @Output() aOnBlur = new EventEmitter<AnyToggleButtonCustomEvent<FocusEvent>>();
  constructor(c: ChangeDetectorRef, r: ElementRef, protected z: NgZone) {
    c.detach();
    this.el = r.nativeElement;
  }
}


import type { AnyToggleButtonCustomEvent } from '@anywhere-ui/core';
import type { ToggleButtonChangeEvent as IAnyToggleButtonToggleButtonChangeEvent } from '@anywhere-ui/core';

export declare interface AnyToggleButton extends Components.AnyToggleButton {
  /**
   * Emitted when the user toggles the button.
   */
  valueChange: EventEmitter<AnyToggleButtonCustomEvent<IAnyToggleButtonToggleButtonChangeEvent>>;
  /**
   * Emitted when the button receives focus.
   */
  aOnFocus: EventEmitter<AnyToggleButtonCustomEvent<FocusEvent>>;
  /**
   * Emitted when the button loses focus.
   */
  aOnBlur: EventEmitter<AnyToggleButtonCustomEvent<FocusEvent>>;
}


@ProxyCmp({
  inputs: ['anyStyle', 'ariaLabel', 'content', 'contentStyleClass', 'disabled', 'externalStyles', 'hideDelay', 'position', 'pt', 'showDelay', 'styleClass', 'target', 'unstyled'],
  methods: ['show', 'hide']
})
@Component({
  selector: 'any-tooltip',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: '<ng-content></ng-content>',
  // eslint-disable-next-line @angular-eslint/no-inputs-metadata-property
  inputs: ['anyStyle', 'ariaLabel', 'content', 'contentStyleClass', 'disabled', 'externalStyles', 'hideDelay', 'position', 'pt', 'showDelay', 'styleClass', 'target', 'unstyled'],
  outputs: ['aOnShow', 'aOnHide'],
  standalone: false
})
export class AnyTooltip {
  protected el: HTMLAnyTooltipElement;
  @Output() aOnShow = new EventEmitter<AnyTooltipCustomEvent<void>>();
  @Output() aOnHide = new EventEmitter<AnyTooltipCustomEvent<void>>();
  constructor(c: ChangeDetectorRef, r: ElementRef, protected z: NgZone) {
    c.detach();
    this.el = r.nativeElement;
  }
}


import type { AnyTooltipCustomEvent } from '@anywhere-ui/core';

export declare interface AnyTooltip extends Components.AnyTooltip {
  /**
   * Emitted when the tooltip becomes visible.
   */
  aOnShow: EventEmitter<AnyTooltipCustomEvent<void>>;
  /**
   * Emitted when the tooltip becomes hidden.
   */
  aOnHide: EventEmitter<AnyTooltipCustomEvent<void>>;
}


@ProxyCmp({
  inputs: ['anyStyle', 'checkbox', 'disabled', 'emptyMessage', 'expandedKeys', 'externalStyles', 'nodes', 'pt', 'selectedKeys', 'selectionMode', 'styleClass', 'unstyled']
})
@Component({
  selector: 'any-tree',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: '<ng-content></ng-content>',
  // eslint-disable-next-line @angular-eslint/no-inputs-metadata-property
  inputs: ['anyStyle', 'checkbox', 'disabled', 'emptyMessage', 'expandedKeys', 'externalStyles', 'nodes', 'pt', 'selectedKeys', 'selectionMode', 'styleClass', 'unstyled'],
  outputs: ['nodeSelect', 'nodeExpand', 'treeSelectionChange'],
  standalone: false
})
export class AnyTree {
  protected el: HTMLAnyTreeElement;
  @Output() nodeSelect = new EventEmitter<AnyTreeCustomEvent<{ node: IAnyTreeTreeNode }>>();
  @Output() nodeExpand = new EventEmitter<AnyTreeCustomEvent<{ node: IAnyTreeTreeNode; expanded: boolean }>>();
  @Output() treeSelectionChange = new EventEmitter<AnyTreeCustomEvent<{ keys: any[]; node?: IAnyTreeTreeNode }>>();
  constructor(c: ChangeDetectorRef, r: ElementRef, protected z: NgZone) {
    c.detach();
    this.el = r.nativeElement;
  }
}


import type { AnyTreeCustomEvent } from '@anywhere-ui/core';
import type { TreeNode as IAnyTreeTreeNode } from '@anywhere-ui/core';

export declare interface AnyTree extends Components.AnyTree {

  nodeSelect: EventEmitter<AnyTreeCustomEvent<{ node: IAnyTreeTreeNode }>>;

  nodeExpand: EventEmitter<AnyTreeCustomEvent<{ node: IAnyTreeTreeNode; expanded: boolean }>>;

  treeSelectionChange: EventEmitter<AnyTreeCustomEvent<{ keys: any[]; node?: IAnyTreeTreeNode }>>;
}


@ProxyCmp({
  inputs: ['anyStyle', 'contentElemClass', 'contentElemTag', 'delay', 'itemElemClass', 'itemSize', 'itemTag', 'items', 'lazy', 'noDataText', 'pt', 'rowsPerPage', 'scrollElemClass', 'scrollerHeight', 'styleClass', 'unstyled']
})
@Component({
  selector: 'any-virtual-scroller',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: '<ng-content></ng-content>',
  // eslint-disable-next-line @angular-eslint/no-inputs-metadata-property
  inputs: ['anyStyle', 'contentElemClass', 'contentElemTag', 'delay', 'itemElemClass', 'itemSize', 'itemTag', 'items', 'lazy', 'noDataText', 'pt', 'rowsPerPage', 'scrollElemClass', 'scrollerHeight', 'styleClass', 'unstyled'],
  outputs: ['scrollingProgress', 'clusterChanged', 'clusterWillChange', 'aOnLazyLoad', 'aOnItemClick'],
  standalone: false
})
export class AnyVirtualScroller {
  protected el: HTMLAnyVirtualScrollerElement;
  @Output() scrollingProgress = new EventEmitter<AnyVirtualScrollerCustomEvent<any>>();
  @Output() clusterChanged = new EventEmitter<AnyVirtualScrollerCustomEvent<any>>();
  @Output() clusterWillChange = new EventEmitter<AnyVirtualScrollerCustomEvent<any>>();
  @Output() aOnLazyLoad = new EventEmitter<AnyVirtualScrollerCustomEvent<any>>();
  @Output() aOnItemClick = new EventEmitter<AnyVirtualScrollerCustomEvent<any>>();
  constructor(c: ChangeDetectorRef, r: ElementRef, protected z: NgZone) {
    c.detach();
    this.el = r.nativeElement;
  }
}


import type { AnyVirtualScrollerCustomEvent } from '@anywhere-ui/core';

export declare interface AnyVirtualScroller extends Components.AnyVirtualScroller {
  /**
   * Will be called on scrolling. Returns progress position
   */
  scrollingProgress: EventEmitter<AnyVirtualScrollerCustomEvent<any>>;
  /**
   * Will be called right after replacing previous cluster with new one
   */
  clusterChanged: EventEmitter<AnyVirtualScrollerCustomEvent<any>>;
  /**
   * Will be called right before replacing previous cluster with new one
   */
  clusterWillChange: EventEmitter<AnyVirtualScrollerCustomEvent<any>>;
  /**
   * Callback to invoke in lazy mode to load new data
   */
  aOnLazyLoad: EventEmitter<AnyVirtualScrollerCustomEvent<any>>;
  /**
   * Callback when item is clicked
   */
  aOnItemClick: EventEmitter<AnyVirtualScrollerCustomEvent<any>>;
}


@ProxyCmp({
  inputs: ['code', 'extFiles', 'hideCodeSandbox', 'hideStackBlitz', 'hideToggleCode', 'routeFiles', 'selector', 'service']
})
@Component({
  selector: 'app-code',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: '<ng-content></ng-content>',
  // eslint-disable-next-line @angular-eslint/no-inputs-metadata-property
  inputs: [{ name: 'code', required: true }, 'extFiles', 'hideCodeSandbox', 'hideStackBlitz', 'hideToggleCode', 'routeFiles', { name: 'selector', required: true }, 'service'],
  standalone: false
})
export class AppCode {
  protected el: HTMLAppCodeElement;
  constructor(c: ChangeDetectorRef, r: ElementRef, protected z: NgZone) {
    c.detach();
    this.el = r.nativeElement;
  }
}


export declare interface AppCode extends Components.AppCode {}


@ProxyCmp({
})
@Component({
  selector: 'app-config',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: '<ng-content></ng-content>',
  // eslint-disable-next-line @angular-eslint/no-inputs-metadata-property
  inputs: [],
  standalone: false
})
export class AppConfig {
  protected el: HTMLAppConfigElement;
  constructor(c: ChangeDetectorRef, r: ElementRef, protected z: NgZone) {
    c.detach();
    this.el = r.nativeElement;
  }
}


export declare interface AppConfig extends Components.AppConfig {}


@ProxyCmp({
  inputs: ['path', 'section']
})
@Component({
  selector: 'app-device-preview',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: '<ng-content></ng-content>',
  // eslint-disable-next-line @angular-eslint/no-inputs-metadata-property
  inputs: ['path', 'section'],
  standalone: false
})
export class AppDevicePreview {
  protected el: HTMLAppDevicePreviewElement;
  constructor(c: ChangeDetectorRef, r: ElementRef, protected z: NgZone) {
    c.detach();
    this.el = r.nativeElement;
  }
}


export declare interface AppDevicePreview extends Components.AppDevicePreview {}


@ProxyCmp({
  inputs: ['apiDocs', 'description', 'docTitle', 'docs', 'githubPage', 'header']
})
@Component({
  selector: 'app-doc',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: '<ng-content></ng-content>',
  // eslint-disable-next-line @angular-eslint/no-inputs-metadata-property
  inputs: [{ name: 'apiDocs', required: true }, { name: 'description', required: true }, 'docTitle', { name: 'docs', required: true }, { name: 'githubPage', required: true }, { name: 'header', required: true }],
  standalone: false
})
export class AppDoc {
  protected el: HTMLAppDocElement;
  constructor(c: ChangeDetectorRef, r: ElementRef, protected z: NgZone) {
    c.detach();
    this.el = r.nativeElement;
  }
}


export declare interface AppDoc extends Components.AppDoc {}


@ProxyCmp({
  inputs: ['docs', 'header']
})
@Component({
  selector: 'app-docapisection',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: '<ng-content></ng-content>',
  // eslint-disable-next-line @angular-eslint/no-inputs-metadata-property
  inputs: ['docs', 'header'],
  standalone: false
})
export class AppDocapisection {
  protected el: HTMLAppDocapisectionElement;
  constructor(c: ChangeDetectorRef, r: ElementRef, protected z: NgZone) {
    c.detach();
    this.el = r.nativeElement;
  }
}


export declare interface AppDocapisection extends Components.AppDocapisection {}


@ProxyCmp({
  inputs: ['anyId', 'data', 'description', 'isInterface', 'label', 'level', 'parentDescription', 'parentId', 'parentTitle', 'relatedProp']
})
@Component({
  selector: 'app-docapitable',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: '<ng-content></ng-content>',
  // eslint-disable-next-line @angular-eslint/no-inputs-metadata-property
  inputs: ['anyId', 'data', 'description', 'isInterface', 'label', 'level', 'parentDescription', 'parentId', 'parentTitle', 'relatedProp'],
  standalone: false
})
export class AppDocapitable {
  protected el: HTMLAppDocapitableElement;
  constructor(c: ChangeDetectorRef, r: ElementRef, protected z: NgZone) {
    c.detach();
    this.el = r.nativeElement;
  }
}


export declare interface AppDocapitable extends Components.AppDocapitable {}


@ProxyCmp({
  inputs: ['apiDocs', 'docs']
})
@Component({
  selector: 'app-docsection',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: '<ng-content></ng-content>',
  // eslint-disable-next-line @angular-eslint/no-inputs-metadata-property
  inputs: ['apiDocs', 'docs'],
  standalone: false
})
export class AppDocsection {
  protected el: HTMLAppDocsectionElement;
  constructor(c: ChangeDetectorRef, r: ElementRef, protected z: NgZone) {
    c.detach();
    this.el = r.nativeElement;
  }
}


export declare interface AppDocsection extends Components.AppDocsection {}


@ProxyCmp({
  inputs: ['docs']
})
@Component({
  selector: 'app-docsection-nav',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: '<ng-content></ng-content>',
  // eslint-disable-next-line @angular-eslint/no-inputs-metadata-property
  inputs: [{ name: 'docs', required: true }],
  standalone: false
})
export class AppDocsectionNav {
  protected el: HTMLAppDocsectionNavElement;
  constructor(c: ChangeDetectorRef, r: ElementRef, protected z: NgZone) {
    c.detach();
    this.el = r.nativeElement;
  }
}


export declare interface AppDocsectionNav extends Components.AppDocsectionNav {}


@ProxyCmp({
  inputs: ['label', 'level', 'parentDescription', 'parentId', 'parentTitle', 'textId', 'textTitle']
})
@Component({
  selector: 'app-docsectiontext',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: '<ng-content></ng-content>',
  // eslint-disable-next-line @angular-eslint/no-inputs-metadata-property
  inputs: ['label', 'level', 'parentDescription', 'parentId', 'parentTitle', 'textId', 'textTitle'],
  standalone: false
})
export class AppDocsectiontext {
  protected el: HTMLAppDocsectiontextElement;
  constructor(c: ChangeDetectorRef, r: ElementRef, protected z: NgZone) {
    c.detach();
    this.el = r.nativeElement;
  }
}


export declare interface AppDocsectiontext extends Components.AppDocsectiontext {}


@ProxyCmp({
  inputs: ['demo', 'sections', 'tag']
})
@Component({
  selector: 'app-pt-demo',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: '<ng-content></ng-content>',
  // eslint-disable-next-line @angular-eslint/no-inputs-metadata-property
  inputs: ['demo', 'sections', { name: 'tag', required: true }],
  standalone: false
})
export class AppPtDemo {
  protected el: HTMLAppPtDemoElement;
  constructor(c: ChangeDetectorRef, r: ElementRef, protected z: NgZone) {
    c.detach();
    this.el = r.nativeElement;
  }
}


export declare interface AppPtDemo extends Components.AppPtDemo {}


@ProxyCmp({
  inputs: ['demo', 'sections', 'tag']
})
@Component({
  selector: 'app-pttable',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: '<ng-content></ng-content>',
  // eslint-disable-next-line @angular-eslint/no-inputs-metadata-property
  inputs: ['demo', 'sections', { name: 'tag', required: true }],
  standalone: false
})
export class AppPttable {
  protected el: HTMLAppPttableElement;
  constructor(c: ChangeDetectorRef, r: ElementRef, protected z: NgZone) {
    c.detach();
    this.el = r.nativeElement;
  }
}


export declare interface AppPttable extends Components.AppPttable {}


@ProxyCmp({
  inputs: ['textId', 'textTitle']
})
@Component({
  selector: 'autocomplete-demo',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: '<ng-content></ng-content>',
  // eslint-disable-next-line @angular-eslint/no-inputs-metadata-property
  inputs: ['textId', 'textTitle'],
  standalone: false
})
export class AutocompleteDemo {
  protected el: HTMLAutocompleteDemoElement;
  constructor(c: ChangeDetectorRef, r: ElementRef, protected z: NgZone) {
    c.detach();
    this.el = r.nativeElement;
  }
}


export declare interface AutocompleteDemo extends Components.AutocompleteDemo {}


@ProxyCmp({
  inputs: ['textId', 'textTitle']
})
@Component({
  selector: 'badge-inline',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: '<ng-content></ng-content>',
  // eslint-disable-next-line @angular-eslint/no-inputs-metadata-property
  inputs: ['textId', 'textTitle'],
  standalone: false
})
export class BadgeInline {
  protected el: HTMLBadgeInlineElement;
  constructor(c: ChangeDetectorRef, r: ElementRef, protected z: NgZone) {
    c.detach();
    this.el = r.nativeElement;
  }
}


export declare interface BadgeInline extends Components.BadgeInline {}


@ProxyCmp({
  inputs: ['textId', 'textTitle']
})
@Component({
  selector: 'badge-numbers',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: '<ng-content></ng-content>',
  // eslint-disable-next-line @angular-eslint/no-inputs-metadata-property
  inputs: ['textId', 'textTitle'],
  standalone: false
})
export class BadgeNumbers {
  protected el: HTMLBadgeNumbersElement;
  constructor(c: ChangeDetectorRef, r: ElementRef, protected z: NgZone) {
    c.detach();
    this.el = r.nativeElement;
  }
}


export declare interface BadgeNumbers extends Components.BadgeNumbers {}


@ProxyCmp({
  inputs: ['textId', 'textTitle']
})
@Component({
  selector: 'badge-positioned',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: '<ng-content></ng-content>',
  // eslint-disable-next-line @angular-eslint/no-inputs-metadata-property
  inputs: ['textId', 'textTitle'],
  standalone: false
})
export class BadgePositioned {
  protected el: HTMLBadgePositionedElement;
  constructor(c: ChangeDetectorRef, r: ElementRef, protected z: NgZone) {
    c.detach();
    this.el = r.nativeElement;
  }
}


export declare interface BadgePositioned extends Components.BadgePositioned {}


@ProxyCmp({
  inputs: ['textId', 'textTitle']
})
@Component({
  selector: 'badge-sizes',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: '<ng-content></ng-content>',
  // eslint-disable-next-line @angular-eslint/no-inputs-metadata-property
  inputs: ['textId', 'textTitle'],
  standalone: false
})
export class BadgeSizes {
  protected el: HTMLBadgeSizesElement;
  constructor(c: ChangeDetectorRef, r: ElementRef, protected z: NgZone) {
    c.detach();
    this.el = r.nativeElement;
  }
}


export declare interface BadgeSizes extends Components.BadgeSizes {}


@ProxyCmp({
})
@Component({
  selector: 'breadcrumb-basic',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: '<ng-content></ng-content>',
  // eslint-disable-next-line @angular-eslint/no-inputs-metadata-property
  inputs: [],
  standalone: false
})
export class BreadcrumbBasic {
  protected el: HTMLBreadcrumbBasicElement;
  constructor(c: ChangeDetectorRef, r: ElementRef, protected z: NgZone) {
    c.detach();
    this.el = r.nativeElement;
  }
}


export declare interface BreadcrumbBasic extends Components.BreadcrumbBasic {}


@ProxyCmp({
  inputs: ['textId']
})
@Component({
  selector: 'breadcrumb-examples',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: '<ng-content></ng-content>',
  // eslint-disable-next-line @angular-eslint/no-inputs-metadata-property
  inputs: ['textId'],
  standalone: false
})
export class BreadcrumbExamples {
  protected el: HTMLBreadcrumbExamplesElement;
  constructor(c: ChangeDetectorRef, r: ElementRef, protected z: NgZone) {
    c.detach();
    this.el = r.nativeElement;
  }
}


export declare interface BreadcrumbExamples extends Components.BreadcrumbExamples {}


@ProxyCmp({
})
@Component({
  selector: 'breadcrumb-icons',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: '<ng-content></ng-content>',
  // eslint-disable-next-line @angular-eslint/no-inputs-metadata-property
  inputs: [],
  standalone: false
})
export class BreadcrumbIcons {
  protected el: HTMLBreadcrumbIconsElement;
  constructor(c: ChangeDetectorRef, r: ElementRef, protected z: NgZone) {
    c.detach();
    this.el = r.nativeElement;
  }
}


export declare interface BreadcrumbIcons extends Components.BreadcrumbIcons {}


@ProxyCmp({
  inputs: ['textId', 'textTitle']
})
@Component({
  selector: 'button-badges',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: '<ng-content></ng-content>',
  // eslint-disable-next-line @angular-eslint/no-inputs-metadata-property
  inputs: ['textId', 'textTitle'],
  standalone: false
})
export class ButtonBadges {
  protected el: HTMLButtonBadgesElement;
  constructor(c: ChangeDetectorRef, r: ElementRef, protected z: NgZone) {
    c.detach();
    this.el = r.nativeElement;
  }
}


export declare interface ButtonBadges extends Components.ButtonBadges {}


@ProxyCmp({
  inputs: ['textId', 'textTitle']
})
@Component({
  selector: 'button-basic',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: '<ng-content></ng-content>',
  // eslint-disable-next-line @angular-eslint/no-inputs-metadata-property
  inputs: ['textId', 'textTitle'],
  standalone: false
})
export class ButtonBasic {
  protected el: HTMLButtonBasicElement;
  constructor(c: ChangeDetectorRef, r: ElementRef, protected z: NgZone) {
    c.detach();
    this.el = r.nativeElement;
  }
}


export declare interface ButtonBasic extends Components.ButtonBasic {}


@ProxyCmp({
  inputs: ['textId', 'textTitle']
})
@Component({
  selector: 'button-icon-styles',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: '<ng-content></ng-content>',
  // eslint-disable-next-line @angular-eslint/no-inputs-metadata-property
  inputs: ['textId', 'textTitle'],
  standalone: false
})
export class ButtonIconStyles {
  protected el: HTMLButtonIconStylesElement;
  constructor(c: ChangeDetectorRef, r: ElementRef, protected z: NgZone) {
    c.detach();
    this.el = r.nativeElement;
  }
}


export declare interface ButtonIconStyles extends Components.ButtonIconStyles {}


@ProxyCmp({
  inputs: ['textId', 'textTitle']
})
@Component({
  selector: 'button-mobile',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: '<ng-content></ng-content>',
  // eslint-disable-next-line @angular-eslint/no-inputs-metadata-property
  inputs: ['textId', 'textTitle'],
  standalone: false
})
export class ButtonMobile {
  protected el: HTMLButtonMobileElement;
  constructor(c: ChangeDetectorRef, r: ElementRef, protected z: NgZone) {
    c.detach();
    this.el = r.nativeElement;
  }
}


export declare interface ButtonMobile extends Components.ButtonMobile {}


@ProxyCmp({
  inputs: ['textId', 'textTitle']
})
@Component({
  selector: 'button-severities',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: '<ng-content></ng-content>',
  // eslint-disable-next-line @angular-eslint/no-inputs-metadata-property
  inputs: ['textId', 'textTitle'],
  standalone: false
})
export class ButtonSeverities {
  protected el: HTMLButtonSeveritiesElement;
  constructor(c: ChangeDetectorRef, r: ElementRef, protected z: NgZone) {
    c.detach();
    this.el = r.nativeElement;
  }
}


export declare interface ButtonSeverities extends Components.ButtonSeverities {}


@ProxyCmp({
  inputs: ['textId', 'textTitle']
})
@Component({
  selector: 'button-sizes',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: '<ng-content></ng-content>',
  // eslint-disable-next-line @angular-eslint/no-inputs-metadata-property
  inputs: ['textId', 'textTitle'],
  standalone: false
})
export class ButtonSizes {
  protected el: HTMLButtonSizesElement;
  constructor(c: ChangeDetectorRef, r: ElementRef, protected z: NgZone) {
    c.detach();
    this.el = r.nativeElement;
  }
}


export declare interface ButtonSizes extends Components.ButtonSizes {}


@ProxyCmp({
  inputs: ['textId', 'textTitle']
})
@Component({
  selector: 'button-styles',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: '<ng-content></ng-content>',
  // eslint-disable-next-line @angular-eslint/no-inputs-metadata-property
  inputs: ['textId', 'textTitle'],
  standalone: false
})
export class ButtonStyles {
  protected el: HTMLButtonStylesElement;
  constructor(c: ChangeDetectorRef, r: ElementRef, protected z: NgZone) {
    c.detach();
    this.el = r.nativeElement;
  }
}


export declare interface ButtonStyles extends Components.ButtonStyles {}


@ProxyCmp({
  inputs: ['textId', 'textTitle']
})
@Component({
  selector: 'button-templating',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: '<ng-content></ng-content>',
  // eslint-disable-next-line @angular-eslint/no-inputs-metadata-property
  inputs: ['textId', 'textTitle'],
  standalone: false
})
export class ButtonTemplating {
  protected el: HTMLButtonTemplatingElement;
  constructor(c: ChangeDetectorRef, r: ElementRef, protected z: NgZone) {
    c.detach();
    this.el = r.nativeElement;
  }
}


export declare interface ButtonTemplating extends Components.ButtonTemplating {}


@ProxyCmp({
  inputs: ['textId', 'textTitle']
})
@Component({
  selector: 'checkbox-basic',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: '<ng-content></ng-content>',
  // eslint-disable-next-line @angular-eslint/no-inputs-metadata-property
  inputs: ['textId', 'textTitle'],
  outputs: ['valueChange'],
  standalone: false
})
export class CheckboxBasic {
  protected el: HTMLCheckboxBasicElement;
  @Output() valueChange = new EventEmitter<CheckboxBasicCustomEvent<boolean>>();
  constructor(c: ChangeDetectorRef, r: ElementRef, protected z: NgZone) {
    c.detach();
    this.el = r.nativeElement;
  }
}


import type { CheckboxBasicCustomEvent } from '@anywhere-ui/core';

export declare interface CheckboxBasic extends Components.CheckboxBasic {

  valueChange: EventEmitter<CheckboxBasicCustomEvent<boolean>>;
}


@ProxyCmp({
  inputs: ['textId', 'textTitle']
})
@Component({
  selector: 'checkbox-disabled',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: '<ng-content></ng-content>',
  // eslint-disable-next-line @angular-eslint/no-inputs-metadata-property
  inputs: ['textId', 'textTitle'],
  outputs: ['valueChange'],
  standalone: false
})
export class CheckboxDisabled {
  protected el: HTMLCheckboxDisabledElement;
  @Output() valueChange = new EventEmitter<CheckboxDisabledCustomEvent<boolean>>();
  constructor(c: ChangeDetectorRef, r: ElementRef, protected z: NgZone) {
    c.detach();
    this.el = r.nativeElement;
  }
}


import type { CheckboxDisabledCustomEvent } from '@anywhere-ui/core';

export declare interface CheckboxDisabled extends Components.CheckboxDisabled {

  valueChange: EventEmitter<CheckboxDisabledCustomEvent<boolean>>;
}


@ProxyCmp({
  inputs: ['textId', 'textTitle']
})
@Component({
  selector: 'checkbox-dynamic',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: '<ng-content></ng-content>',
  // eslint-disable-next-line @angular-eslint/no-inputs-metadata-property
  inputs: ['textId', 'textTitle'],
  outputs: ['valueChange'],
  standalone: false
})
export class CheckboxDynamic {
  protected el: HTMLCheckboxDynamicElement;
  @Output() valueChange = new EventEmitter<CheckboxDynamicCustomEvent<boolean>>();
  constructor(c: ChangeDetectorRef, r: ElementRef, protected z: NgZone) {
    c.detach();
    this.el = r.nativeElement;
  }
}


import type { CheckboxDynamicCustomEvent } from '@anywhere-ui/core';

export declare interface CheckboxDynamic extends Components.CheckboxDynamic {

  valueChange: EventEmitter<CheckboxDynamicCustomEvent<boolean>>;
}


@ProxyCmp({
  inputs: ['textId', 'textTitle']
})
@Component({
  selector: 'checkbox-group',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: '<ng-content></ng-content>',
  // eslint-disable-next-line @angular-eslint/no-inputs-metadata-property
  inputs: ['textId', 'textTitle'],
  outputs: ['valueChange'],
  standalone: false
})
export class CheckboxGroup {
  protected el: HTMLCheckboxGroupElement;
  @Output() valueChange = new EventEmitter<CheckboxGroupCustomEvent<boolean>>();
  constructor(c: ChangeDetectorRef, r: ElementRef, protected z: NgZone) {
    c.detach();
    this.el = r.nativeElement;
  }
}


import type { CheckboxGroupCustomEvent } from '@anywhere-ui/core';

export declare interface CheckboxGroup extends Components.CheckboxGroup {

  valueChange: EventEmitter<CheckboxGroupCustomEvent<boolean>>;
}


@ProxyCmp({
  inputs: ['textId', 'textTitle']
})
@Component({
  selector: 'checkbox-indeterminate',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: '<ng-content></ng-content>',
  // eslint-disable-next-line @angular-eslint/no-inputs-metadata-property
  inputs: ['textId', 'textTitle'],
  standalone: false
})
export class CheckboxIndeterminate {
  protected el: HTMLCheckboxIndeterminateElement;
  constructor(c: ChangeDetectorRef, r: ElementRef, protected z: NgZone) {
    c.detach();
    this.el = r.nativeElement;
  }
}


export declare interface CheckboxIndeterminate extends Components.CheckboxIndeterminate {}


@ProxyCmp({
  inputs: ['textId', 'textTitle']
})
@Component({
  selector: 'checkbox-label',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: '<ng-content></ng-content>',
  // eslint-disable-next-line @angular-eslint/no-inputs-metadata-property
  inputs: ['textId', 'textTitle'],
  outputs: ['valueChange'],
  standalone: false
})
export class CheckboxLabel {
  protected el: HTMLCheckboxLabelElement;
  @Output() valueChange = new EventEmitter<CheckboxLabelCustomEvent<boolean>>();
  constructor(c: ChangeDetectorRef, r: ElementRef, protected z: NgZone) {
    c.detach();
    this.el = r.nativeElement;
  }
}


import type { CheckboxLabelCustomEvent } from '@anywhere-ui/core';

export declare interface CheckboxLabel extends Components.CheckboxLabel {

  valueChange: EventEmitter<CheckboxLabelCustomEvent<boolean>>;
}


@ProxyCmp({
  inputs: ['textId', 'textTitle']
})
@Component({
  selector: 'checkbox-pt-demo',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: '<ng-content></ng-content>',
  // eslint-disable-next-line @angular-eslint/no-inputs-metadata-property
  inputs: ['textId', 'textTitle'],
  outputs: ['valueChange'],
  standalone: false
})
export class CheckboxPtDemo {
  protected el: HTMLCheckboxPtDemoElement;
  @Output() valueChange = new EventEmitter<CheckboxPtDemoCustomEvent<boolean>>();
  constructor(c: ChangeDetectorRef, r: ElementRef, protected z: NgZone) {
    c.detach();
    this.el = r.nativeElement;
  }
}


import type { CheckboxPtDemoCustomEvent } from '@anywhere-ui/core';

export declare interface CheckboxPtDemo extends Components.CheckboxPtDemo {

  valueChange: EventEmitter<CheckboxPtDemoCustomEvent<boolean>>;
}


@ProxyCmp({
  inputs: ['textId', 'textTitle']
})
@Component({
  selector: 'checkbox-readonly',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: '<ng-content></ng-content>',
  // eslint-disable-next-line @angular-eslint/no-inputs-metadata-property
  inputs: ['textId', 'textTitle'],
  outputs: ['valueChange'],
  standalone: false
})
export class CheckboxReadonly {
  protected el: HTMLCheckboxReadonlyElement;
  @Output() valueChange = new EventEmitter<CheckboxReadonlyCustomEvent<boolean>>();
  constructor(c: ChangeDetectorRef, r: ElementRef, protected z: NgZone) {
    c.detach();
    this.el = r.nativeElement;
  }
}


import type { CheckboxReadonlyCustomEvent } from '@anywhere-ui/core';

export declare interface CheckboxReadonly extends Components.CheckboxReadonly {

  valueChange: EventEmitter<CheckboxReadonlyCustomEvent<boolean>>;
}


@ProxyCmp({
  inputs: ['textId', 'textTitle']
})
@Component({
  selector: 'chip-demo',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: '<ng-content></ng-content>',
  // eslint-disable-next-line @angular-eslint/no-inputs-metadata-property
  inputs: ['textId', 'textTitle'],
  standalone: false
})
export class ChipDemo {
  protected el: HTMLChipDemoElement;
  constructor(c: ChangeDetectorRef, r: ElementRef, protected z: NgZone) {
    c.detach();
    this.el = r.nativeElement;
  }
}


export declare interface ChipDemo extends Components.ChipDemo {}


@ProxyCmp({
  inputs: ['textId', 'textTitle']
})
@Component({
  selector: 'confirm-dialog-basic',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: '<ng-content></ng-content>',
  // eslint-disable-next-line @angular-eslint/no-inputs-metadata-property
  inputs: ['textId', 'textTitle'],
  standalone: false
})
export class ConfirmDialogBasic {
  protected el: HTMLConfirmDialogBasicElement;
  constructor(c: ChangeDetectorRef, r: ElementRef, protected z: NgZone) {
    c.detach();
    this.el = r.nativeElement;
  }
}


export declare interface ConfirmDialogBasic extends Components.ConfirmDialogBasic {}


@ProxyCmp({
  inputs: ['textId', 'textTitle']
})
@Component({
  selector: 'confirm-dialog-controlled',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: '<ng-content></ng-content>',
  // eslint-disable-next-line @angular-eslint/no-inputs-metadata-property
  inputs: ['textId', 'textTitle'],
  standalone: false
})
export class ConfirmDialogControlled {
  protected el: HTMLConfirmDialogControlledElement;
  constructor(c: ChangeDetectorRef, r: ElementRef, protected z: NgZone) {
    c.detach();
    this.el = r.nativeElement;
  }
}


export declare interface ConfirmDialogControlled extends Components.ConfirmDialogControlled {}


@ProxyCmp({
  inputs: ['textId', 'textTitle']
})
@Component({
  selector: 'confirm-dialog-danger',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: '<ng-content></ng-content>',
  // eslint-disable-next-line @angular-eslint/no-inputs-metadata-property
  inputs: ['textId', 'textTitle'],
  standalone: false
})
export class ConfirmDialogDanger {
  protected el: HTMLConfirmDialogDangerElement;
  constructor(c: ChangeDetectorRef, r: ElementRef, protected z: NgZone) {
    c.detach();
    this.el = r.nativeElement;
  }
}


export declare interface ConfirmDialogDanger extends Components.ConfirmDialogDanger {}


@ProxyCmp({
  inputs: ['textId', 'textTitle']
})
@Component({
  selector: 'confirm-dialog-labels',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: '<ng-content></ng-content>',
  // eslint-disable-next-line @angular-eslint/no-inputs-metadata-property
  inputs: ['textId', 'textTitle'],
  standalone: false
})
export class ConfirmDialogLabels {
  protected el: HTMLConfirmDialogLabelsElement;
  constructor(c: ChangeDetectorRef, r: ElementRef, protected z: NgZone) {
    c.detach();
    this.el = r.nativeElement;
  }
}


export declare interface ConfirmDialogLabels extends Components.ConfirmDialogLabels {}


@ProxyCmp({
  inputs: ['textId', 'textTitle']
})
@Component({
  selector: 'confirm-dialog-mobile',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: '<ng-content></ng-content>',
  // eslint-disable-next-line @angular-eslint/no-inputs-metadata-property
  inputs: ['textId', 'textTitle'],
  standalone: false
})
export class ConfirmDialogMobile {
  protected el: HTMLConfirmDialogMobileElement;
  constructor(c: ChangeDetectorRef, r: ElementRef, protected z: NgZone) {
    c.detach();
    this.el = r.nativeElement;
  }
}


export declare interface ConfirmDialogMobile extends Components.ConfirmDialogMobile {}


@ProxyCmp({
})
@Component({
  selector: 'contextmenu-basic',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: '<ng-content></ng-content>',
  // eslint-disable-next-line @angular-eslint/no-inputs-metadata-property
  inputs: [],
  standalone: false
})
export class ContextmenuBasic {
  protected el: HTMLContextmenuBasicElement;
  constructor(c: ChangeDetectorRef, r: ElementRef, protected z: NgZone) {
    c.detach();
    this.el = r.nativeElement;
  }
}


export declare interface ContextmenuBasic extends Components.ContextmenuBasic {}


@ProxyCmp({
  inputs: ['textId']
})
@Component({
  selector: 'contextmenu-examples',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: '<ng-content></ng-content>',
  // eslint-disable-next-line @angular-eslint/no-inputs-metadata-property
  inputs: ['textId'],
  standalone: false
})
export class ContextmenuExamples {
  protected el: HTMLContextmenuExamplesElement;
  constructor(c: ChangeDetectorRef, r: ElementRef, protected z: NgZone) {
    c.detach();
    this.el = r.nativeElement;
  }
}


export declare interface ContextmenuExamples extends Components.ContextmenuExamples {}


@ProxyCmp({
})
@Component({
  selector: 'contextmenu-table',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: '<ng-content></ng-content>',
  // eslint-disable-next-line @angular-eslint/no-inputs-metadata-property
  inputs: [],
  standalone: false
})
export class ContextmenuTable {
  protected el: HTMLContextmenuTableElement;
  constructor(c: ChangeDetectorRef, r: ElementRef, protected z: NgZone) {
    c.detach();
    this.el = r.nativeElement;
  }
}


export declare interface ContextmenuTable extends Components.ContextmenuTable {}


@ProxyCmp({
  inputs: ['textId', 'textTitle']
})
@Component({
  selector: 'data-table-basic',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: '<ng-content></ng-content>',
  // eslint-disable-next-line @angular-eslint/no-inputs-metadata-property
  inputs: ['textId', 'textTitle'],
  standalone: false
})
export class DataTableBasic {
  protected el: HTMLDataTableBasicElement;
  constructor(c: ChangeDetectorRef, r: ElementRef, protected z: NgZone) {
    c.detach();
    this.el = r.nativeElement;
  }
}


export declare interface DataTableBasic extends Components.DataTableBasic {}


@ProxyCmp({
  inputs: ['textId', 'textTitle']
})
@Component({
  selector: 'data-table-cell-edit',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: '<ng-content></ng-content>',
  // eslint-disable-next-line @angular-eslint/no-inputs-metadata-property
  inputs: ['textId', 'textTitle'],
  standalone: false
})
export class DataTableCellEdit {
  protected el: HTMLDataTableCellEditElement;
  constructor(c: ChangeDetectorRef, r: ElementRef, protected z: NgZone) {
    c.detach();
    this.el = r.nativeElement;
  }
}


export declare interface DataTableCellEdit extends Components.DataTableCellEdit {}


@ProxyCmp({
  inputs: ['textId', 'textTitle']
})
@Component({
  selector: 'data-table-cell-selection',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: '<ng-content></ng-content>',
  // eslint-disable-next-line @angular-eslint/no-inputs-metadata-property
  inputs: ['textId', 'textTitle'],
  standalone: false
})
export class DataTableCellSelection {
  protected el: HTMLDataTableCellSelectionElement;
  constructor(c: ChangeDetectorRef, r: ElementRef, protected z: NgZone) {
    c.detach();
    this.el = r.nativeElement;
  }
}


export declare interface DataTableCellSelection extends Components.DataTableCellSelection {}


@ProxyCmp({
  inputs: ['textId', 'textTitle']
})
@Component({
  selector: 'data-table-column-groups',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: '<ng-content></ng-content>',
  // eslint-disable-next-line @angular-eslint/no-inputs-metadata-property
  inputs: ['textId', 'textTitle'],
  standalone: false
})
export class DataTableColumnGroups {
  protected el: HTMLDataTableColumnGroupsElement;
  constructor(c: ChangeDetectorRef, r: ElementRef, protected z: NgZone) {
    c.detach();
    this.el = r.nativeElement;
  }
}


export declare interface DataTableColumnGroups extends Components.DataTableColumnGroups {}


@ProxyCmp({
  inputs: ['textId', 'textTitle']
})
@Component({
  selector: 'data-table-column-reorder',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: '<ng-content></ng-content>',
  // eslint-disable-next-line @angular-eslint/no-inputs-metadata-property
  inputs: ['textId', 'textTitle'],
  standalone: false
})
export class DataTableColumnReorder {
  protected el: HTMLDataTableColumnReorderElement;
  constructor(c: ChangeDetectorRef, r: ElementRef, protected z: NgZone) {
    c.detach();
    this.el = r.nativeElement;
  }
}


export declare interface DataTableColumnReorder extends Components.DataTableColumnReorder {}


@ProxyCmp({
  inputs: ['textId', 'textTitle']
})
@Component({
  selector: 'data-table-columns',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: '<ng-content></ng-content>',
  // eslint-disable-next-line @angular-eslint/no-inputs-metadata-property
  inputs: ['textId', 'textTitle'],
  standalone: false
})
export class DataTableColumns {
  protected el: HTMLDataTableColumnsElement;
  constructor(c: ChangeDetectorRef, r: ElementRef, protected z: NgZone) {
    c.detach();
    this.el = r.nativeElement;
  }
}


export declare interface DataTableColumns extends Components.DataTableColumns {}


@ProxyCmp({
  inputs: ['textId', 'textTitle']
})
@Component({
  selector: 'data-table-density',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: '<ng-content></ng-content>',
  // eslint-disable-next-line @angular-eslint/no-inputs-metadata-property
  inputs: ['textId', 'textTitle'],
  standalone: false
})
export class DataTableDensity {
  protected el: HTMLDataTableDensityElement;
  constructor(c: ChangeDetectorRef, r: ElementRef, protected z: NgZone) {
    c.detach();
    this.el = r.nativeElement;
  }
}


export declare interface DataTableDensity extends Components.DataTableDensity {}


@ProxyCmp({
  inputs: ['textId', 'textTitle']
})
@Component({
  selector: 'data-table-edit-states',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: '<ng-content></ng-content>',
  // eslint-disable-next-line @angular-eslint/no-inputs-metadata-property
  inputs: ['textId', 'textTitle'],
  standalone: false
})
export class DataTableEditStates {
  protected el: HTMLDataTableEditStatesElement;
  constructor(c: ChangeDetectorRef, r: ElementRef, protected z: NgZone) {
    c.detach();
    this.el = r.nativeElement;
  }
}


export declare interface DataTableEditStates extends Components.DataTableEditStates {}


@ProxyCmp({
  inputs: ['textId', 'textTitle']
})
@Component({
  selector: 'data-table-expansion',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: '<ng-content></ng-content>',
  // eslint-disable-next-line @angular-eslint/no-inputs-metadata-property
  inputs: ['textId', 'textTitle'],
  standalone: false
})
export class DataTableExpansion {
  protected el: HTMLDataTableExpansionElement;
  constructor(c: ChangeDetectorRef, r: ElementRef, protected z: NgZone) {
    c.detach();
    this.el = r.nativeElement;
  }
}


export declare interface DataTableExpansion extends Components.DataTableExpansion {}


@ProxyCmp({
  inputs: ['textId', 'textTitle']
})
@Component({
  selector: 'data-table-export',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: '<ng-content></ng-content>',
  // eslint-disable-next-line @angular-eslint/no-inputs-metadata-property
  inputs: ['textId', 'textTitle'],
  standalone: false
})
export class DataTableExport {
  protected el: HTMLDataTableExportElement;
  constructor(c: ChangeDetectorRef, r: ElementRef, protected z: NgZone) {
    c.detach();
    this.el = r.nativeElement;
  }
}


export declare interface DataTableExport extends Components.DataTableExport {}


@ProxyCmp({
  inputs: ['textId', 'textTitle']
})
@Component({
  selector: 'data-table-filter-menu',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: '<ng-content></ng-content>',
  // eslint-disable-next-line @angular-eslint/no-inputs-metadata-property
  inputs: ['textId', 'textTitle'],
  standalone: false
})
export class DataTableFilterMenu {
  protected el: HTMLDataTableFilterMenuElement;
  constructor(c: ChangeDetectorRef, r: ElementRef, protected z: NgZone) {
    c.detach();
    this.el = r.nativeElement;
  }
}


export declare interface DataTableFilterMenu extends Components.DataTableFilterMenu {}


@ProxyCmp({
  inputs: ['textId', 'textTitle']
})
@Component({
  selector: 'data-table-filter-operators',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: '<ng-content></ng-content>',
  // eslint-disable-next-line @angular-eslint/no-inputs-metadata-property
  inputs: ['textId', 'textTitle'],
  standalone: false
})
export class DataTableFilterOperators {
  protected el: HTMLDataTableFilterOperatorsElement;
  constructor(c: ChangeDetectorRef, r: ElementRef, protected z: NgZone) {
    c.detach();
    this.el = r.nativeElement;
  }
}


export declare interface DataTableFilterOperators extends Components.DataTableFilterOperators {}


@ProxyCmp({
  inputs: ['textId', 'textTitle']
})
@Component({
  selector: 'data-table-filtering',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: '<ng-content></ng-content>',
  // eslint-disable-next-line @angular-eslint/no-inputs-metadata-property
  inputs: ['textId', 'textTitle'],
  standalone: false
})
export class DataTableFiltering {
  protected el: HTMLDataTableFilteringElement;
  constructor(c: ChangeDetectorRef, r: ElementRef, protected z: NgZone) {
    c.detach();
    this.el = r.nativeElement;
  }
}


export declare interface DataTableFiltering extends Components.DataTableFiltering {}


@ProxyCmp({
  inputs: ['textId', 'textTitle']
})
@Component({
  selector: 'data-table-footer',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: '<ng-content></ng-content>',
  // eslint-disable-next-line @angular-eslint/no-inputs-metadata-property
  inputs: ['textId', 'textTitle'],
  standalone: false
})
export class DataTableFooter {
  protected el: HTMLDataTableFooterElement;
  constructor(c: ChangeDetectorRef, r: ElementRef, protected z: NgZone) {
    c.detach();
    this.el = r.nativeElement;
  }
}


export declare interface DataTableFooter extends Components.DataTableFooter {}


@ProxyCmp({
  inputs: ['textId', 'textTitle']
})
@Component({
  selector: 'data-table-frozen',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: '<ng-content></ng-content>',
  // eslint-disable-next-line @angular-eslint/no-inputs-metadata-property
  inputs: ['textId', 'textTitle'],
  standalone: false
})
export class DataTableFrozen {
  protected el: HTMLDataTableFrozenElement;
  constructor(c: ChangeDetectorRef, r: ElementRef, protected z: NgZone) {
    c.detach();
    this.el = r.nativeElement;
  }
}


export declare interface DataTableFrozen extends Components.DataTableFrozen {}


@ProxyCmp({
  inputs: ['textId', 'textTitle']
})
@Component({
  selector: 'data-table-lazy',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: '<ng-content></ng-content>',
  // eslint-disable-next-line @angular-eslint/no-inputs-metadata-property
  inputs: ['textId', 'textTitle'],
  standalone: false
})
export class DataTableLazy {
  protected el: HTMLDataTableLazyElement;
  constructor(c: ChangeDetectorRef, r: ElementRef, protected z: NgZone) {
    c.detach();
    this.el = r.nativeElement;
  }
}


export declare interface DataTableLazy extends Components.DataTableLazy {}


@ProxyCmp({
  inputs: ['textId', 'textTitle']
})
@Component({
  selector: 'data-table-loading',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: '<ng-content></ng-content>',
  // eslint-disable-next-line @angular-eslint/no-inputs-metadata-property
  inputs: ['textId', 'textTitle'],
  standalone: false
})
export class DataTableLoading {
  protected el: HTMLDataTableLoadingElement;
  constructor(c: ChangeDetectorRef, r: ElementRef, protected z: NgZone) {
    c.detach();
    this.el = r.nativeElement;
  }
}


export declare interface DataTableLoading extends Components.DataTableLoading {}


@ProxyCmp({
  inputs: ['textId', 'textTitle']
})
@Component({
  selector: 'data-table-multi-sort',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: '<ng-content></ng-content>',
  // eslint-disable-next-line @angular-eslint/no-inputs-metadata-property
  inputs: ['textId', 'textTitle'],
  standalone: false
})
export class DataTableMultiSort {
  protected el: HTMLDataTableMultiSortElement;
  constructor(c: ChangeDetectorRef, r: ElementRef, protected z: NgZone) {
    c.detach();
    this.el = r.nativeElement;
  }
}


export declare interface DataTableMultiSort extends Components.DataTableMultiSort {}


@ProxyCmp({
  inputs: ['textId', 'textTitle']
})
@Component({
  selector: 'data-table-pagination',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: '<ng-content></ng-content>',
  // eslint-disable-next-line @angular-eslint/no-inputs-metadata-property
  inputs: ['textId', 'textTitle'],
  standalone: false
})
export class DataTablePagination {
  protected el: HTMLDataTablePaginationElement;
  constructor(c: ChangeDetectorRef, r: ElementRef, protected z: NgZone) {
    c.detach();
    this.el = r.nativeElement;
  }
}


export declare interface DataTablePagination extends Components.DataTablePagination {}


@ProxyCmp({
  inputs: ['textId', 'textTitle']
})
@Component({
  selector: 'data-table-persist',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: '<ng-content></ng-content>',
  // eslint-disable-next-line @angular-eslint/no-inputs-metadata-property
  inputs: ['textId', 'textTitle'],
  standalone: false
})
export class DataTablePersist {
  protected el: HTMLDataTablePersistElement;
  constructor(c: ChangeDetectorRef, r: ElementRef, protected z: NgZone) {
    c.detach();
    this.el = r.nativeElement;
  }
}


export declare interface DataTablePersist extends Components.DataTablePersist {}


@ProxyCmp({
  inputs: ['textId', 'textTitle']
})
@Component({
  selector: 'data-table-range-filters',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: '<ng-content></ng-content>',
  // eslint-disable-next-line @angular-eslint/no-inputs-metadata-property
  inputs: ['textId', 'textTitle'],
  standalone: false
})
export class DataTableRangeFilters {
  protected el: HTMLDataTableRangeFiltersElement;
  constructor(c: ChangeDetectorRef, r: ElementRef, protected z: NgZone) {
    c.detach();
    this.el = r.nativeElement;
  }
}


export declare interface DataTableRangeFilters extends Components.DataTableRangeFilters {}


@ProxyCmp({
  inputs: ['textId', 'textTitle']
})
@Component({
  selector: 'data-table-reorder',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: '<ng-content></ng-content>',
  // eslint-disable-next-line @angular-eslint/no-inputs-metadata-property
  inputs: ['textId', 'textTitle'],
  standalone: false
})
export class DataTableReorder {
  protected el: HTMLDataTableReorderElement;
  constructor(c: ChangeDetectorRef, r: ElementRef, protected z: NgZone) {
    c.detach();
    this.el = r.nativeElement;
  }
}


export declare interface DataTableReorder extends Components.DataTableReorder {}


@ProxyCmp({
  inputs: ['textId', 'textTitle']
})
@Component({
  selector: 'data-table-resize',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: '<ng-content></ng-content>',
  // eslint-disable-next-line @angular-eslint/no-inputs-metadata-property
  inputs: ['textId', 'textTitle'],
  standalone: false
})
export class DataTableResize {
  protected el: HTMLDataTableResizeElement;
  constructor(c: ChangeDetectorRef, r: ElementRef, protected z: NgZone) {
    c.detach();
    this.el = r.nativeElement;
  }
}


export declare interface DataTableResize extends Components.DataTableResize {}


@ProxyCmp({
  inputs: ['textId', 'textTitle']
})
@Component({
  selector: 'data-table-row-edit',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: '<ng-content></ng-content>',
  // eslint-disable-next-line @angular-eslint/no-inputs-metadata-property
  inputs: ['textId', 'textTitle'],
  standalone: false
})
export class DataTableRowEdit {
  protected el: HTMLDataTableRowEditElement;
  constructor(c: ChangeDetectorRef, r: ElementRef, protected z: NgZone) {
    c.detach();
    this.el = r.nativeElement;
  }
}


export declare interface DataTableRowEdit extends Components.DataTableRowEdit {}


@ProxyCmp({
  inputs: ['textId', 'textTitle']
})
@Component({
  selector: 'data-table-row-events',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: '<ng-content></ng-content>',
  // eslint-disable-next-line @angular-eslint/no-inputs-metadata-property
  inputs: ['textId', 'textTitle'],
  standalone: false
})
export class DataTableRowEvents {
  protected el: HTMLDataTableRowEventsElement;
  constructor(c: ChangeDetectorRef, r: ElementRef, protected z: NgZone) {
    c.detach();
    this.el = r.nativeElement;
  }
}


export declare interface DataTableRowEvents extends Components.DataTableRowEvents {}


@ProxyCmp({
  inputs: ['textId', 'textTitle']
})
@Component({
  selector: 'data-table-row-group',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: '<ng-content></ng-content>',
  // eslint-disable-next-line @angular-eslint/no-inputs-metadata-property
  inputs: ['textId', 'textTitle'],
  standalone: false
})
export class DataTableRowGroup {
  protected el: HTMLDataTableRowGroupElement;
  constructor(c: ChangeDetectorRef, r: ElementRef, protected z: NgZone) {
    c.detach();
    this.el = r.nativeElement;
  }
}


export declare interface DataTableRowGroup extends Components.DataTableRowGroup {}


@ProxyCmp({
  inputs: ['textId', 'textTitle']
})
@Component({
  selector: 'data-table-scrollable',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: '<ng-content></ng-content>',
  // eslint-disable-next-line @angular-eslint/no-inputs-metadata-property
  inputs: ['textId', 'textTitle'],
  standalone: false
})
export class DataTableScrollable {
  protected el: HTMLDataTableScrollableElement;
  constructor(c: ChangeDetectorRef, r: ElementRef, protected z: NgZone) {
    c.detach();
    this.el = r.nativeElement;
  }
}


export declare interface DataTableScrollable extends Components.DataTableScrollable {}


@ProxyCmp({
  inputs: ['textId', 'textTitle']
})
@Component({
  selector: 'data-table-select-all',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: '<ng-content></ng-content>',
  // eslint-disable-next-line @angular-eslint/no-inputs-metadata-property
  inputs: ['textId', 'textTitle'],
  standalone: false
})
export class DataTableSelectAll {
  protected el: HTMLDataTableSelectAllElement;
  constructor(c: ChangeDetectorRef, r: ElementRef, protected z: NgZone) {
    c.detach();
    this.el = r.nativeElement;
  }
}


export declare interface DataTableSelectAll extends Components.DataTableSelectAll {}


@ProxyCmp({
  inputs: ['textId', 'textTitle']
})
@Component({
  selector: 'data-table-selection',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: '<ng-content></ng-content>',
  // eslint-disable-next-line @angular-eslint/no-inputs-metadata-property
  inputs: ['textId', 'textTitle'],
  standalone: false
})
export class DataTableSelection {
  protected el: HTMLDataTableSelectionElement;
  constructor(c: ChangeDetectorRef, r: ElementRef, protected z: NgZone) {
    c.detach();
    this.el = r.nativeElement;
  }
}


export declare interface DataTableSelection extends Components.DataTableSelection {}


@ProxyCmp({
  inputs: ['textId', 'textTitle']
})
@Component({
  selector: 'data-table-sorting',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: '<ng-content></ng-content>',
  // eslint-disable-next-line @angular-eslint/no-inputs-metadata-property
  inputs: ['textId', 'textTitle'],
  standalone: false
})
export class DataTableSorting {
  protected el: HTMLDataTableSortingElement;
  constructor(c: ChangeDetectorRef, r: ElementRef, protected z: NgZone) {
    c.detach();
    this.el = r.nativeElement;
  }
}


export declare interface DataTableSorting extends Components.DataTableSorting {}


@ProxyCmp({
  inputs: ['textId', 'textTitle']
})
@Component({
  selector: 'data-table-templates',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: '<ng-content></ng-content>',
  // eslint-disable-next-line @angular-eslint/no-inputs-metadata-property
  inputs: ['textId', 'textTitle'],
  standalone: false
})
export class DataTableTemplates {
  protected el: HTMLDataTableTemplatesElement;
  constructor(c: ChangeDetectorRef, r: ElementRef, protected z: NgZone) {
    c.detach();
    this.el = r.nativeElement;
  }
}


export declare interface DataTableTemplates extends Components.DataTableTemplates {}


@ProxyCmp({
  inputs: ['textId', 'textTitle']
})
@Component({
  selector: 'data-table-virtual',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: '<ng-content></ng-content>',
  // eslint-disable-next-line @angular-eslint/no-inputs-metadata-property
  inputs: ['textId', 'textTitle'],
  standalone: false
})
export class DataTableVirtual {
  protected el: HTMLDataTableVirtualElement;
  constructor(c: ChangeDetectorRef, r: ElementRef, protected z: NgZone) {
    c.detach();
    this.el = r.nativeElement;
  }
}


export declare interface DataTableVirtual extends Components.DataTableVirtual {}


@ProxyCmp({
  inputs: ['textId', 'textTitle']
})
@Component({
  selector: 'data-table-virtual-lazy',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: '<ng-content></ng-content>',
  // eslint-disable-next-line @angular-eslint/no-inputs-metadata-property
  inputs: ['textId', 'textTitle'],
  standalone: false
})
export class DataTableVirtualLazy {
  protected el: HTMLDataTableVirtualLazyElement;
  constructor(c: ChangeDetectorRef, r: ElementRef, protected z: NgZone) {
    c.detach();
    this.el = r.nativeElement;
  }
}


export declare interface DataTableVirtualLazy extends Components.DataTableVirtualLazy {}


@ProxyCmp({
  inputs: ['textId', 'textTitle']
})
@Component({
  selector: 'date-picker-basic',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: '<ng-content></ng-content>',
  // eslint-disable-next-line @angular-eslint/no-inputs-metadata-property
  inputs: ['textId', 'textTitle'],
  standalone: false
})
export class DatePickerBasic {
  protected el: HTMLDatePickerBasicElement;
  constructor(c: ChangeDetectorRef, r: ElementRef, protected z: NgZone) {
    c.detach();
    this.el = r.nativeElement;
  }
}


export declare interface DatePickerBasic extends Components.DatePickerBasic {}


@ProxyCmp({
  inputs: ['textId', 'textTitle']
})
@Component({
  selector: 'date-picker-disabled',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: '<ng-content></ng-content>',
  // eslint-disable-next-line @angular-eslint/no-inputs-metadata-property
  inputs: ['textId', 'textTitle'],
  standalone: false
})
export class DatePickerDisabled {
  protected el: HTMLDatePickerDisabledElement;
  constructor(c: ChangeDetectorRef, r: ElementRef, protected z: NgZone) {
    c.detach();
    this.el = r.nativeElement;
  }
}


export declare interface DatePickerDisabled extends Components.DatePickerDisabled {}


@ProxyCmp({
  inputs: ['textId', 'textTitle']
})
@Component({
  selector: 'date-picker-footer',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: '<ng-content></ng-content>',
  // eslint-disable-next-line @angular-eslint/no-inputs-metadata-property
  inputs: ['textId', 'textTitle'],
  standalone: false
})
export class DatePickerFooter {
  protected el: HTMLDatePickerFooterElement;
  constructor(c: ChangeDetectorRef, r: ElementRef, protected z: NgZone) {
    c.detach();
    this.el = r.nativeElement;
  }
}


export declare interface DatePickerFooter extends Components.DatePickerFooter {}


@ProxyCmp({
  inputs: ['textId', 'textTitle']
})
@Component({
  selector: 'date-picker-locale',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: '<ng-content></ng-content>',
  // eslint-disable-next-line @angular-eslint/no-inputs-metadata-property
  inputs: ['textId', 'textTitle'],
  standalone: false
})
export class DatePickerLocale {
  protected el: HTMLDatePickerLocaleElement;
  constructor(c: ChangeDetectorRef, r: ElementRef, protected z: NgZone) {
    c.detach();
    this.el = r.nativeElement;
  }
}


export declare interface DatePickerLocale extends Components.DatePickerLocale {}


@ProxyCmp({
  inputs: ['textId', 'textTitle']
})
@Component({
  selector: 'date-picker-minmax',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: '<ng-content></ng-content>',
  // eslint-disable-next-line @angular-eslint/no-inputs-metadata-property
  inputs: ['textId', 'textTitle'],
  standalone: false
})
export class DatePickerMinmax {
  protected el: HTMLDatePickerMinmaxElement;
  constructor(c: ChangeDetectorRef, r: ElementRef, protected z: NgZone) {
    c.detach();
    this.el = r.nativeElement;
  }
}


export declare interface DatePickerMinmax extends Components.DatePickerMinmax {}


@ProxyCmp({
  inputs: ['textId', 'textTitle']
})
@Component({
  selector: 'date-picker-p0-demo',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: '<ng-content></ng-content>',
  // eslint-disable-next-line @angular-eslint/no-inputs-metadata-property
  inputs: ['textId', 'textTitle'],
  standalone: false
})
export class DatePickerP0Demo {
  protected el: HTMLDatePickerP0DemoElement;
  constructor(c: ChangeDetectorRef, r: ElementRef, protected z: NgZone) {
    c.detach();
    this.el = r.nativeElement;
  }
}


export declare interface DatePickerP0Demo extends Components.DatePickerP0Demo {}


@ProxyCmp({
  inputs: ['textId', 'textTitle']
})
@Component({
  selector: 'date-picker-p1-demo',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: '<ng-content></ng-content>',
  // eslint-disable-next-line @angular-eslint/no-inputs-metadata-property
  inputs: ['textId', 'textTitle'],
  standalone: false
})
export class DatePickerP1Demo {
  protected el: HTMLDatePickerP1DemoElement;
  constructor(c: ChangeDetectorRef, r: ElementRef, protected z: NgZone) {
    c.detach();
    this.el = r.nativeElement;
  }
}


export declare interface DatePickerP1Demo extends Components.DatePickerP1Demo {}


@ProxyCmp({
  inputs: ['textId', 'textTitle']
})
@Component({
  selector: 'date-picker-range',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: '<ng-content></ng-content>',
  // eslint-disable-next-line @angular-eslint/no-inputs-metadata-property
  inputs: ['textId', 'textTitle'],
  standalone: false
})
export class DatePickerRange {
  protected el: HTMLDatePickerRangeElement;
  constructor(c: ChangeDetectorRef, r: ElementRef, protected z: NgZone) {
    c.detach();
    this.el = r.nativeElement;
  }
}


export declare interface DatePickerRange extends Components.DatePickerRange {}


@ProxyCmp({
})
@Component({
  selector: 'dialog-basic',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: '<ng-content></ng-content>',
  // eslint-disable-next-line @angular-eslint/no-inputs-metadata-property
  inputs: [],
  standalone: false
})
export class DialogBasic {
  protected el: HTMLDialogBasicElement;
  constructor(c: ChangeDetectorRef, r: ElementRef, protected z: NgZone) {
    c.detach();
    this.el = r.nativeElement;
  }
}


export declare interface DialogBasic extends Components.DialogBasic {}


@ProxyCmp({
  inputs: ['textId']
})
@Component({
  selector: 'dialog-examples',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: '<ng-content></ng-content>',
  // eslint-disable-next-line @angular-eslint/no-inputs-metadata-property
  inputs: ['textId'],
  standalone: false
})
export class DialogExamples {
  protected el: HTMLDialogExamplesElement;
  constructor(c: ChangeDetectorRef, r: ElementRef, protected z: NgZone) {
    c.detach();
    this.el = r.nativeElement;
  }
}


export declare interface DialogExamples extends Components.DialogExamples {}


@ProxyCmp({
  inputs: ['textId', 'textTitle']
})
@Component({
  selector: 'dialog-mobile',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: '<ng-content></ng-content>',
  // eslint-disable-next-line @angular-eslint/no-inputs-metadata-property
  inputs: ['textId', 'textTitle'],
  standalone: false
})
export class DialogMobile {
  protected el: HTMLDialogMobileElement;
  constructor(c: ChangeDetectorRef, r: ElementRef, protected z: NgZone) {
    c.detach();
    this.el = r.nativeElement;
  }
}


export declare interface DialogMobile extends Components.DialogMobile {}


@ProxyCmp({
})
@Component({
  selector: 'dialog-positions',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: '<ng-content></ng-content>',
  // eslint-disable-next-line @angular-eslint/no-inputs-metadata-property
  inputs: [],
  standalone: false
})
export class DialogPositions {
  protected el: HTMLDialogPositionsElement;
  constructor(c: ChangeDetectorRef, r: ElementRef, protected z: NgZone) {
    c.detach();
    this.el = r.nativeElement;
  }
}


export declare interface DialogPositions extends Components.DialogPositions {}


@ProxyCmp({
})
@Component({
  selector: 'drawer-basic',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: '<ng-content></ng-content>',
  // eslint-disable-next-line @angular-eslint/no-inputs-metadata-property
  inputs: [],
  standalone: false
})
export class DrawerBasic {
  protected el: HTMLDrawerBasicElement;
  constructor(c: ChangeDetectorRef, r: ElementRef, protected z: NgZone) {
    c.detach();
    this.el = r.nativeElement;
  }
}


export declare interface DrawerBasic extends Components.DrawerBasic {}


@ProxyCmp({
  inputs: ['textId']
})
@Component({
  selector: 'drawer-examples',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: '<ng-content></ng-content>',
  // eslint-disable-next-line @angular-eslint/no-inputs-metadata-property
  inputs: ['textId'],
  standalone: false
})
export class DrawerExamples {
  protected el: HTMLDrawerExamplesElement;
  constructor(c: ChangeDetectorRef, r: ElementRef, protected z: NgZone) {
    c.detach();
    this.el = r.nativeElement;
  }
}


export declare interface DrawerExamples extends Components.DrawerExamples {}


@ProxyCmp({
})
@Component({
  selector: 'drawer-positions',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: '<ng-content></ng-content>',
  // eslint-disable-next-line @angular-eslint/no-inputs-metadata-property
  inputs: [],
  standalone: false
})
export class DrawerPositions {
  protected el: HTMLDrawerPositionsElement;
  constructor(c: ChangeDetectorRef, r: ElementRef, protected z: NgZone) {
    c.detach();
    this.el = r.nativeElement;
  }
}


export declare interface DrawerPositions extends Components.DrawerPositions {}


@ProxyCmp({
  inputs: ['textId', 'textTitle']
})
@Component({
  selector: 'dropdown-basic',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: '<ng-content></ng-content>',
  // eslint-disable-next-line @angular-eslint/no-inputs-metadata-property
  inputs: ['textId', 'textTitle'],
  standalone: false
})
export class DropdownBasic {
  protected el: HTMLDropdownBasicElement;
  constructor(c: ChangeDetectorRef, r: ElementRef, protected z: NgZone) {
    c.detach();
    this.el = r.nativeElement;
  }
}


export declare interface DropdownBasic extends Components.DropdownBasic {}


@ProxyCmp({
  inputs: ['textId', 'textTitle']
})
@Component({
  selector: 'dropdown-disabled',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: '<ng-content></ng-content>',
  // eslint-disable-next-line @angular-eslint/no-inputs-metadata-property
  inputs: ['textId', 'textTitle'],
  standalone: false
})
export class DropdownDisabled {
  protected el: HTMLDropdownDisabledElement;
  constructor(c: ChangeDetectorRef, r: ElementRef, protected z: NgZone) {
    c.detach();
    this.el = r.nativeElement;
  }
}


export declare interface DropdownDisabled extends Components.DropdownDisabled {}


@ProxyCmp({
  inputs: ['textId', 'textTitle']
})
@Component({
  selector: 'dropdown-filter',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: '<ng-content></ng-content>',
  // eslint-disable-next-line @angular-eslint/no-inputs-metadata-property
  inputs: ['textId', 'textTitle'],
  standalone: false
})
export class DropdownFilter {
  protected el: HTMLDropdownFilterElement;
  constructor(c: ChangeDetectorRef, r: ElementRef, protected z: NgZone) {
    c.detach();
    this.el = r.nativeElement;
  }
}


export declare interface DropdownFilter extends Components.DropdownFilter {}


@ProxyCmp({
  inputs: ['textId', 'textTitle']
})
@Component({
  selector: 'dropdown-mobile',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: '<ng-content></ng-content>',
  // eslint-disable-next-line @angular-eslint/no-inputs-metadata-property
  inputs: ['textId', 'textTitle'],
  standalone: false
})
export class DropdownMobile {
  protected el: HTMLDropdownMobileElement;
  constructor(c: ChangeDetectorRef, r: ElementRef, protected z: NgZone) {
    c.detach();
    this.el = r.nativeElement;
  }
}


export declare interface DropdownMobile extends Components.DropdownMobile {}


@ProxyCmp({
  inputs: ['textId', 'textTitle']
})
@Component({
  selector: 'dropdown-template',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: '<ng-content></ng-content>',
  // eslint-disable-next-line @angular-eslint/no-inputs-metadata-property
  inputs: ['textId', 'textTitle'],
  standalone: false
})
export class DropdownTemplate {
  protected el: HTMLDropdownTemplateElement;
  constructor(c: ChangeDetectorRef, r: ElementRef, protected z: NgZone) {
    c.detach();
    this.el = r.nativeElement;
  }
}


export declare interface DropdownTemplate extends Components.DropdownTemplate {}


@ProxyCmp({
  inputs: ['textId', 'textTitle']
})
@Component({
  selector: 'dropdown-virtual-scroll',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: '<ng-content></ng-content>',
  // eslint-disable-next-line @angular-eslint/no-inputs-metadata-property
  inputs: ['textId', 'textTitle'],
  standalone: false
})
export class DropdownVirtualScroll {
  protected el: HTMLDropdownVirtualScrollElement;
  constructor(c: ChangeDetectorRef, r: ElementRef, protected z: NgZone) {
    c.detach();
    this.el = r.nativeElement;
  }
}


export declare interface DropdownVirtualScroll extends Components.DropdownVirtualScroll {}


@ProxyCmp({
  inputs: ['textId', 'textTitle']
})
@Component({
  selector: 'form-validation-demo',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: '<ng-content></ng-content>',
  // eslint-disable-next-line @angular-eslint/no-inputs-metadata-property
  inputs: ['textId', 'textTitle'],
  standalone: false
})
export class FormValidationDemo {
  protected el: HTMLFormValidationDemoElement;
  constructor(c: ChangeDetectorRef, r: ElementRef, protected z: NgZone) {
    c.detach();
    this.el = r.nativeElement;
  }
}


export declare interface FormValidationDemo extends Components.FormValidationDemo {}


@ProxyCmp({
  inputs: ['textId', 'textTitle']
})
@Component({
  selector: 'input-number-buttons',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: '<ng-content></ng-content>',
  // eslint-disable-next-line @angular-eslint/no-inputs-metadata-property
  inputs: ['textId', 'textTitle'],
  standalone: false
})
export class InputNumberButtons {
  protected el: HTMLInputNumberButtonsElement;
  constructor(c: ChangeDetectorRef, r: ElementRef, protected z: NgZone) {
    c.detach();
    this.el = r.nativeElement;
  }
}


export declare interface InputNumberButtons extends Components.InputNumberButtons {}


@ProxyCmp({
  inputs: ['textId', 'textTitle']
})
@Component({
  selector: 'input-number-currency',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: '<ng-content></ng-content>',
  // eslint-disable-next-line @angular-eslint/no-inputs-metadata-property
  inputs: ['textId', 'textTitle'],
  standalone: false
})
export class InputNumberCurrency {
  protected el: HTMLInputNumberCurrencyElement;
  constructor(c: ChangeDetectorRef, r: ElementRef, protected z: NgZone) {
    c.detach();
    this.el = r.nativeElement;
  }
}


export declare interface InputNumberCurrency extends Components.InputNumberCurrency {}


@ProxyCmp({
  inputs: ['textId', 'textTitle']
})
@Component({
  selector: 'input-number-disabled',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: '<ng-content></ng-content>',
  // eslint-disable-next-line @angular-eslint/no-inputs-metadata-property
  inputs: ['textId', 'textTitle'],
  standalone: false
})
export class InputNumberDisabled {
  protected el: HTMLInputNumberDisabledElement;
  constructor(c: ChangeDetectorRef, r: ElementRef, protected z: NgZone) {
    c.detach();
    this.el = r.nativeElement;
  }
}


export declare interface InputNumberDisabled extends Components.InputNumberDisabled {}


@ProxyCmp({
  inputs: ['textId', 'textTitle']
})
@Component({
  selector: 'input-number-float-label',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: '<ng-content></ng-content>',
  // eslint-disable-next-line @angular-eslint/no-inputs-metadata-property
  inputs: ['textId', 'textTitle'],
  standalone: false
})
export class InputNumberFloatLabel {
  protected el: HTMLInputNumberFloatLabelElement;
  constructor(c: ChangeDetectorRef, r: ElementRef, protected z: NgZone) {
    c.detach();
    this.el = r.nativeElement;
  }
}


export declare interface InputNumberFloatLabel extends Components.InputNumberFloatLabel {}


@ProxyCmp({
  inputs: ['textId', 'textTitle']
})
@Component({
  selector: 'input-number-locale',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: '<ng-content></ng-content>',
  // eslint-disable-next-line @angular-eslint/no-inputs-metadata-property
  inputs: ['textId', 'textTitle'],
  standalone: false
})
export class InputNumberLocale {
  protected el: HTMLInputNumberLocaleElement;
  constructor(c: ChangeDetectorRef, r: ElementRef, protected z: NgZone) {
    c.detach();
    this.el = r.nativeElement;
  }
}


export declare interface InputNumberLocale extends Components.InputNumberLocale {}


@ProxyCmp({
  inputs: ['textId', 'textTitle']
})
@Component({
  selector: 'input-number-numeral',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: '<ng-content></ng-content>',
  // eslint-disable-next-line @angular-eslint/no-inputs-metadata-property
  inputs: ['textId', 'textTitle'],
  standalone: false
})
export class InputNumberNumeral {
  protected el: HTMLInputNumberNumeralElement;
  constructor(c: ChangeDetectorRef, r: ElementRef, protected z: NgZone) {
    c.detach();
    this.el = r.nativeElement;
  }
}


export declare interface InputNumberNumeral extends Components.InputNumberNumeral {}


@ProxyCmp({
  inputs: ['textId', 'textTitle']
})
@Component({
  selector: 'input-number-prefix-and-suffix',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: '<ng-content></ng-content>',
  // eslint-disable-next-line @angular-eslint/no-inputs-metadata-property
  inputs: ['textId', 'textTitle'],
  standalone: false
})
export class InputNumberPrefixAndSuffix {
  protected el: HTMLInputNumberPrefixAndSuffixElement;
  constructor(c: ChangeDetectorRef, r: ElementRef, protected z: NgZone) {
    c.detach();
    this.el = r.nativeElement;
  }
}


export declare interface InputNumberPrefixAndSuffix extends Components.InputNumberPrefixAndSuffix {}


@ProxyCmp({
  inputs: ['textId', 'textTitle']
})
@Component({
  selector: 'input-number-vertical',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: '<ng-content></ng-content>',
  // eslint-disable-next-line @angular-eslint/no-inputs-metadata-property
  inputs: ['textId', 'textTitle'],
  standalone: false
})
export class InputNumberVertical {
  protected el: HTMLInputNumberVerticalElement;
  constructor(c: ChangeDetectorRef, r: ElementRef, protected z: NgZone) {
    c.detach();
    this.el = r.nativeElement;
  }
}


export declare interface InputNumberVertical extends Components.InputNumberVertical {}


@ProxyCmp({
  inputs: ['textId', 'textTitle']
})
@Component({
  selector: 'input-switch-basic',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: '<ng-content></ng-content>',
  // eslint-disable-next-line @angular-eslint/no-inputs-metadata-property
  inputs: ['textId', 'textTitle'],
  standalone: false
})
export class InputSwitchBasic {
  protected el: HTMLInputSwitchBasicElement;
  constructor(c: ChangeDetectorRef, r: ElementRef, protected z: NgZone) {
    c.detach();
    this.el = r.nativeElement;
  }
}


export declare interface InputSwitchBasic extends Components.InputSwitchBasic {}


@ProxyCmp({
  inputs: ['textId', 'textTitle']
})
@Component({
  selector: 'input-switch-disabled',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: '<ng-content></ng-content>',
  // eslint-disable-next-line @angular-eslint/no-inputs-metadata-property
  inputs: ['textId', 'textTitle'],
  standalone: false
})
export class InputSwitchDisabled {
  protected el: HTMLInputSwitchDisabledElement;
  constructor(c: ChangeDetectorRef, r: ElementRef, protected z: NgZone) {
    c.detach();
    this.el = r.nativeElement;
  }
}


export declare interface InputSwitchDisabled extends Components.InputSwitchDisabled {}


@ProxyCmp({
  inputs: ['textId', 'textTitle']
})
@Component({
  selector: 'input-switch-preselection',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: '<ng-content></ng-content>',
  // eslint-disable-next-line @angular-eslint/no-inputs-metadata-property
  inputs: ['textId', 'textTitle'],
  standalone: false
})
export class InputSwitchPreselection {
  protected el: HTMLInputSwitchPreselectionElement;
  constructor(c: ChangeDetectorRef, r: ElementRef, protected z: NgZone) {
    c.detach();
    this.el = r.nativeElement;
  }
}


export declare interface InputSwitchPreselection extends Components.InputSwitchPreselection {}


@ProxyCmp({
  inputs: ['textId', 'textTitle']
})
@Component({
  selector: 'input-text-basic',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: '<ng-content></ng-content>',
  // eslint-disable-next-line @angular-eslint/no-inputs-metadata-property
  inputs: ['textId', 'textTitle'],
  standalone: false
})
export class InputTextBasic {
  protected el: HTMLInputTextBasicElement;
  constructor(c: ChangeDetectorRef, r: ElementRef, protected z: NgZone) {
    c.detach();
    this.el = r.nativeElement;
  }
}


export declare interface InputTextBasic extends Components.InputTextBasic {}


@ProxyCmp({
  inputs: ['textId', 'textTitle']
})
@Component({
  selector: 'input-text-disabled',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: '<ng-content></ng-content>',
  // eslint-disable-next-line @angular-eslint/no-inputs-metadata-property
  inputs: ['textId', 'textTitle'],
  standalone: false
})
export class InputTextDisabled {
  protected el: HTMLInputTextDisabledElement;
  constructor(c: ChangeDetectorRef, r: ElementRef, protected z: NgZone) {
    c.detach();
    this.el = r.nativeElement;
  }
}


export declare interface InputTextDisabled extends Components.InputTextDisabled {}


@ProxyCmp({
  inputs: ['textId', 'textTitle']
})
@Component({
  selector: 'input-text-float-label',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: '<ng-content></ng-content>',
  // eslint-disable-next-line @angular-eslint/no-inputs-metadata-property
  inputs: ['textId', 'textTitle'],
  standalone: false
})
export class InputTextFloatLabel {
  protected el: HTMLInputTextFloatLabelElement;
  constructor(c: ChangeDetectorRef, r: ElementRef, protected z: NgZone) {
    c.detach();
    this.el = r.nativeElement;
  }
}


export declare interface InputTextFloatLabel extends Components.InputTextFloatLabel {}


@ProxyCmp({
  inputs: ['textId', 'textTitle']
})
@Component({
  selector: 'input-text-icons',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: '<ng-content></ng-content>',
  // eslint-disable-next-line @angular-eslint/no-inputs-metadata-property
  inputs: ['textId', 'textTitle'],
  standalone: false
})
export class InputTextIcons {
  protected el: HTMLInputTextIconsElement;
  constructor(c: ChangeDetectorRef, r: ElementRef, protected z: NgZone) {
    c.detach();
    this.el = r.nativeElement;
  }
}


export declare interface InputTextIcons extends Components.InputTextIcons {}


@ProxyCmp({
  inputs: ['textId', 'textTitle']
})
@Component({
  selector: 'input-text-mobile',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: '<ng-content></ng-content>',
  // eslint-disable-next-line @angular-eslint/no-inputs-metadata-property
  inputs: ['textId', 'textTitle'],
  standalone: false
})
export class InputTextMobile {
  protected el: HTMLInputTextMobileElement;
  constructor(c: ChangeDetectorRef, r: ElementRef, protected z: NgZone) {
    c.detach();
    this.el = r.nativeElement;
  }
}


export declare interface InputTextMobile extends Components.InputTextMobile {}


@ProxyCmp({
  inputs: ['textId', 'textTitle']
})
@Component({
  selector: 'input-textarea-auto-resize',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: '<ng-content></ng-content>',
  // eslint-disable-next-line @angular-eslint/no-inputs-metadata-property
  inputs: ['textId', 'textTitle'],
  standalone: false
})
export class InputTextareaAutoResize {
  protected el: HTMLInputTextareaAutoResizeElement;
  constructor(c: ChangeDetectorRef, r: ElementRef, protected z: NgZone) {
    c.detach();
    this.el = r.nativeElement;
  }
}


export declare interface InputTextareaAutoResize extends Components.InputTextareaAutoResize {}


@ProxyCmp({
  inputs: ['textId', 'textTitle']
})
@Component({
  selector: 'input-textarea-basic',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: '<ng-content></ng-content>',
  // eslint-disable-next-line @angular-eslint/no-inputs-metadata-property
  inputs: ['textId', 'textTitle'],
  standalone: false
})
export class InputTextareaBasic {
  protected el: HTMLInputTextareaBasicElement;
  constructor(c: ChangeDetectorRef, r: ElementRef, protected z: NgZone) {
    c.detach();
    this.el = r.nativeElement;
  }
}


export declare interface InputTextareaBasic extends Components.InputTextareaBasic {}


@ProxyCmp({
  inputs: ['textId', 'textTitle']
})
@Component({
  selector: 'input-textarea-disabled',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: '<ng-content></ng-content>',
  // eslint-disable-next-line @angular-eslint/no-inputs-metadata-property
  inputs: ['textId', 'textTitle'],
  standalone: false
})
export class InputTextareaDisabled {
  protected el: HTMLInputTextareaDisabledElement;
  constructor(c: ChangeDetectorRef, r: ElementRef, protected z: NgZone) {
    c.detach();
    this.el = r.nativeElement;
  }
}


export declare interface InputTextareaDisabled extends Components.InputTextareaDisabled {}


@ProxyCmp({
  inputs: ['textId', 'textTitle']
})
@Component({
  selector: 'input-textarea-float-label',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: '<ng-content></ng-content>',
  // eslint-disable-next-line @angular-eslint/no-inputs-metadata-property
  inputs: ['textId', 'textTitle'],
  standalone: false
})
export class InputTextareaFloatLabel {
  protected el: HTMLInputTextareaFloatLabelElement;
  constructor(c: ChangeDetectorRef, r: ElementRef, protected z: NgZone) {
    c.detach();
    this.el = r.nativeElement;
  }
}


export declare interface InputTextareaFloatLabel extends Components.InputTextareaFloatLabel {}


@ProxyCmp({
  inputs: ['textId', 'textTitle']
})
@Component({
  selector: 'input-textarea-mobile',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: '<ng-content></ng-content>',
  // eslint-disable-next-line @angular-eslint/no-inputs-metadata-property
  inputs: ['textId', 'textTitle'],
  standalone: false
})
export class InputTextareaMobile {
  protected el: HTMLInputTextareaMobileElement;
  constructor(c: ChangeDetectorRef, r: ElementRef, protected z: NgZone) {
    c.detach();
    this.el = r.nativeElement;
  }
}


export declare interface InputTextareaMobile extends Components.InputTextareaMobile {}


@ProxyCmp({
  inputs: ['textId', 'textTitle']
})
@Component({
  selector: 'listbox-basic',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: '<ng-content></ng-content>',
  // eslint-disable-next-line @angular-eslint/no-inputs-metadata-property
  inputs: ['textId', 'textTitle'],
  standalone: false
})
export class ListboxBasic {
  protected el: HTMLListboxBasicElement;
  constructor(c: ChangeDetectorRef, r: ElementRef, protected z: NgZone) {
    c.detach();
    this.el = r.nativeElement;
  }
}


export declare interface ListboxBasic extends Components.ListboxBasic {}


@ProxyCmp({
  inputs: ['textId', 'textTitle']
})
@Component({
  selector: 'listbox-disabled',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: '<ng-content></ng-content>',
  // eslint-disable-next-line @angular-eslint/no-inputs-metadata-property
  inputs: ['textId', 'textTitle'],
  standalone: false
})
export class ListboxDisabled {
  protected el: HTMLListboxDisabledElement;
  constructor(c: ChangeDetectorRef, r: ElementRef, protected z: NgZone) {
    c.detach();
    this.el = r.nativeElement;
  }
}


export declare interface ListboxDisabled extends Components.ListboxDisabled {}


@ProxyCmp({
  inputs: ['textId', 'textTitle']
})
@Component({
  selector: 'listbox-filter',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: '<ng-content></ng-content>',
  // eslint-disable-next-line @angular-eslint/no-inputs-metadata-property
  inputs: ['textId', 'textTitle'],
  standalone: false
})
export class ListboxFilter {
  protected el: HTMLListboxFilterElement;
  constructor(c: ChangeDetectorRef, r: ElementRef, protected z: NgZone) {
    c.detach();
    this.el = r.nativeElement;
  }
}


export declare interface ListboxFilter extends Components.ListboxFilter {}


@ProxyCmp({
  inputs: ['textId', 'textTitle']
})
@Component({
  selector: 'listbox-grouping',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: '<ng-content></ng-content>',
  // eslint-disable-next-line @angular-eslint/no-inputs-metadata-property
  inputs: ['textId', 'textTitle'],
  standalone: false
})
export class ListboxGrouping {
  protected el: HTMLListboxGroupingElement;
  constructor(c: ChangeDetectorRef, r: ElementRef, protected z: NgZone) {
    c.detach();
    this.el = r.nativeElement;
  }
}


export declare interface ListboxGrouping extends Components.ListboxGrouping {}


@ProxyCmp({
  inputs: ['textId', 'textTitle']
})
@Component({
  selector: 'listbox-multiple',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: '<ng-content></ng-content>',
  // eslint-disable-next-line @angular-eslint/no-inputs-metadata-property
  inputs: ['textId', 'textTitle'],
  standalone: false
})
export class ListboxMultiple {
  protected el: HTMLListboxMultipleElement;
  constructor(c: ChangeDetectorRef, r: ElementRef, protected z: NgZone) {
    c.detach();
    this.el = r.nativeElement;
  }
}


export declare interface ListboxMultiple extends Components.ListboxMultiple {}


@ProxyCmp({
  inputs: ['textId', 'textTitle']
})
@Component({
  selector: 'listbox-template',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: '<ng-content></ng-content>',
  // eslint-disable-next-line @angular-eslint/no-inputs-metadata-property
  inputs: ['textId', 'textTitle'],
  standalone: false
})
export class ListboxTemplate {
  protected el: HTMLListboxTemplateElement;
  constructor(c: ChangeDetectorRef, r: ElementRef, protected z: NgZone) {
    c.detach();
    this.el = r.nativeElement;
  }
}


export declare interface ListboxTemplate extends Components.ListboxTemplate {}


@ProxyCmp({
  inputs: ['textId', 'textTitle']
})
@Component({
  selector: 'listbox-virtual-scroll',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: '<ng-content></ng-content>',
  // eslint-disable-next-line @angular-eslint/no-inputs-metadata-property
  inputs: ['textId', 'textTitle'],
  standalone: false
})
export class ListboxVirtualScroll {
  protected el: HTMLListboxVirtualScrollElement;
  constructor(c: ChangeDetectorRef, r: ElementRef, protected z: NgZone) {
    c.detach();
    this.el = r.nativeElement;
  }
}


export declare interface ListboxVirtualScroll extends Components.ListboxVirtualScroll {}


@ProxyCmp({
})
@Component({
  selector: 'menu-basic',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: '<ng-content></ng-content>',
  // eslint-disable-next-line @angular-eslint/no-inputs-metadata-property
  inputs: [],
  standalone: false
})
export class MenuBasic {
  protected el: HTMLMenuBasicElement;
  constructor(c: ChangeDetectorRef, r: ElementRef, protected z: NgZone) {
    c.detach();
    this.el = r.nativeElement;
  }
}


export declare interface MenuBasic extends Components.MenuBasic {}


@ProxyCmp({
  inputs: ['textId']
})
@Component({
  selector: 'menu-examples',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: '<ng-content></ng-content>',
  // eslint-disable-next-line @angular-eslint/no-inputs-metadata-property
  inputs: ['textId'],
  standalone: false
})
export class MenuExamples {
  protected el: HTMLMenuExamplesElement;
  constructor(c: ChangeDetectorRef, r: ElementRef, protected z: NgZone) {
    c.detach();
    this.el = r.nativeElement;
  }
}


export declare interface MenuExamples extends Components.MenuExamples {}


@ProxyCmp({
})
@Component({
  selector: 'menu-nested',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: '<ng-content></ng-content>',
  // eslint-disable-next-line @angular-eslint/no-inputs-metadata-property
  inputs: [],
  standalone: false
})
export class MenuNested {
  protected el: HTMLMenuNestedElement;
  constructor(c: ChangeDetectorRef, r: ElementRef, protected z: NgZone) {
    c.detach();
    this.el = r.nativeElement;
  }
}


export declare interface MenuNested extends Components.MenuNested {}


@ProxyCmp({
})
@Component({
  selector: 'menubar-basic',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: '<ng-content></ng-content>',
  // eslint-disable-next-line @angular-eslint/no-inputs-metadata-property
  inputs: [],
  standalone: false
})
export class MenubarBasic {
  protected el: HTMLMenubarBasicElement;
  constructor(c: ChangeDetectorRef, r: ElementRef, protected z: NgZone) {
    c.detach();
    this.el = r.nativeElement;
  }
}


export declare interface MenubarBasic extends Components.MenubarBasic {}


@ProxyCmp({
})
@Component({
  selector: 'menubar-commands',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: '<ng-content></ng-content>',
  // eslint-disable-next-line @angular-eslint/no-inputs-metadata-property
  inputs: [],
  standalone: false
})
export class MenubarCommands {
  protected el: HTMLMenubarCommandsElement;
  constructor(c: ChangeDetectorRef, r: ElementRef, protected z: NgZone) {
    c.detach();
    this.el = r.nativeElement;
  }
}


export declare interface MenubarCommands extends Components.MenubarCommands {}


@ProxyCmp({
  inputs: ['textId']
})
@Component({
  selector: 'menubar-examples',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: '<ng-content></ng-content>',
  // eslint-disable-next-line @angular-eslint/no-inputs-metadata-property
  inputs: ['textId'],
  standalone: false
})
export class MenubarExamples {
  protected el: HTMLMenubarExamplesElement;
  constructor(c: ChangeDetectorRef, r: ElementRef, protected z: NgZone) {
    c.detach();
    this.el = r.nativeElement;
  }
}


export declare interface MenubarExamples extends Components.MenubarExamples {}


@ProxyCmp({
  inputs: ['textId', 'textTitle']
})
@Component({
  selector: 'ms-basic',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: '<ng-content></ng-content>',
  // eslint-disable-next-line @angular-eslint/no-inputs-metadata-property
  inputs: ['textId', 'textTitle'],
  standalone: false
})
export class MsBasic {
  protected el: HTMLMsBasicElement;
  constructor(c: ChangeDetectorRef, r: ElementRef, protected z: NgZone) {
    c.detach();
    this.el = r.nativeElement;
  }
}


export declare interface MsBasic extends Components.MsBasic {}


@ProxyCmp({
  inputs: ['textId', 'textTitle']
})
@Component({
  selector: 'ms-chips',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: '<ng-content></ng-content>',
  // eslint-disable-next-line @angular-eslint/no-inputs-metadata-property
  inputs: ['textId', 'textTitle'],
  standalone: false
})
export class MsChips {
  protected el: HTMLMsChipsElement;
  constructor(c: ChangeDetectorRef, r: ElementRef, protected z: NgZone) {
    c.detach();
    this.el = r.nativeElement;
  }
}


export declare interface MsChips extends Components.MsChips {}


@ProxyCmp({
  inputs: ['textId', 'textTitle']
})
@Component({
  selector: 'ms-template',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: '<ng-content></ng-content>',
  // eslint-disable-next-line @angular-eslint/no-inputs-metadata-property
  inputs: ['textId', 'textTitle'],
  standalone: false
})
export class MsTemplate {
  protected el: HTMLMsTemplateElement;
  constructor(c: ChangeDetectorRef, r: ElementRef, protected z: NgZone) {
    c.detach();
    this.el = r.nativeElement;
  }
}


export declare interface MsTemplate extends Components.MsTemplate {}


@ProxyCmp({
  inputs: ['textId', 'textTitle']
})
@Component({
  selector: 'ms-virtual',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: '<ng-content></ng-content>',
  // eslint-disable-next-line @angular-eslint/no-inputs-metadata-property
  inputs: ['textId', 'textTitle'],
  standalone: false
})
export class MsVirtual {
  protected el: HTMLMsVirtualElement;
  constructor(c: ChangeDetectorRef, r: ElementRef, protected z: NgZone) {
    c.detach();
    this.el = r.nativeElement;
  }
}


export declare interface MsVirtual extends Components.MsVirtual {}


@ProxyCmp({
  inputs: ['textId', 'textTitle']
})
@Component({
  selector: 'paginator-basic',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: '<ng-content></ng-content>',
  // eslint-disable-next-line @angular-eslint/no-inputs-metadata-property
  inputs: ['textId', 'textTitle'],
  standalone: false
})
export class PaginatorBasic {
  protected el: HTMLPaginatorBasicElement;
  constructor(c: ChangeDetectorRef, r: ElementRef, protected z: NgZone) {
    c.detach();
    this.el = r.nativeElement;
  }
}


export declare interface PaginatorBasic extends Components.PaginatorBasic {}


@ProxyCmp({
  inputs: ['textId', 'textTitle']
})
@Component({
  selector: 'paginator-controlled',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: '<ng-content></ng-content>',
  // eslint-disable-next-line @angular-eslint/no-inputs-metadata-property
  inputs: ['textId', 'textTitle'],
  standalone: false
})
export class PaginatorControlled {
  protected el: HTMLPaginatorControlledElement;
  constructor(c: ChangeDetectorRef, r: ElementRef, protected z: NgZone) {
    c.detach();
    this.el = r.nativeElement;
  }
}


export declare interface PaginatorControlled extends Components.PaginatorControlled {}


@ProxyCmp({
  inputs: ['textId', 'textTitle']
})
@Component({
  selector: 'paginator-disabled',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: '<ng-content></ng-content>',
  // eslint-disable-next-line @angular-eslint/no-inputs-metadata-property
  inputs: ['textId', 'textTitle'],
  standalone: false
})
export class PaginatorDisabled {
  protected el: HTMLPaginatorDisabledElement;
  constructor(c: ChangeDetectorRef, r: ElementRef, protected z: NgZone) {
    c.detach();
    this.el = r.nativeElement;
  }
}


export declare interface PaginatorDisabled extends Components.PaginatorDisabled {}


@ProxyCmp({
  inputs: ['textId', 'textTitle']
})
@Component({
  selector: 'paginator-report',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: '<ng-content></ng-content>',
  // eslint-disable-next-line @angular-eslint/no-inputs-metadata-property
  inputs: ['textId', 'textTitle'],
  standalone: false
})
export class PaginatorReport {
  protected el: HTMLPaginatorReportElement;
  constructor(c: ChangeDetectorRef, r: ElementRef, protected z: NgZone) {
    c.detach();
    this.el = r.nativeElement;
  }
}


export declare interface PaginatorReport extends Components.PaginatorReport {}


@ProxyCmp({
  inputs: ['textId', 'textTitle']
})
@Component({
  selector: 'paginator-rows',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: '<ng-content></ng-content>',
  // eslint-disable-next-line @angular-eslint/no-inputs-metadata-property
  inputs: ['textId', 'textTitle'],
  standalone: false
})
export class PaginatorRows {
  protected el: HTMLPaginatorRowsElement;
  constructor(c: ChangeDetectorRef, r: ElementRef, protected z: NgZone) {
    c.detach();
    this.el = r.nativeElement;
  }
}


export declare interface PaginatorRows extends Components.PaginatorRows {}


@ProxyCmp({
})
@Component({
  selector: 'popover-basic',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: '<ng-content></ng-content>',
  // eslint-disable-next-line @angular-eslint/no-inputs-metadata-property
  inputs: [],
  standalone: false
})
export class PopoverBasic {
  protected el: HTMLPopoverBasicElement;
  constructor(c: ChangeDetectorRef, r: ElementRef, protected z: NgZone) {
    c.detach();
    this.el = r.nativeElement;
  }
}


export declare interface PopoverBasic extends Components.PopoverBasic {}


@ProxyCmp({
  inputs: ['textId']
})
@Component({
  selector: 'popover-examples',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: '<ng-content></ng-content>',
  // eslint-disable-next-line @angular-eslint/no-inputs-metadata-property
  inputs: ['textId'],
  standalone: false
})
export class PopoverExamples {
  protected el: HTMLPopoverExamplesElement;
  constructor(c: ChangeDetectorRef, r: ElementRef, protected z: NgZone) {
    c.detach();
    this.el = r.nativeElement;
  }
}


export declare interface PopoverExamples extends Components.PopoverExamples {}


@ProxyCmp({
})
@Component({
  selector: 'popover-positions',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: '<ng-content></ng-content>',
  // eslint-disable-next-line @angular-eslint/no-inputs-metadata-property
  inputs: [],
  standalone: false
})
export class PopoverPositions {
  protected el: HTMLPopoverPositionsElement;
  constructor(c: ChangeDetectorRef, r: ElementRef, protected z: NgZone) {
    c.detach();
    this.el = r.nativeElement;
  }
}


export declare interface PopoverPositions extends Components.PopoverPositions {}


@ProxyCmp({
  inputs: ['textId', 'textTitle']
})
@Component({
  selector: 'progress-bar-animated',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: '<ng-content></ng-content>',
  // eslint-disable-next-line @angular-eslint/no-inputs-metadata-property
  inputs: ['textId', 'textTitle'],
  standalone: false
})
export class ProgressBarAnimated {
  protected el: HTMLProgressBarAnimatedElement;
  constructor(c: ChangeDetectorRef, r: ElementRef, protected z: NgZone) {
    c.detach();
    this.el = r.nativeElement;
  }
}


export declare interface ProgressBarAnimated extends Components.ProgressBarAnimated {}


@ProxyCmp({
  inputs: ['textId', 'textTitle']
})
@Component({
  selector: 'progress-bar-basic',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: '<ng-content></ng-content>',
  // eslint-disable-next-line @angular-eslint/no-inputs-metadata-property
  inputs: ['textId', 'textTitle'],
  standalone: false
})
export class ProgressBarBasic {
  protected el: HTMLProgressBarBasicElement;
  constructor(c: ChangeDetectorRef, r: ElementRef, protected z: NgZone) {
    c.detach();
    this.el = r.nativeElement;
  }
}


export declare interface ProgressBarBasic extends Components.ProgressBarBasic {}


@ProxyCmp({
  inputs: ['textId', 'textTitle']
})
@Component({
  selector: 'progress-bar-custom',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: '<ng-content></ng-content>',
  // eslint-disable-next-line @angular-eslint/no-inputs-metadata-property
  inputs: ['textId', 'textTitle'],
  standalone: false
})
export class ProgressBarCustom {
  protected el: HTMLProgressBarCustomElement;
  constructor(c: ChangeDetectorRef, r: ElementRef, protected z: NgZone) {
    c.detach();
    this.el = r.nativeElement;
  }
}


export declare interface ProgressBarCustom extends Components.ProgressBarCustom {}


@ProxyCmp({
  inputs: ['textId', 'textTitle']
})
@Component({
  selector: 'progress-bar-indeterminate',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: '<ng-content></ng-content>',
  // eslint-disable-next-line @angular-eslint/no-inputs-metadata-property
  inputs: ['textId', 'textTitle'],
  standalone: false
})
export class ProgressBarIndeterminate {
  protected el: HTMLProgressBarIndeterminateElement;
  constructor(c: ChangeDetectorRef, r: ElementRef, protected z: NgZone) {
    c.detach();
    this.el = r.nativeElement;
  }
}


export declare interface ProgressBarIndeterminate extends Components.ProgressBarIndeterminate {}


@ProxyCmp({
  inputs: ['textId', 'textTitle']
})
@Component({
  selector: 'progress-bar-label',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: '<ng-content></ng-content>',
  // eslint-disable-next-line @angular-eslint/no-inputs-metadata-property
  inputs: ['textId', 'textTitle'],
  standalone: false
})
export class ProgressBarLabel {
  protected el: HTMLProgressBarLabelElement;
  constructor(c: ChangeDetectorRef, r: ElementRef, protected z: NgZone) {
    c.detach();
    this.el = r.nativeElement;
  }
}


export declare interface ProgressBarLabel extends Components.ProgressBarLabel {}


@ProxyCmp({
  inputs: ['textId', 'textTitle']
})
@Component({
  selector: 'radio-button-basic',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: '<ng-content></ng-content>',
  // eslint-disable-next-line @angular-eslint/no-inputs-metadata-property
  inputs: ['textId', 'textTitle'],
  standalone: false
})
export class RadioButtonBasic {
  protected el: HTMLRadioButtonBasicElement;
  constructor(c: ChangeDetectorRef, r: ElementRef, protected z: NgZone) {
    c.detach();
    this.el = r.nativeElement;
  }
}


export declare interface RadioButtonBasic extends Components.RadioButtonBasic {}


@ProxyCmp({
  inputs: ['textId', 'textTitle']
})
@Component({
  selector: 'radio-button-dynamic',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: '<ng-content></ng-content>',
  // eslint-disable-next-line @angular-eslint/no-inputs-metadata-property
  inputs: ['textId', 'textTitle'],
  standalone: false
})
export class RadioButtonDynamic {
  protected el: HTMLRadioButtonDynamicElement;
  constructor(c: ChangeDetectorRef, r: ElementRef, protected z: NgZone) {
    c.detach();
    this.el = r.nativeElement;
  }
}


export declare interface RadioButtonDynamic extends Components.RadioButtonDynamic {}


@ProxyCmp({
  inputs: ['textId', 'textTitle']
})
@Component({
  selector: 'ripple-effect-basic',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: '<ng-content></ng-content>',
  // eslint-disable-next-line @angular-eslint/no-inputs-metadata-property
  inputs: ['textId', 'textTitle'],
  standalone: false
})
export class RippleEffectBasic {
  protected el: HTMLRippleEffectBasicElement;
  constructor(c: ChangeDetectorRef, r: ElementRef, protected z: NgZone) {
    c.detach();
    this.el = r.nativeElement;
  }
}


export declare interface RippleEffectBasic extends Components.RippleEffectBasic {}


@ProxyCmp({
  inputs: ['textId', 'textTitle']
})
@Component({
  selector: 'select-button-demo',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: '<ng-content></ng-content>',
  // eslint-disable-next-line @angular-eslint/no-inputs-metadata-property
  inputs: ['textId', 'textTitle'],
  standalone: false
})
export class SelectButtonDemo {
  protected el: HTMLSelectButtonDemoElement;
  constructor(c: ChangeDetectorRef, r: ElementRef, protected z: NgZone) {
    c.detach();
    this.el = r.nativeElement;
  }
}


export declare interface SelectButtonDemo extends Components.SelectButtonDemo {}


@ProxyCmp({
  inputs: ['textId', 'textTitle']
})
@Component({
  selector: 'skeleton-animation',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: '<ng-content></ng-content>',
  // eslint-disable-next-line @angular-eslint/no-inputs-metadata-property
  inputs: ['textId', 'textTitle'],
  standalone: false
})
export class SkeletonAnimation {
  protected el: HTMLSkeletonAnimationElement;
  constructor(c: ChangeDetectorRef, r: ElementRef, protected z: NgZone) {
    c.detach();
    this.el = r.nativeElement;
  }
}


export declare interface SkeletonAnimation extends Components.SkeletonAnimation {}


@ProxyCmp({
  inputs: ['textId', 'textTitle']
})
@Component({
  selector: 'skeleton-basic',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: '<ng-content></ng-content>',
  // eslint-disable-next-line @angular-eslint/no-inputs-metadata-property
  inputs: ['textId', 'textTitle'],
  standalone: false
})
export class SkeletonBasic {
  protected el: HTMLSkeletonBasicElement;
  constructor(c: ChangeDetectorRef, r: ElementRef, protected z: NgZone) {
    c.detach();
    this.el = r.nativeElement;
  }
}


export declare interface SkeletonBasic extends Components.SkeletonBasic {}


@ProxyCmp({
  inputs: ['textId', 'textTitle']
})
@Component({
  selector: 'skeleton-shapes',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: '<ng-content></ng-content>',
  // eslint-disable-next-line @angular-eslint/no-inputs-metadata-property
  inputs: ['textId', 'textTitle'],
  standalone: false
})
export class SkeletonShapes {
  protected el: HTMLSkeletonShapesElement;
  constructor(c: ChangeDetectorRef, r: ElementRef, protected z: NgZone) {
    c.detach();
    this.el = r.nativeElement;
  }
}


export declare interface SkeletonShapes extends Components.SkeletonShapes {}


@ProxyCmp({
  inputs: ['textId', 'textTitle']
})
@Component({
  selector: 'skeleton-sizes',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: '<ng-content></ng-content>',
  // eslint-disable-next-line @angular-eslint/no-inputs-metadata-property
  inputs: ['textId', 'textTitle'],
  standalone: false
})
export class SkeletonSizes {
  protected el: HTMLSkeletonSizesElement;
  constructor(c: ChangeDetectorRef, r: ElementRef, protected z: NgZone) {
    c.detach();
    this.el = r.nativeElement;
  }
}


export declare interface SkeletonSizes extends Components.SkeletonSizes {}


@ProxyCmp({
  inputs: ['textId', 'textTitle']
})
@Component({
  selector: 'slider-demo',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: '<ng-content></ng-content>',
  // eslint-disable-next-line @angular-eslint/no-inputs-metadata-property
  inputs: ['textId', 'textTitle'],
  standalone: false
})
export class SliderDemo {
  protected el: HTMLSliderDemoElement;
  constructor(c: ChangeDetectorRef, r: ElementRef, protected z: NgZone) {
    c.detach();
    this.el = r.nativeElement;
  }
}


export declare interface SliderDemo extends Components.SliderDemo {}


@ProxyCmp({
  inputs: ['textId', 'textTitle']
})
@Component({
  selector: 'tab-view-basic',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: '<ng-content></ng-content>',
  // eslint-disable-next-line @angular-eslint/no-inputs-metadata-property
  inputs: ['textId', 'textTitle'],
  standalone: false
})
export class TabViewBasic {
  protected el: HTMLTabViewBasicElement;
  constructor(c: ChangeDetectorRef, r: ElementRef, protected z: NgZone) {
    c.detach();
    this.el = r.nativeElement;
  }
}


export declare interface TabViewBasic extends Components.TabViewBasic {}


@ProxyCmp({
  inputs: ['textId', 'textTitle']
})
@Component({
  selector: 'tab-view-disabled',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: '<ng-content></ng-content>',
  // eslint-disable-next-line @angular-eslint/no-inputs-metadata-property
  inputs: ['textId', 'textTitle'],
  standalone: false
})
export class TabViewDisabled {
  protected el: HTMLTabViewDisabledElement;
  constructor(c: ChangeDetectorRef, r: ElementRef, protected z: NgZone) {
    c.detach();
    this.el = r.nativeElement;
  }
}


export declare interface TabViewDisabled extends Components.TabViewDisabled {}


@ProxyCmp({
  inputs: ['textId', 'textTitle']
})
@Component({
  selector: 'tab-view-programmatic',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: '<ng-content></ng-content>',
  // eslint-disable-next-line @angular-eslint/no-inputs-metadata-property
  inputs: ['textId', 'textTitle'],
  standalone: false
})
export class TabViewProgrammatic {
  protected el: HTMLTabViewProgrammaticElement;
  constructor(c: ChangeDetectorRef, r: ElementRef, protected z: NgZone) {
    c.detach();
    this.el = r.nativeElement;
  }
}


export declare interface TabViewProgrammatic extends Components.TabViewProgrammatic {}


@ProxyCmp({
  inputs: ['textId', 'textTitle']
})
@Component({
  selector: 'tag-demo',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: '<ng-content></ng-content>',
  // eslint-disable-next-line @angular-eslint/no-inputs-metadata-property
  inputs: ['textId', 'textTitle'],
  standalone: false
})
export class TagDemo {
  protected el: HTMLTagDemoElement;
  constructor(c: ChangeDetectorRef, r: ElementRef, protected z: NgZone) {
    c.detach();
    this.el = r.nativeElement;
  }
}


export declare interface TagDemo extends Components.TagDemo {}


@ProxyCmp({
})
@Component({
  selector: 'toast-basic',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: '<ng-content></ng-content>',
  // eslint-disable-next-line @angular-eslint/no-inputs-metadata-property
  inputs: [],
  standalone: false
})
export class ToastBasic {
  protected el: HTMLToastBasicElement;
  constructor(c: ChangeDetectorRef, r: ElementRef, protected z: NgZone) {
    c.detach();
    this.el = r.nativeElement;
  }
}


export declare interface ToastBasic extends Components.ToastBasic {}


@ProxyCmp({
  inputs: ['textId']
})
@Component({
  selector: 'toast-examples',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: '<ng-content></ng-content>',
  // eslint-disable-next-line @angular-eslint/no-inputs-metadata-property
  inputs: ['textId'],
  standalone: false
})
export class ToastExamples {
  protected el: HTMLToastExamplesElement;
  constructor(c: ChangeDetectorRef, r: ElementRef, protected z: NgZone) {
    c.detach();
    this.el = r.nativeElement;
  }
}


export declare interface ToastExamples extends Components.ToastExamples {}


@ProxyCmp({
})
@Component({
  selector: 'toast-positions',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: '<ng-content></ng-content>',
  // eslint-disable-next-line @angular-eslint/no-inputs-metadata-property
  inputs: [],
  standalone: false
})
export class ToastPositions {
  protected el: HTMLToastPositionsElement;
  constructor(c: ChangeDetectorRef, r: ElementRef, protected z: NgZone) {
    c.detach();
    this.el = r.nativeElement;
  }
}


export declare interface ToastPositions extends Components.ToastPositions {}


@ProxyCmp({
  inputs: ['textId', 'textTitle']
})
@Component({
  selector: 'toggle-button-demo',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: '<ng-content></ng-content>',
  // eslint-disable-next-line @angular-eslint/no-inputs-metadata-property
  inputs: ['textId', 'textTitle'],
  standalone: false
})
export class ToggleButtonDemo {
  protected el: HTMLToggleButtonDemoElement;
  constructor(c: ChangeDetectorRef, r: ElementRef, protected z: NgZone) {
    c.detach();
    this.el = r.nativeElement;
  }
}


export declare interface ToggleButtonDemo extends Components.ToggleButtonDemo {}


@ProxyCmp({
})
@Component({
  selector: 'tooltip-basic',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: '<ng-content></ng-content>',
  // eslint-disable-next-line @angular-eslint/no-inputs-metadata-property
  inputs: [],
  standalone: false
})
export class TooltipBasic {
  protected el: HTMLTooltipBasicElement;
  constructor(c: ChangeDetectorRef, r: ElementRef, protected z: NgZone) {
    c.detach();
    this.el = r.nativeElement;
  }
}


export declare interface TooltipBasic extends Components.TooltipBasic {}


@ProxyCmp({
  inputs: ['textId']
})
@Component({
  selector: 'tooltip-examples',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: '<ng-content></ng-content>',
  // eslint-disable-next-line @angular-eslint/no-inputs-metadata-property
  inputs: ['textId'],
  standalone: false
})
export class TooltipExamples {
  protected el: HTMLTooltipExamplesElement;
  constructor(c: ChangeDetectorRef, r: ElementRef, protected z: NgZone) {
    c.detach();
    this.el = r.nativeElement;
  }
}


export declare interface TooltipExamples extends Components.TooltipExamples {}


@ProxyCmp({
})
@Component({
  selector: 'tooltip-positions',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: '<ng-content></ng-content>',
  // eslint-disable-next-line @angular-eslint/no-inputs-metadata-property
  inputs: [],
  standalone: false
})
export class TooltipPositions {
  protected el: HTMLTooltipPositionsElement;
  constructor(c: ChangeDetectorRef, r: ElementRef, protected z: NgZone) {
    c.detach();
    this.el = r.nativeElement;
  }
}


export declare interface TooltipPositions extends Components.TooltipPositions {}


@ProxyCmp({
  inputs: ['textId', 'textTitle']
})
@Component({
  selector: 'tree-basic',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: '<ng-content></ng-content>',
  // eslint-disable-next-line @angular-eslint/no-inputs-metadata-property
  inputs: ['textId', 'textTitle'],
  standalone: false
})
export class TreeBasic {
  protected el: HTMLTreeBasicElement;
  constructor(c: ChangeDetectorRef, r: ElementRef, protected z: NgZone) {
    c.detach();
    this.el = r.nativeElement;
  }
}


export declare interface TreeBasic extends Components.TreeBasic {}


@ProxyCmp({
  inputs: ['textId', 'textTitle']
})
@Component({
  selector: 'tree-checkbox',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: '<ng-content></ng-content>',
  // eslint-disable-next-line @angular-eslint/no-inputs-metadata-property
  inputs: ['textId', 'textTitle'],
  standalone: false
})
export class TreeCheckbox {
  protected el: HTMLTreeCheckboxElement;
  constructor(c: ChangeDetectorRef, r: ElementRef, protected z: NgZone) {
    c.detach();
    this.el = r.nativeElement;
  }
}


export declare interface TreeCheckbox extends Components.TreeCheckbox {}


@ProxyCmp({
  inputs: ['textId', 'textTitle']
})
@Component({
  selector: 'tree-disabled',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: '<ng-content></ng-content>',
  // eslint-disable-next-line @angular-eslint/no-inputs-metadata-property
  inputs: ['textId', 'textTitle'],
  standalone: false
})
export class TreeDisabled {
  protected el: HTMLTreeDisabledElement;
  constructor(c: ChangeDetectorRef, r: ElementRef, protected z: NgZone) {
    c.detach();
    this.el = r.nativeElement;
  }
}


export declare interface TreeDisabled extends Components.TreeDisabled {}


@ProxyCmp({
  inputs: ['textId', 'textTitle']
})
@Component({
  selector: 'tree-selection',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: '<ng-content></ng-content>',
  // eslint-disable-next-line @angular-eslint/no-inputs-metadata-property
  inputs: ['textId', 'textTitle'],
  standalone: false
})
export class TreeSelection {
  protected el: HTMLTreeSelectionElement;
  constructor(c: ChangeDetectorRef, r: ElementRef, protected z: NgZone) {
    c.detach();
    this.el = r.nativeElement;
  }
}


export declare interface TreeSelection extends Components.TreeSelection {}


@ProxyCmp({
  inputs: ['textId', 'textTitle']
})
@Component({
  selector: 'vs-lazy',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: '<ng-content></ng-content>',
  // eslint-disable-next-line @angular-eslint/no-inputs-metadata-property
  inputs: ['textId', 'textTitle'],
  standalone: false
})
export class VsLazy {
  protected el: HTMLVsLazyElement;
  constructor(c: ChangeDetectorRef, r: ElementRef, protected z: NgZone) {
    c.detach();
    this.el = r.nativeElement;
  }
}


export declare interface VsLazy extends Components.VsLazy {}


@ProxyCmp({
  inputs: ['textId', 'textTitle']
})
@Component({
  selector: 'vs-prepopulated',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: '<ng-content></ng-content>',
  // eslint-disable-next-line @angular-eslint/no-inputs-metadata-property
  inputs: ['textId', 'textTitle'],
  standalone: false
})
export class VsPrepopulated {
  protected el: HTMLVsPrepopulatedElement;
  constructor(c: ChangeDetectorRef, r: ElementRef, protected z: NgZone) {
    c.detach();
    this.el = r.nativeElement;
  }
}


export declare interface VsPrepopulated extends Components.VsPrepopulated {}


