/* eslint-disable */
/* tslint:disable */
/* auto-generated vue proxies */
import { defineContainer, type StencilVueComponent } from '@stencil/vue-output-target/runtime';

import type { JSX } from '@anywhere-ui/core/dist/components';

import { defineCustomElement as defineAnyAccordion } from '@anywhere-ui/core/dist/components/any-accordion.js';
import { defineCustomElement as defineAnyAccordionPanel } from '@anywhere-ui/core/dist/components/any-accordion-panel.js';
import { defineCustomElement as defineAnyAutocomplete } from '@anywhere-ui/core/dist/components/any-autocomplete.js';
import { defineCustomElement as defineAnyAvatar } from '@anywhere-ui/core/dist/components/any-avatar.js';
import { defineCustomElement as defineAnyAvatarGroup } from '@anywhere-ui/core/dist/components/any-avatar-group.js';
import { defineCustomElement as defineAnyBadge } from '@anywhere-ui/core/dist/components/any-badge.js';
import { defineCustomElement as defineAnyBadgeOverlay } from '@anywhere-ui/core/dist/components/any-badge-overlay.js';
import { defineCustomElement as defineAnyBreadcrumb } from '@anywhere-ui/core/dist/components/any-breadcrumb.js';
import { defineCustomElement as defineAnyButton } from '@anywhere-ui/core/dist/components/any-button.js';
import { defineCustomElement as defineAnyCard } from '@anywhere-ui/core/dist/components/any-card.js';
import { defineCustomElement as defineAnyCheckbox } from '@anywhere-ui/core/dist/components/any-checkbox.js';
import { defineCustomElement as defineAnyChip } from '@anywhere-ui/core/dist/components/any-chip.js';
import { defineCustomElement as defineAnyConfirmDialog } from '@anywhere-ui/core/dist/components/any-confirm-dialog.js';
import { defineCustomElement as defineAnyContextmenu } from '@anywhere-ui/core/dist/components/any-contextmenu.js';
import { defineCustomElement as defineAnyDataTable } from '@anywhere-ui/core/dist/components/any-data-table.js';
import { defineCustomElement as defineAnyDatePicker } from '@anywhere-ui/core/dist/components/any-date-picker.js';
import { defineCustomElement as defineAnyDialog } from '@anywhere-ui/core/dist/components/any-dialog.js';
import { defineCustomElement as defineAnyDivider } from '@anywhere-ui/core/dist/components/any-divider.js';
import { defineCustomElement as defineAnyDrawer } from '@anywhere-ui/core/dist/components/any-drawer.js';
import { defineCustomElement as defineAnyDropdown } from '@anywhere-ui/core/dist/components/any-dropdown.js';
import { defineCustomElement as defineAnyFieldset } from '@anywhere-ui/core/dist/components/any-fieldset.js';
import { defineCustomElement as defineAnyInputMask } from '@anywhere-ui/core/dist/components/any-input-mask.js';
import { defineCustomElement as defineAnyInputNumber } from '@anywhere-ui/core/dist/components/any-input-number.js';
import { defineCustomElement as defineAnyInputOtp } from '@anywhere-ui/core/dist/components/any-input-otp.js';
import { defineCustomElement as defineAnyInputSwitch } from '@anywhere-ui/core/dist/components/any-input-switch.js';
import { defineCustomElement as defineAnyInputText } from '@anywhere-ui/core/dist/components/any-input-text.js';
import { defineCustomElement as defineAnyInputTextarea } from '@anywhere-ui/core/dist/components/any-input-textarea.js';
import { defineCustomElement as defineAnyListbox } from '@anywhere-ui/core/dist/components/any-listbox.js';
import { defineCustomElement as defineAnyMenu } from '@anywhere-ui/core/dist/components/any-menu.js';
import { defineCustomElement as defineAnyMenubar } from '@anywhere-ui/core/dist/components/any-menubar.js';
import { defineCustomElement as defineAnyMessage } from '@anywhere-ui/core/dist/components/any-message.js';
import { defineCustomElement as defineAnyMultiselect } from '@anywhere-ui/core/dist/components/any-multiselect.js';
import { defineCustomElement as defineAnyPaginator } from '@anywhere-ui/core/dist/components/any-paginator.js';
import { defineCustomElement as defineAnyPanel } from '@anywhere-ui/core/dist/components/any-panel.js';
import { defineCustomElement as defineAnyPassword } from '@anywhere-ui/core/dist/components/any-password.js';
import { defineCustomElement as defineAnyPopover } from '@anywhere-ui/core/dist/components/any-popover.js';
import { defineCustomElement as defineAnyProgressBar } from '@anywhere-ui/core/dist/components/any-progress-bar.js';
import { defineCustomElement as defineAnyProgressSpinner } from '@anywhere-ui/core/dist/components/any-progress-spinner.js';
import { defineCustomElement as defineAnyRadioButton } from '@anywhere-ui/core/dist/components/any-radio-button.js';
import { defineCustomElement as defineAnyRadioGroup } from '@anywhere-ui/core/dist/components/any-radio-group.js';
import { defineCustomElement as defineAnyRating } from '@anywhere-ui/core/dist/components/any-rating.js';
import { defineCustomElement as defineAnyRippleEffect } from '@anywhere-ui/core/dist/components/any-ripple-effect.js';
import { defineCustomElement as defineAnySelectButton } from '@anywhere-ui/core/dist/components/any-select-button.js';
import { defineCustomElement as defineAnySkeleton } from '@anywhere-ui/core/dist/components/any-skeleton.js';
import { defineCustomElement as defineAnySlider } from '@anywhere-ui/core/dist/components/any-slider.js';
import { defineCustomElement as defineAnySplitter } from '@anywhere-ui/core/dist/components/any-splitter.js';
import { defineCustomElement as defineAnySplitterPanel } from '@anywhere-ui/core/dist/components/any-splitter-panel.js';
import { defineCustomElement as defineAnyTabPanel } from '@anywhere-ui/core/dist/components/any-tab-panel.js';
import { defineCustomElement as defineAnyTabView } from '@anywhere-ui/core/dist/components/any-tab-view.js';
import { defineCustomElement as defineAnyTag } from '@anywhere-ui/core/dist/components/any-tag.js';
import { defineCustomElement as defineAnyToast } from '@anywhere-ui/core/dist/components/any-toast.js';
import { defineCustomElement as defineAnyToggleButton } from '@anywhere-ui/core/dist/components/any-toggle-button.js';
import { defineCustomElement as defineAnyToolbar } from '@anywhere-ui/core/dist/components/any-toolbar.js';
import { defineCustomElement as defineAnyTooltip } from '@anywhere-ui/core/dist/components/any-tooltip.js';
import { defineCustomElement as defineAnyTree } from '@anywhere-ui/core/dist/components/any-tree.js';
import { defineCustomElement as defineAnyTreeTable } from '@anywhere-ui/core/dist/components/any-tree-table.js';
import { defineCustomElement as defineAnyVirtualScroller } from '@anywhere-ui/core/dist/components/any-virtual-scroller.js';
import { ssrProp } from './ssr-prop';




export const AnyAccordion: StencilVueComponent<JSX.AnyAccordion> = /*@__PURE__*/ defineContainer<JSX.AnyAccordion>('any-accordion', defineAnyAccordion, [
  'multiple',
  'collapsible',
  'disabled',
  'activeIndex',
  'anyStyle',
  'styleClass',
  'pt',
  'unstyled',
  'externalStyles',
  'deviceMode'
], [], undefined, undefined, undefined, undefined, { ssrProp, refs: ['anyStyle', 'pt', 'externalStyles'] });


export const AnyAccordionPanel: StencilVueComponent<JSX.AnyAccordionPanel> = /*@__PURE__*/ defineContainer<JSX.AnyAccordionPanel>('any-accordion-panel', defineAnyAccordionPanel, [
  'header',
  'disabled',
  'selected',
  'anyStyle',
  'styleClass',
  'pt',
  'unstyled',
  'externalStyles',
  'deviceMode',
  'aOnToggle'
], [
  'aOnToggle'
], undefined, undefined, undefined, undefined, { ssrProp, refs: ['anyStyle', 'pt', 'externalStyles'] });


export const AnyAutocomplete: StencilVueComponent<JSX.AnyAutocomplete, JSX.AnyAutocomplete["value"]> = /*@__PURE__*/ defineContainer<JSX.AnyAutocomplete, JSX.AnyAutocomplete["value"]>('any-autocomplete', defineAnyAutocomplete, [
  'options',
  'optionLabel',
  'optionValue',
  'value',
  'multiple',
  'dropdown',
  'dropdownMode',
  'dropdownLabel',
  'doneLabel',
  'label',
  'floatLabel',
  'floatLabelAnimation',
  'placeholder',
  'inputId',
  'name',
  'disabled',
  'readonly',
  'required',
  'invalid',
  'helperText',
  'allowCustom',
  'minLength',
  'delay',
  'filterMatchMode',
  'filter',
  'loading',
  'emptyMessage',
  'showClear',
  'showAnimation',
  'hideAnimation',
  'panelScrollHeight',
  'anyStyle',
  'styleClass',
  'pt',
  'unstyled',
  'externalStyles',
  'deviceMode',
  'header',
  'closeLabel',
  'valueChange',
  'aOnQuery',
  'aOnFocus',
  'aOnBlur',
  'aOnClear'
], [
  'valueChange',
  'aOnQuery',
  'aOnFocus',
  'aOnBlur',
  'aOnClear'
],
'value', 'valueChange', undefined, undefined, { ssrProp, refs: ['options', 'value', 'floatLabel', 'anyStyle', 'pt', 'externalStyles'] });


export const AnyAvatar: StencilVueComponent<JSX.AnyAvatar> = /*@__PURE__*/ defineContainer<JSX.AnyAvatar>('any-avatar', defineAnyAvatar, [
  'image',
  'imageAlt',
  'label',
  'icon',
  'size',
  'shape',
  'ariaLabel',
  'anyStyle',
  'styleClass',
  'pt',
  'unstyled',
  'externalStyles',
  'deviceMode',
  'aOnImageError'
], [
  'aOnImageError'
], undefined, undefined, undefined, undefined, { ssrProp, refs: ['anyStyle', 'pt', 'externalStyles'] });


export const AnyAvatarGroup: StencilVueComponent<JSX.AnyAvatarGroup> = /*@__PURE__*/ defineContainer<JSX.AnyAvatarGroup>('any-avatar-group', defineAnyAvatarGroup, [
  'max',
  'ariaLabel',
  'anyStyle',
  'styleClass',
  'pt',
  'unstyled',
  'externalStyles',
  'deviceMode'
], [], undefined, undefined, undefined, undefined, { ssrProp, refs: ['anyStyle', 'pt', 'externalStyles'] });


export const AnyBadge: StencilVueComponent<JSX.AnyBadge> = /*@__PURE__*/ defineContainer<JSX.AnyBadge>('any-badge', defineAnyBadge, [
  'styleClass',
  'anyStyle',
  'size',
  'severity',
  'value',
  'dot',
  'deviceMode',
  'pt',
  'unstyled',
  'externalStyles'
], [], undefined, undefined, undefined, undefined, { ssrProp, refs: ['anyStyle', 'pt', 'externalStyles'] });


export const AnyBadgeOverlay: StencilVueComponent<JSX.AnyBadgeOverlay> = /*@__PURE__*/ defineContainer<JSX.AnyBadgeOverlay>('any-badge-overlay', defineAnyBadgeOverlay, [
  'styleClass'
], [], undefined, undefined, undefined, undefined, { ssrProp });


export const AnyBreadcrumb: StencilVueComponent<JSX.AnyBreadcrumb> = /*@__PURE__*/ defineContainer<JSX.AnyBreadcrumb>('any-breadcrumb', defineAnyBreadcrumb, [
  'items',
  'separator',
  'anyStyle',
  'styleClass',
  'ariaLabel',
  'pt',
  'unstyled',
  'externalStyles',
  'overflowLabel',
  'deviceMode',
  'aOnItemSelect'
], [
  'aOnItemSelect'
], undefined, undefined, undefined, undefined, { ssrProp, refs: ['items', 'anyStyle', 'pt', 'externalStyles'] });


export const AnyButton: StencilVueComponent<JSX.AnyButton> = /*@__PURE__*/ defineContainer<JSX.AnyButton>('any-button', defineAnyButton, [
  'type',
  'label',
  'disabled',
  'ripple',
  'styleClass',
  'icon',
  'iconPos',
  'iconWidth',
  'iconHeight',
  'badge',
  'badgeClass',
  'loadingIcon',
  'loadingIconStyleClass',
  'loading',
  'anyStyle',
  'pt',
  'unstyled',
  'externalStyles',
  'deviceMode',
  'aOnClick',
  'aOnFocus',
  'aOnBlur'
], [
  'aOnClick',
  'aOnFocus',
  'aOnBlur'
], undefined, undefined, undefined, undefined, { ssrProp, refs: ['anyStyle', 'pt', 'externalStyles'] });


export const AnyCard: StencilVueComponent<JSX.AnyCard> = /*@__PURE__*/ defineContainer<JSX.AnyCard>('any-card', defineAnyCard, [
  'header',
  'subtitle',
  'anyStyle',
  'styleClass',
  'pt',
  'unstyled',
  'externalStyles',
  'deviceMode'
], [], undefined, undefined, undefined, undefined, { ssrProp, refs: ['anyStyle', 'pt', 'externalStyles'] });


export const AnyCheckbox: StencilVueComponent<JSX.AnyCheckbox, JSX.AnyCheckbox["checked"]> = /*@__PURE__*/ defineContainer<JSX.AnyCheckbox, JSX.AnyCheckbox["checked"]>('any-checkbox', defineAnyCheckbox, [
  'anyStyle',
  'anyTabIndex',
  'binary',
  'checked',
  'indeterminate',
  'checkboxIcon',
  'disabled',
  'inputId',
  'label',
  'labelStyleClass',
  'pt',
  'unstyled',
  'externalStyles',
  'deviceMode',
  'name',
  'required',
  'invalid',
  'helperText',
  'readonly',
  'styleClass',
  'value',
  'valueChange',
  'aOnFocus',
  'aOnBlur'
], [
  'valueChange',
  'aOnFocus',
  'aOnBlur'
],
'checked', 'valueChange', undefined, undefined, { ssrProp, refs: ['anyStyle', 'pt', 'externalStyles', 'styleClass', 'value'] });


export const AnyChip: StencilVueComponent<JSX.AnyChip> = /*@__PURE__*/ defineContainer<JSX.AnyChip>('any-chip', defineAnyChip, [
  'label',
  'icon',
  'image',
  'imageAlt',
  'removable',
  'removeIcon',
  'removeAriaLabel',
  'disabled',
  'anyTabIndex',
  'deviceMode',
  'anyStyle',
  'styleClass',
  'pt',
  'unstyled',
  'externalStyles',
  'aOnRemove'
], [
  'aOnRemove'
], undefined, undefined, undefined, undefined, { ssrProp, refs: ['anyStyle', 'pt', 'externalStyles'] });


export const AnyConfirmDialog: StencilVueComponent<JSX.AnyConfirmDialog> = /*@__PURE__*/ defineContainer<JSX.AnyConfirmDialog>('any-confirm-dialog', defineAnyConfirmDialog, [
  'visible',
  'header',
  'message',
  'acceptLabel',
  'rejectLabel',
  'severity',
  'styleClass',
  'anyStyle',
  'unstyled',
  'externalStyles',
  'pt',
  'deviceMode',
  'aOnAccept',
  'aOnReject',
  'visibleChange'
], [
  'aOnAccept',
  'aOnReject',
  'visibleChange'
], undefined, undefined, undefined, undefined, { ssrProp, refs: ['anyStyle', 'externalStyles', 'pt'] });


export const AnyContextmenu: StencilVueComponent<JSX.AnyContextmenu> = /*@__PURE__*/ defineContainer<JSX.AnyContextmenu>('any-contextmenu', defineAnyContextmenu, [
  'items',
  'target',
  'disabled',
  'anyStyle',
  'styleClass',
  'header',
  'backLabel',
  'pt',
  'unstyled',
  'externalStyles',
  'deviceMode',
  'aOnItemSelect',
  'aOnShow',
  'aOnHide'
], [
  'aOnItemSelect',
  'aOnShow',
  'aOnHide'
], undefined, undefined, undefined, undefined, { ssrProp, refs: ['items', 'target', 'anyStyle', 'pt', 'externalStyles'] });


export const AnyDataTable: StencilVueComponent<JSX.AnyDataTable> = /*@__PURE__*/ defineContainer<JSX.AnyDataTable>('any-data-table', defineAnyDataTable, [
  'value',
  'columns',
  'rows',
  'page',
  'paginator',
  'showCurrentPageReport',
  'selectionMode',
  'selection',
  'rowClass',
  'rowStyle',
  'expandedRows',
  'rowExpansion',
  'groupRowsBy',
  'groupHeader',
  'groupFooter',
  'expandableRowGroups',
  'expandedRowGroups',
  'contextMenuSelection',
  'resizableColumns',
  'columnResizeMode',
  'columnWidths',
  'reorderableColumns',
  'columnOrder',
  'editMode',
  'readonly',
  'disabled',
  'dataKey',
  'showSelectAll',
  'selectAllScope',
  'globalFilter',
  'filters',
  'filterDisplay',
  'hiddenColumns',
  'showColumnChooser',
  'aggregateScope',
  'sortField',
  'sortOrder',
  'sortMode',
  'multiSortMeta',
  'lazy',
  'totalRecords',
  'filterDelay',
  'showFilterChips',
  'stateKey',
  'stateStorage',
  'loading',
  'loadingRows',
  'density',
  'stripedRows',
  'scrollable',
  'scrollViewportHeight',
  'virtualScroll',
  'virtualRowHeight',
  'deviceMode',
  'mobileLayout',
  'exportFilename',
  'csvSeparator',
  'emptyMessage',
  'emptyFilterMessage',
  'anyStyle',
  'styleClass',
  'pt',
  'unstyled',
  'externalStyles',
  'sortChange',
  'rowSelectionChange',
  'aOnSelectionClear',
  'pageChange',
  'filterChange',
  'columnVisibilityChange',
  'aOnLazyLoad',
  'aOnStateRestore',
  'aOnRowClick',
  'aOnRowDblClick',
  'aOnRowContextMenu',
  'cellSelectionChange',
  'aOnRowToggle',
  'aOnRowGroupToggle',
  'aOnRowReorder',
  'aOnColumnResize',
  'aOnColumnReorder',
  'aOnEditInit',
  'aOnEditComplete',
  'aOnEditCancel',
  'virtualRangeChange'
], [
  'sortChange',
  'rowSelectionChange',
  'aOnSelectionClear',
  'pageChange',
  'filterChange',
  'columnVisibilityChange',
  'aOnLazyLoad',
  'aOnStateRestore',
  'aOnRowClick',
  'aOnRowDblClick',
  'aOnRowContextMenu',
  'cellSelectionChange',
  'aOnRowToggle',
  'aOnRowGroupToggle',
  'aOnRowReorder',
  'aOnColumnResize',
  'aOnColumnReorder',
  'aOnEditInit',
  'aOnEditComplete',
  'aOnEditCancel',
  'virtualRangeChange'
], undefined, undefined, undefined, undefined, { ssrProp, refs: ['value', 'columns', 'selection', 'rowClass', 'rowStyle', 'expandedRows', 'rowExpansion', 'groupHeader', 'groupFooter', 'expandedRowGroups', 'contextMenuSelection', 'columnWidths', 'columnOrder', 'filters', 'hiddenColumns', 'multiSortMeta', 'anyStyle', 'pt', 'externalStyles'] });


export const AnyDatePicker: StencilVueComponent<JSX.AnyDatePicker, JSX.AnyDatePicker["value"]> = /*@__PURE__*/ defineContainer<JSX.AnyDatePicker, JSX.AnyDatePicker["value"]>('any-date-picker', defineAnyDatePicker, [
  'value',
  'selectionMode',
  'label',
  'floatLabel',
  'floatLabelAnimation',
  'placeholder',
  'disabled',
  'name',
  'readonly',
  'required',
  'invalid',
  'helperText',
  'minDate',
  'maxDate',
  'disabledDates',
  'locale',
  'firstDayOfWeek',
  'showButtonBar',
  'view',
  'inline',
  'showTime',
  'timeOnly',
  'hourFormat',
  'presets',
  'numberOfMonths',
  'showWeek',
  'weekHeader',
  'dateTemplate',
  'inputId',
  'ariaLabel',
  'anyStyle',
  'styleClass',
  'appendTo',
  'pt',
  'unstyled',
  'externalStyles',
  'deviceMode',
  'header',
  'closeLabel',
  'doneLabel',
  'visible',
  'valueChange',
  'visibleChange'
], [
  'valueChange',
  'visibleChange'
],
'value', 'valueChange', undefined, undefined, { ssrProp, refs: ['floatLabel', 'disabledDates', 'presets', 'dateTemplate', 'anyStyle', 'pt', 'externalStyles'] });


export const AnyDialog: StencilVueComponent<JSX.AnyDialog> = /*@__PURE__*/ defineContainer<JSX.AnyDialog>('any-dialog', defineAnyDialog, [
  'visible',
  'header',
  'modal',
  'dismissableMask',
  'closeOnEscape',
  'closable',
  'showHeader',
  'blockScroll',
  'width',
  'height',
  'position',
  'anyStyle',
  'styleClass',
  'maskStyleClass',
  'contentStyleClass',
  'headerStyleClass',
  'ariaLabel',
  'ariaLabelledBy',
  'pt',
  'unstyled',
  'externalStyles',
  'deviceMode',
  'mobilePresentation',
  'visibleChange',
  'aOnShow',
  'aOnHide'
], [
  'visibleChange',
  'aOnShow',
  'aOnHide'
], undefined, undefined, undefined, undefined, { ssrProp, refs: ['anyStyle', 'pt', 'externalStyles'] });


export const AnyDivider: StencilVueComponent<JSX.AnyDivider> = /*@__PURE__*/ defineContainer<JSX.AnyDivider>('any-divider', defineAnyDivider, [
  'layout',
  'type',
  'align',
  'ariaLabel',
  'anyStyle',
  'styleClass',
  'pt',
  'unstyled',
  'externalStyles',
  'deviceMode'
], [], undefined, undefined, undefined, undefined, { ssrProp, refs: ['anyStyle', 'pt', 'externalStyles'] });


export const AnyDrawer: StencilVueComponent<JSX.AnyDrawer> = /*@__PURE__*/ defineContainer<JSX.AnyDrawer>('any-drawer', defineAnyDrawer, [
  'visible',
  'header',
  'position',
  'size',
  'modal',
  'dismissableMask',
  'closeOnEscape',
  'closable',
  'showHeader',
  'blockScroll',
  'anyStyle',
  'styleClass',
  'maskStyleClass',
  'contentStyleClass',
  'headerStyleClass',
  'ariaLabel',
  'ariaLabelledBy',
  'pt',
  'unstyled',
  'externalStyles',
  'deviceMode',
  'visibleChange',
  'aOnShow',
  'aOnHide'
], [
  'visibleChange',
  'aOnShow',
  'aOnHide'
], undefined, undefined, undefined, undefined, { ssrProp, refs: ['anyStyle', 'pt', 'externalStyles'] });


export const AnyDropdown: StencilVueComponent<JSX.AnyDropdown, JSX.AnyDropdown["value"]> = /*@__PURE__*/ defineContainer<JSX.AnyDropdown, JSX.AnyDropdown["value"]>('any-dropdown', defineAnyDropdown, [
  'visible',
  'options',
  'optionLabel',
  'inputId',
  'name',
  'filter',
  'optionValue',
  'label',
  'ariaLabel',
  'floatLabel',
  'floatLabelAnimation',
  'placeholder',
  'dropdownIcon',
  'clearIcon',
  'baseZIndex',
  'showAnimation',
  'hideAnimation',
  'anyTabIndex',
  'anyStyle',
  'pt',
  'unstyled',
  'styleClass',
  'externalStyles',
  'deviceMode',
  'header',
  'closeLabel',
  'panelScrollHeight',
  'showClear',
  'autoZIndex',
  'value',
  'disabled',
  'readonly',
  'required',
  'invalid',
  'helperText',
  'virtualScroll',
  'appendTo',
  'valueChange',
  'visibleChange',
  'aOnPanelShow',
  'aOnPanelShowStart',
  'aOnPanelHide',
  'aOnPanelHideStart',
  'aOnFocus',
  'aOnBlur',
  'aOnClick'
], [
  'valueChange',
  'visibleChange',
  'aOnPanelShow',
  'aOnPanelShowStart',
  'aOnPanelHide',
  'aOnPanelHideStart',
  'aOnFocus',
  'aOnBlur',
  'aOnClick'
],
'value', 'valueChange', undefined, undefined, { ssrProp, refs: ['options', 'floatLabel', 'anyStyle', 'pt', 'styleClass', 'externalStyles', 'value'] });


export const AnyFieldset: StencilVueComponent<JSX.AnyFieldset> = /*@__PURE__*/ defineContainer<JSX.AnyFieldset>('any-fieldset', defineAnyFieldset, [
  'legend',
  'toggleable',
  'collapsed',
  'anyStyle',
  'styleClass',
  'pt',
  'unstyled',
  'externalStyles',
  'deviceMode',
  'collapsedChange'
], [
  'collapsedChange'
], undefined, undefined, undefined, undefined, { ssrProp, refs: ['anyStyle', 'pt', 'externalStyles'] });


export const AnyInputMask: StencilVueComponent<JSX.AnyInputMask, JSX.AnyInputMask["value"]> = /*@__PURE__*/ defineContainer<JSX.AnyInputMask, JSX.AnyInputMask["value"]>('any-input-mask', defineAnyInputMask, [
  'value',
  'mask',
  'slotChar',
  'autoClear',
  'unmask',
  'inputId',
  'name',
  'label',
  'floatLabel',
  'floatLabelAnimation',
  'placeholder',
  'autocomplete',
  'disabled',
  'readonly',
  'required',
  'invalid',
  'helperText',
  'anyStyle',
  'styleClass',
  'pt',
  'unstyled',
  'externalStyles',
  'deviceMode',
  'valueChange',
  'aOnComplete',
  'aOnFocus',
  'aOnBlur'
], [
  'valueChange',
  'aOnComplete',
  'aOnFocus',
  'aOnBlur'
],
'value', 'valueChange', undefined, undefined, { ssrProp, refs: ['floatLabel', 'anyStyle', 'pt', 'externalStyles'] });


export const AnyInputNumber: StencilVueComponent<JSX.AnyInputNumber, JSX.AnyInputNumber["value"]> = /*@__PURE__*/ defineContainer<JSX.AnyInputNumber, JSX.AnyInputNumber["value"]>('any-input-number', defineAnyInputNumber, [
  'value',
  'format',
  'showButtons',
  'buttonLayout',
  'inputId',
  'floatLabel',
  'floatLabelAnimation',
  'styleClass',
  'anyStyle',
  'externalStyles',
  'placeholder',
  'size',
  'maxlength',
  'anyTabIndex',
  'aTitle',
  'label',
  'name',
  'required',
  'invalid',
  'helperText',
  'autocomplete',
  'min',
  'max',
  'incrementButtonClass',
  'decrementButtonClass',
  'incrementButtonIcon',
  'decrementButtonIcon',
  'disabled',
  'readonly',
  'step',
  'allowEmpty',
  'locale',
  'localeMatcher',
  'mode',
  'currency',
  'currencyDisplay',
  'useGrouping',
  'minFractionDigits',
  'maxFractionDigits',
  'aPrefix',
  'aSuffix',
  'inputStyle',
  'inputWrapperClass',
  'inputStyleClass',
  'pt',
  'unstyled',
  'deviceMode',
  'aOnInput',
  'aOnFocus',
  'aOnBlur',
  'aOnKeyDown',
  'valueChange'
], [
  'aOnInput',
  'aOnFocus',
  'aOnBlur',
  'aOnKeyDown',
  'valueChange'
],
'value', 'valueChange', undefined, undefined, { ssrProp, refs: ['floatLabel', 'anyStyle', 'externalStyles', 'inputStyle', 'pt'] });


export const AnyInputOtp: StencilVueComponent<JSX.AnyInputOtp, JSX.AnyInputOtp["value"]> = /*@__PURE__*/ defineContainer<JSX.AnyInputOtp, JSX.AnyInputOtp["value"]>('any-input-otp', defineAnyInputOtp, [
  'value',
  'length',
  'integerOnly',
  'mask',
  'name',
  'autocomplete',
  'disabled',
  'readonly',
  'required',
  'invalid',
  'helperText',
  'cellLabel',
  'anyStyle',
  'styleClass',
  'pt',
  'unstyled',
  'externalStyles',
  'deviceMode',
  'valueChange',
  'aOnComplete',
  'aOnFocus',
  'aOnBlur'
], [
  'valueChange',
  'aOnComplete',
  'aOnFocus',
  'aOnBlur'
],
'value', 'valueChange', undefined, undefined, { ssrProp, refs: ['anyStyle', 'pt', 'externalStyles'] });


export const AnyInputSwitch: StencilVueComponent<JSX.AnyInputSwitch, JSX.AnyInputSwitch["checked"]> = /*@__PURE__*/ defineContainer<JSX.AnyInputSwitch, JSX.AnyInputSwitch["checked"]>('any-input-switch', defineAnyInputSwitch, [
  'inputId',
  'name',
  'required',
  'invalid',
  'helperText',
  'checked',
  'anyStyle',
  'styleClass',
  'disabled',
  'readonly',
  'trueValue',
  'falseValue',
  'anyTabIndex',
  'ariaLabelledBy',
  'pt',
  'unstyled',
  'externalStyles',
  'deviceMode',
  'valueChange',
  'aOnFocus',
  'aOnBlur'
], [
  'valueChange',
  'aOnFocus',
  'aOnBlur'
],
'checked', 'valueChange', undefined, undefined, { ssrProp, refs: ['anyStyle', 'styleClass', 'trueValue', 'falseValue', 'pt', 'externalStyles'] });


export const AnyInputText: StencilVueComponent<JSX.AnyInputText, JSX.AnyInputText["value"]> = /*@__PURE__*/ defineContainer<JSX.AnyInputText, JSX.AnyInputText["value"]>('any-input-text', defineAnyInputText, [
  'value',
  'inputId',
  'name',
  'label',
  'floatLabel',
  'floatLabelAnimation',
  'inputWrapperClass',
  'inputHolderClass',
  'disabled',
  'readonly',
  'placeholder',
  'rightIconClass',
  'leftIconClass',
  'inputStyle',
  'inputClass',
  'pt',
  'unstyled',
  'anyStyle',
  'styleClass',
  'externalStyles',
  'size',
  'maxlength',
  'anyTabIndex',
  'aTitle',
  'required',
  'invalid',
  'helperText',
  'autocomplete',
  'deviceMode',
  'valueChange'
], [
  'valueChange'
],
'value', 'valueChange', undefined, undefined, { ssrProp, refs: ['floatLabel', 'inputStyle', 'pt', 'anyStyle', 'styleClass', 'externalStyles'] });


export const AnyInputTextarea: StencilVueComponent<JSX.AnyInputTextarea, JSX.AnyInputTextarea["value"]> = /*@__PURE__*/ defineContainer<JSX.AnyInputTextarea, JSX.AnyInputTextarea["value"]>('any-input-textarea', defineAnyInputTextarea, [
  'inputId',
  'name',
  'label',
  'autoResize',
  'disabled',
  'readonly',
  'required',
  'invalid',
  'helperText',
  'placeholder',
  'spellcheck',
  'floatLabel',
  'floatLabelAnimation',
  'cols',
  'rows',
  'wrap',
  'autocapitalize',
  'inputWrapperClass',
  'pt',
  'unstyled',
  'anyStyle',
  'styleClass',
  'externalStyles',
  'deviceMode',
  'value',
  'aOnBlur',
  'aOnFocus',
  'aOnResize',
  'aOnInput',
  'valueChange'
], [
  'aOnBlur',
  'aOnFocus',
  'aOnResize',
  'aOnInput',
  'valueChange'
],
'value', 'valueChange', undefined, undefined, { ssrProp, refs: ['floatLabel', 'pt', 'anyStyle', 'styleClass', 'externalStyles'] });


export const AnyListbox: StencilVueComponent<JSX.AnyListbox, JSX.AnyListbox["value"]> = /*@__PURE__*/ defineContainer<JSX.AnyListbox, JSX.AnyListbox["value"]>('any-listbox', defineAnyListbox, [
  'options',
  'optionLabel',
  'inputId',
  'name',
  'optionValue',
  'value',
  'anyStyle',
  'pt',
  'unstyled',
  'styleClass',
  'externalStyles',
  'deviceMode',
  'ariaLabel',
  'listStyle',
  'disabled',
  'required',
  'invalid',
  'helperText',
  'readonly',
  'scrollerHeight',
  'virtualScroll',
  'multiple',
  'checkbox',
  'checkmark',
  'dataKey',
  'metaKeySelection',
  'showToggleAll',
  'filter',
  'group',
  'optionDisabled',
  'optionGroupChildren',
  'searchIcon',
  'filterValue',
  'filterBy',
  'filterMatchMode',
  'filterLocale',
  'emptyMessage',
  'emptyFilterMessage',
  'valueChange'
], [
  'valueChange'
],
'value', 'valueChange', undefined, undefined, { ssrProp, refs: ['options', 'value', 'anyStyle', 'pt', 'styleClass', 'externalStyles', 'listStyle'] });


export const AnyMenu: StencilVueComponent<JSX.AnyMenu> = /*@__PURE__*/ defineContainer<JSX.AnyMenu>('any-menu', defineAnyMenu, [
  'items',
  'orientation',
  'anyStyle',
  'styleClass',
  'ariaLabel',
  'pt',
  'unstyled',
  'externalStyles',
  'backLabel',
  'deviceMode',
  'aOnItemSelect'
], [
  'aOnItemSelect'
], undefined, undefined, undefined, undefined, { ssrProp, refs: ['items', 'anyStyle', 'pt', 'externalStyles'] });


export const AnyMenubar: StencilVueComponent<JSX.AnyMenubar> = /*@__PURE__*/ defineContainer<JSX.AnyMenubar>('any-menubar', defineAnyMenubar, [
  'items',
  'anyStyle',
  'styleClass',
  'ariaLabel',
  'header',
  'backLabel',
  'pt',
  'unstyled',
  'externalStyles',
  'deviceMode',
  'aOnItemSelect'
], [
  'aOnItemSelect'
], undefined, undefined, undefined, undefined, { ssrProp, refs: ['items', 'anyStyle', 'pt', 'externalStyles'] });


export const AnyMessage: StencilVueComponent<JSX.AnyMessage> = /*@__PURE__*/ defineContainer<JSX.AnyMessage>('any-message', defineAnyMessage, [
  'severity',
  'text',
  'icon',
  'showIcon',
  'closable',
  'closeAriaLabel',
  'life',
  'visible',
  'anyStyle',
  'styleClass',
  'pt',
  'unstyled',
  'externalStyles',
  'deviceMode',
  'visibleChange',
  'aOnClose'
], [
  'visibleChange',
  'aOnClose'
], undefined, undefined, undefined, undefined, { ssrProp, refs: ['anyStyle', 'pt', 'externalStyles'] });


export const AnyMultiselect: StencilVueComponent<JSX.AnyMultiselect, JSX.AnyMultiselect["value"]> = /*@__PURE__*/ defineContainer<JSX.AnyMultiselect, JSX.AnyMultiselect["value"]>('any-multiselect', defineAnyMultiselect, [
  'visible',
  'anyStyle',
  'pt',
  'unstyled',
  'styleClass',
  'externalStyles',
  'deviceMode',
  'header',
  'closeLabel',
  'doneLabel',
  'anyTabIndex',
  'clearIcon',
  'checkbox',
  'disabled',
  'dropdownIcon',
  'filter',
  'group',
  'inputId',
  'name',
  'dataKey',
  'label',
  'floatLabel',
  'floatLabelAnimation',
  'placeholder',
  'defaultLabel',
  'optionGroupChildren',
  'optionLabel',
  'options',
  'optionValue',
  'panelScrollHeight',
  'readonly',
  'required',
  'invalid',
  'helperText',
  'virtualScroll',
  'showAnimation',
  'hideAnimation',
  'value',
  'showToggleAll',
  'showClear',
  'display',
  'valueChange',
  'visibleChange',
  'aOnPanelShow',
  'aOnPanelShowStart',
  'aOnPanelHide',
  'aOnPanelHideStart',
  'aOnFocus',
  'aOnBlur',
  'aOnClick'
], [
  'valueChange',
  'visibleChange',
  'aOnPanelShow',
  'aOnPanelShowStart',
  'aOnPanelHide',
  'aOnPanelHideStart',
  'aOnFocus',
  'aOnBlur',
  'aOnClick'
],
'value', 'valueChange', undefined, undefined, { ssrProp, refs: ['anyStyle', 'pt', 'styleClass', 'externalStyles', 'floatLabel', 'options', 'value'] });


export const AnyPaginator: StencilVueComponent<JSX.AnyPaginator> = /*@__PURE__*/ defineContainer<JSX.AnyPaginator>('any-paginator', defineAnyPaginator, [
  'page',
  'rows',
  'totalRecords',
  'rowsPerPageOptions',
  'showRowsPerPage',
  'showPageLinks',
  'maxPageLinks',
  'showCurrentPageReport',
  'currentPageReportTemplate',
  'disabled',
  'pageStatusTemplate',
  'rowsPerPageLabel',
  'deviceMode',
  'anyStyle',
  'styleClass',
  'pt',
  'unstyled',
  'externalStyles',
  'pageChange'
], [
  'pageChange'
], undefined, undefined, undefined, undefined, { ssrProp, refs: ['rowsPerPageOptions', 'anyStyle', 'pt', 'externalStyles'] });


export const AnyPanel: StencilVueComponent<JSX.AnyPanel> = /*@__PURE__*/ defineContainer<JSX.AnyPanel>('any-panel', defineAnyPanel, [
  'header',
  'toggleable',
  'collapsed',
  'disabled',
  'toggleAriaLabel',
  'anyStyle',
  'styleClass',
  'pt',
  'unstyled',
  'externalStyles',
  'deviceMode',
  'collapsedChange'
], [
  'collapsedChange'
], undefined, undefined, undefined, undefined, { ssrProp, refs: ['anyStyle', 'pt', 'externalStyles'] });


export const AnyPassword: StencilVueComponent<JSX.AnyPassword, JSX.AnyPassword["value"]> = /*@__PURE__*/ defineContainer<JSX.AnyPassword, JSX.AnyPassword["value"]>('any-password', defineAnyPassword, [
  'value',
  'inputId',
  'name',
  'label',
  'floatLabel',
  'floatLabelAnimation',
  'placeholder',
  'disabled',
  'readonly',
  'required',
  'invalid',
  'helperText',
  'maxlength',
  'autocomplete',
  'toggleMask',
  'toggleLabel',
  'feedback',
  'promptLabel',
  'weakLabel',
  'mediumLabel',
  'strongLabel',
  'mediumRegex',
  'strongRegex',
  'showAnimation',
  'hideAnimation',
  'anyStyle',
  'styleClass',
  'pt',
  'unstyled',
  'externalStyles',
  'deviceMode',
  'valueChange',
  'aOnFocus',
  'aOnBlur'
], [
  'valueChange',
  'aOnFocus',
  'aOnBlur'
],
'value', 'valueChange', undefined, undefined, { ssrProp, refs: ['floatLabel', 'anyStyle', 'pt', 'externalStyles'] });


export const AnyPopover: StencilVueComponent<JSX.AnyPopover> = /*@__PURE__*/ defineContainer<JSX.AnyPopover>('any-popover', defineAnyPopover, [
  'visible',
  'target',
  'position',
  'dismissable',
  'closeOnEscape',
  'anyStyle',
  'styleClass',
  'contentStyleClass',
  'ariaLabel',
  'header',
  'pt',
  'unstyled',
  'externalStyles',
  'deviceMode',
  'visibleChange',
  'aOnShow',
  'aOnHide'
], [
  'visibleChange',
  'aOnShow',
  'aOnHide'
], undefined, undefined, undefined, undefined, { ssrProp, refs: ['target', 'anyStyle', 'pt', 'externalStyles'] });


export const AnyProgressBar: StencilVueComponent<JSX.AnyProgressBar> = /*@__PURE__*/ defineContainer<JSX.AnyProgressBar>('any-progress-bar', defineAnyProgressBar, [
  'value',
  'max',
  'mode',
  'showValue',
  'label',
  'unit',
  'respectReducedMotion',
  'striped',
  'animated',
  'anyStyle',
  'styleClass',
  'pt',
  'unstyled',
  'externalStyles',
  'deviceMode'
], [], undefined, undefined, undefined, undefined, { ssrProp, refs: ['anyStyle', 'pt', 'externalStyles'] });


export const AnyProgressSpinner: StencilVueComponent<JSX.AnyProgressSpinner> = /*@__PURE__*/ defineContainer<JSX.AnyProgressSpinner>('any-progress-spinner', defineAnyProgressSpinner, [
  'strokeWidth',
  'animationDuration',
  'ariaLabel',
  'anyStyle',
  'styleClass',
  'pt',
  'unstyled',
  'externalStyles',
  'deviceMode'
], [], undefined, undefined, undefined, undefined, { ssrProp, refs: ['anyStyle', 'pt', 'externalStyles'] });


export const AnyRadioButton: StencilVueComponent<JSX.AnyRadioButton, JSX.AnyRadioButton["value"]> = /*@__PURE__*/ defineContainer<JSX.AnyRadioButton, JSX.AnyRadioButton["value"]>('any-radio-button', defineAnyRadioButton, [
  'value',
  'inputId',
  'label',
  'anyStyle',
  'styleClass',
  'labelStyleClass',
  'pt',
  'unstyled',
  'externalStyles',
  'deviceMode',
  'disabled',
  'readonly',
  'name',
  'required',
  'invalid',
  'helperText',
  'anyTabIndex',
  'aOnSelect',
  'aOnFocus',
  'aOnBlur'
], [
  'aOnSelect',
  'aOnFocus',
  'aOnBlur'
],
'value', 'valueChange', undefined, undefined, { ssrProp, refs: ['value', 'anyStyle', 'styleClass', 'pt', 'externalStyles'] });


export const AnyRadioGroup: StencilVueComponent<JSX.AnyRadioGroup, JSX.AnyRadioGroup["value"]> = /*@__PURE__*/ defineContainer<JSX.AnyRadioGroup, JSX.AnyRadioGroup["value"]>('any-radio-group', defineAnyRadioGroup, [
  'allowEmptySelection',
  'name',
  'disabled',
  'readonly',
  'required',
  'invalid',
  'helperText',
  'value',
  'pt',
  'unstyled',
  'anyStyle',
  'styleClass',
  'externalStyles',
  'deviceMode',
  'valueChange'
], [
  'valueChange'
],
'value', 'valueChange', undefined, undefined, { ssrProp, refs: ['value', 'pt', 'anyStyle', 'styleClass', 'externalStyles'] });


export const AnyRating: StencilVueComponent<JSX.AnyRating, JSX.AnyRating["value"]> = /*@__PURE__*/ defineContainer<JSX.AnyRating, JSX.AnyRating["value"]>('any-rating', defineAnyRating, [
  'value',
  'stars',
  'cancel',
  'selectedIcon',
  'unselectedIcon',
  'name',
  'disabled',
  'readonly',
  'required',
  'invalid',
  'helperText',
  'starLabel',
  'anyStyle',
  'styleClass',
  'pt',
  'unstyled',
  'externalStyles',
  'deviceMode',
  'valueChange',
  'aOnFocus',
  'aOnBlur'
], [
  'valueChange',
  'aOnFocus',
  'aOnBlur'
],
'value', 'valueChange', undefined, undefined, { ssrProp, refs: ['anyStyle', 'pt', 'externalStyles'] });


export const AnyRippleEffect: StencilVueComponent<JSX.AnyRippleEffect> = /*@__PURE__*/ defineContainer<JSX.AnyRippleEffect>('any-ripple-effect', defineAnyRippleEffect, [
  'type',
  'deviceMode',
  'anyStyle',
  'pt',
  'unstyled',
  'styleClass',
  'externalStyles'
], [], undefined, undefined, undefined, undefined, { ssrProp, refs: ['anyStyle', 'pt', 'styleClass', 'externalStyles'] });


export const AnySelectButton: StencilVueComponent<JSX.AnySelectButton, JSX.AnySelectButton["value"]> = /*@__PURE__*/ defineContainer<JSX.AnySelectButton, JSX.AnySelectButton["value"]>('any-select-button', defineAnySelectButton, [
  'options',
  'optionLabel',
  'optionValue',
  'optionDisabled',
  'optionIcon',
  'value',
  'multiple',
  'allowEmpty',
  'size',
  'inputId',
  'name',
  'disabled',
  'readonly',
  'required',
  'invalid',
  'helperText',
  'ariaLabel',
  'ariaLabelledBy',
  'anyStyle',
  'styleClass',
  'pt',
  'unstyled',
  'externalStyles',
  'deviceMode',
  'valueChange',
  'aOnFocus',
  'aOnBlur'
], [
  'valueChange',
  'aOnFocus',
  'aOnBlur'
],
'value', 'valueChange', undefined, undefined, { ssrProp, refs: ['options', 'value', 'anyStyle', 'pt', 'externalStyles'] });


export const AnySkeleton: StencilVueComponent<JSX.AnySkeleton> = /*@__PURE__*/ defineContainer<JSX.AnySkeleton>('any-skeleton', defineAnySkeleton, [
  'width',
  'height',
  'shape',
  'animation',
  'respectReducedMotion',
  'borderRadius',
  'anyStyle',
  'styleClass',
  'pt',
  'unstyled',
  'externalStyles',
  'deviceMode'
], [], undefined, undefined, undefined, undefined, { ssrProp, refs: ['anyStyle', 'pt', 'externalStyles'] });


export const AnySlider: StencilVueComponent<JSX.AnySlider, JSX.AnySlider["value"]> = /*@__PURE__*/ defineContainer<JSX.AnySlider, JSX.AnySlider["value"]>('any-slider', defineAnySlider, [
  'value',
  'min',
  'max',
  'step',
  'range',
  'orientation',
  'tooltip',
  'showTicks',
  'valueFormat',
  'inputId',
  'name',
  'disabled',
  'readonly',
  'required',
  'invalid',
  'helperText',
  'ariaLabel',
  'ariaLabelledBy',
  'anyStyle',
  'styleClass',
  'pt',
  'unstyled',
  'externalStyles',
  'deviceMode',
  'valueChange',
  'aOnSlideEnd',
  'aOnFocus',
  'aOnBlur'
], [
  'valueChange',
  'aOnSlideEnd',
  'aOnFocus',
  'aOnBlur'
],
'value', 'valueChange', undefined, undefined, { ssrProp, refs: ['valueFormat', 'anyStyle', 'pt', 'externalStyles'] });


export const AnySplitter: StencilVueComponent<JSX.AnySplitter> = /*@__PURE__*/ defineContainer<JSX.AnySplitter>('any-splitter', defineAnySplitter, [
  'layout',
  'gutterSize',
  'step',
  'disabled',
  'stateKey',
  'stateStorage',
  'mobileLayout',
  'anyStyle',
  'styleClass',
  'pt',
  'unstyled',
  'externalStyles',
  'deviceMode',
  'aOnResizeStart',
  'aOnResizeEnd'
], [
  'aOnResizeStart',
  'aOnResizeEnd'
], undefined, undefined, undefined, undefined, { ssrProp, refs: ['anyStyle', 'pt', 'externalStyles'] });


export const AnySplitterPanel: StencilVueComponent<JSX.AnySplitterPanel> = /*@__PURE__*/ defineContainer<JSX.AnySplitterPanel>('any-splitter-panel', defineAnySplitterPanel, [
  'size',
  'minSize',
  'gutterAriaLabel',
  'anyStyle',
  'styleClass',
  'pt',
  'unstyled',
  'externalStyles',
  'deviceMode',
  'placement'
], [], undefined, undefined, undefined, undefined, { ssrProp, refs: ['anyStyle', 'pt', 'externalStyles', 'placement'] });


export const AnyTabPanel: StencilVueComponent<JSX.AnyTabPanel> = /*@__PURE__*/ defineContainer<JSX.AnyTabPanel>('any-tab-panel', defineAnyTabPanel, [
  'header',
  'disabled',
  'selected'
], [], undefined, undefined, undefined, undefined, { ssrProp });


export const AnyTabView: StencilVueComponent<JSX.AnyTabView> = /*@__PURE__*/ defineContainer<JSX.AnyTabView>('any-tab-view', defineAnyTabView, [
  'activeIndex',
  'anyStyle',
  'styleClass',
  'pt',
  'unstyled',
  'externalStyles',
  'swipeable',
  'deviceMode',
  'aOnTabChange'
], [
  'aOnTabChange'
], undefined, undefined, undefined, undefined, { ssrProp, refs: ['anyStyle', 'pt', 'externalStyles'] });


export const AnyTag: StencilVueComponent<JSX.AnyTag> = /*@__PURE__*/ defineContainer<JSX.AnyTag>('any-tag', defineAnyTag, [
  'value',
  'severity',
  'rounded',
  'icon',
  'anyStyle',
  'styleClass',
  'pt',
  'unstyled',
  'externalStyles',
  'deviceMode'
], [], undefined, undefined, undefined, undefined, { ssrProp, refs: ['anyStyle', 'pt', 'externalStyles'] });


export const AnyToast: StencilVueComponent<JSX.AnyToast> = /*@__PURE__*/ defineContainer<JSX.AnyToast>('any-toast', defineAnyToast, [
  'position',
  'maxWidth',
  'baseZIndex',
  'ariaLabel',
  'group',
  'mobileStackLimit',
  'deviceMode',
  'anyStyle',
  'pt',
  'unstyled',
  'styleClass',
  'externalStyles'
], [], undefined, undefined, undefined, undefined, { ssrProp, refs: ['anyStyle', 'pt', 'styleClass', 'externalStyles'] });


export const AnyToggleButton: StencilVueComponent<JSX.AnyToggleButton, JSX.AnyToggleButton["checked"]> = /*@__PURE__*/ defineContainer<JSX.AnyToggleButton, JSX.AnyToggleButton["checked"]>('any-toggle-button', defineAnyToggleButton, [
  'checked',
  'checkedLabel',
  'uncheckedLabel',
  'checkedIcon',
  'uncheckedIcon',
  'iconPos',
  'size',
  'inputId',
  'name',
  'disabled',
  'readonly',
  'required',
  'invalid',
  'helperText',
  'ariaLabel',
  'ariaLabelledBy',
  'anyTabIndex',
  'anyStyle',
  'styleClass',
  'pt',
  'unstyled',
  'externalStyles',
  'deviceMode',
  'valueChange',
  'aOnFocus',
  'aOnBlur'
], [
  'valueChange',
  'aOnFocus',
  'aOnBlur'
],
'checked', 'valueChange', undefined, undefined, { ssrProp, refs: ['anyStyle', 'pt', 'externalStyles'] });


export const AnyToolbar: StencilVueComponent<JSX.AnyToolbar> = /*@__PURE__*/ defineContainer<JSX.AnyToolbar>('any-toolbar', defineAnyToolbar, [
  'ariaLabel',
  'overflow',
  'anyStyle',
  'styleClass',
  'pt',
  'unstyled',
  'externalStyles',
  'deviceMode'
], [], undefined, undefined, undefined, undefined, { ssrProp, refs: ['anyStyle', 'pt', 'externalStyles'] });


export const AnyTooltip: StencilVueComponent<JSX.AnyTooltip> = /*@__PURE__*/ defineContainer<JSX.AnyTooltip>('any-tooltip', defineAnyTooltip, [
  'content',
  'target',
  'position',
  'showDelay',
  'hideDelay',
  'touchHideDelay',
  'disabled',
  'anyStyle',
  'styleClass',
  'contentStyleClass',
  'ariaLabel',
  'pt',
  'unstyled',
  'externalStyles',
  'deviceMode',
  'aOnShow',
  'aOnHide'
], [
  'aOnShow',
  'aOnHide'
], undefined, undefined, undefined, undefined, { ssrProp, refs: ['target', 'anyStyle', 'pt', 'externalStyles'] });


export const AnyTree: StencilVueComponent<JSX.AnyTree> = /*@__PURE__*/ defineContainer<JSX.AnyTree>('any-tree', defineAnyTree, [
  'nodes',
  'selectionMode',
  'checkbox',
  'expandedKeys',
  'selectedKeys',
  'disabled',
  'emptyMessage',
  'deviceMode',
  'anyStyle',
  'styleClass',
  'pt',
  'unstyled',
  'externalStyles',
  'aOnNodeSelect',
  'aOnNodeToggle',
  'treeSelectionChange'
], [
  'aOnNodeSelect',
  'aOnNodeToggle',
  'treeSelectionChange'
], undefined, undefined, undefined, undefined, { ssrProp, refs: ['nodes', 'expandedKeys', 'selectedKeys', 'anyStyle', 'pt', 'externalStyles'] });


export const AnyTreeTable: StencilVueComponent<JSX.AnyTreeTable> = /*@__PURE__*/ defineContainer<JSX.AnyTreeTable>('any-tree-table', defineAnyTreeTable, [
  'value',
  'columns',
  'expandedKeys',
  'selectionMode',
  'selectedKeys',
  'sortField',
  'sortOrder',
  'filters',
  'filterMode',
  'globalFilter',
  'loading',
  'disabled',
  'emptyMessage',
  'emptyFilterMessage',
  'deviceMode',
  'anyStyle',
  'styleClass',
  'pt',
  'unstyled',
  'externalStyles',
  'aOnNodeToggle',
  'selectedKeysChange',
  'sortChange',
  'filterChange'
], [
  'aOnNodeToggle',
  'selectedKeysChange',
  'sortChange',
  'filterChange'
], undefined, undefined, undefined, undefined, { ssrProp, refs: ['value', 'columns', 'expandedKeys', 'selectedKeys', 'filters', 'anyStyle', 'pt', 'externalStyles'] });


export const AnyVirtualScroller: StencilVueComponent<JSX.AnyVirtualScroller> = /*@__PURE__*/ defineContainer<JSX.AnyVirtualScroller>('any-virtual-scroller', defineAnyVirtualScroller, [
  'items',
  'scrollerHeight',
  'itemSize',
  'lazy',
  'rowsPerPage',
  'anyStyle',
  'deviceMode',
  'pt',
  'unstyled',
  'styleClass',
  'itemTag',
  'contentElemTag',
  'emptyMessage',
  'delay',
  'contentElemClass',
  'scrollElemClass',
  'itemElemClass',
  'aOnScrollProgress',
  'aOnClusterChange',
  'aOnClusterWillChange',
  'aOnLazyLoad',
  'aOnItemClick'
], [
  'aOnScrollProgress',
  'aOnClusterChange',
  'aOnClusterWillChange',
  'aOnLazyLoad',
  'aOnItemClick'
], undefined, undefined, undefined, undefined, { ssrProp, refs: ['items', 'scrollerHeight', 'anyStyle', 'pt'] });


