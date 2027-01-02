/* tslint:disable */
/* auto-generated angular directive proxies */
import { ChangeDetectionStrategy, ChangeDetectorRef, Component, ElementRef, EventEmitter, Output, NgZone } from '@angular/core';

import { ProxyCmp } from './angular-component-lib/utils';

import type { Components } from '@anywhere-ui/core/dist/components';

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
import { defineCustomElement as defineAnyOverlay } from '@anywhere-ui/core/dist/components/any-overlay.js';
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
@ProxyCmp({
  defineCustomElementFn: defineAnyAccordion,
  inputs: ['activeIndex', 'anyStyle', 'collapsible', 'deviceMode', 'disabled', 'externalStyles', 'multiple', 'pt', 'styleClass', 'unstyled']
})
@Component({
  selector: 'any-accordion',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: '<ng-content></ng-content>',
  // eslint-disable-next-line @angular-eslint/no-inputs-metadata-property
  inputs: ['activeIndex', 'anyStyle', 'collapsible', 'deviceMode', 'disabled', 'externalStyles', 'multiple', 'pt', 'styleClass', 'unstyled'],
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
  defineCustomElementFn: defineAnyAccordionPanel,
  inputs: ['anyStyle', 'deviceMode', 'disabled', 'externalStyles', 'header', 'pt', 'selected', 'styleClass', 'unstyled']
})
@Component({
  selector: 'any-accordion-panel',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: '<ng-content></ng-content>',
  // eslint-disable-next-line @angular-eslint/no-inputs-metadata-property
  inputs: ['anyStyle', 'deviceMode', 'disabled', 'externalStyles', 'header', 'pt', 'selected', 'styleClass', 'unstyled'],
  outputs: ['aOnToggle'],
})
export class AnyAccordionPanel {
  protected el: HTMLAnyAccordionPanelElement;
  @Output() aOnToggle = new EventEmitter<AnyAccordionPanelCustomEvent<{ panel: HTMLElement }>>();
  constructor(c: ChangeDetectorRef, r: ElementRef, protected z: NgZone) {
    c.detach();
    this.el = r.nativeElement;
  }
}


import type { AnyAccordionPanelCustomEvent } from '@anywhere-ui/core/dist/components';

export declare interface AnyAccordionPanel extends Components.AnyAccordionPanel {
  /**
   * Emitted when the header is activated; the accordion opens or closes the
panel.
   */
  aOnToggle: EventEmitter<AnyAccordionPanelCustomEvent<{ panel: HTMLElement }>>;
}


@ProxyCmp({
  defineCustomElementFn: defineAnyAutocomplete,
  inputs: ['allowCustom', 'anyStyle', 'closeLabel', 'delay', 'deviceMode', 'disabled', 'doneLabel', 'dropdown', 'dropdownLabel', 'dropdownMode', 'emptyMessage', 'externalStyles', 'filter', 'filterMatchMode', 'floatLabel', 'floatLabelAnimation', 'header', 'helperText', 'hideAnimation', 'inputId', 'invalid', 'label', 'loading', 'minLength', 'multiple', 'name', 'optionLabel', 'optionValue', 'options', 'panelScrollHeight', 'placeholder', 'pt', 'readonly', 'required', 'showAnimation', 'showClear', 'styleClass', 'unstyled', 'value']
})
@Component({
  selector: 'any-autocomplete',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: '<ng-content></ng-content>',
  // eslint-disable-next-line @angular-eslint/no-inputs-metadata-property
  inputs: ['allowCustom', 'anyStyle', 'closeLabel', 'delay', 'deviceMode', 'disabled', 'doneLabel', 'dropdown', 'dropdownLabel', 'dropdownMode', 'emptyMessage', 'externalStyles', 'filter', 'filterMatchMode', 'floatLabel', 'floatLabelAnimation', 'header', 'helperText', 'hideAnimation', 'inputId', 'invalid', 'label', 'loading', 'minLength', 'multiple', 'name', 'optionLabel', 'optionValue', 'options', 'panelScrollHeight', 'placeholder', 'pt', 'readonly', 'required', 'showAnimation', 'showClear', 'styleClass', 'unstyled', 'value'],
  outputs: ['valueChange', 'aOnQuery', 'aOnFocus', 'aOnBlur', 'aOnClear'],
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


import type { AnyAutocompleteCustomEvent } from '@anywhere-ui/core/dist/components';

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
  defineCustomElementFn: defineAnyAvatar,
  inputs: ['anyStyle', 'ariaLabel', 'deviceMode', 'externalStyles', 'icon', 'image', 'imageAlt', 'label', 'pt', 'shape', 'size', 'styleClass', 'unstyled']
})
@Component({
  selector: 'any-avatar',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: '<ng-content></ng-content>',
  // eslint-disable-next-line @angular-eslint/no-inputs-metadata-property
  inputs: ['anyStyle', 'ariaLabel', 'deviceMode', 'externalStyles', 'icon', 'image', 'imageAlt', 'label', 'pt', 'shape', 'size', 'styleClass', 'unstyled'],
  outputs: ['aOnImageError'],
})
export class AnyAvatar {
  protected el: HTMLAnyAvatarElement;
  @Output() aOnImageError = new EventEmitter<AnyAvatarCustomEvent<IAnyAvatarAvatarImageErrorEvent>>();
  constructor(c: ChangeDetectorRef, r: ElementRef, protected z: NgZone) {
    c.detach();
    this.el = r.nativeElement;
  }
}


import type { AnyAvatarCustomEvent } from '@anywhere-ui/core/dist/components';
import type { AvatarImageErrorEvent as IAnyAvatarAvatarImageErrorEvent } from '@anywhere-ui/core/dist/components';

export declare interface AnyAvatar extends Components.AnyAvatar {
  /**
   * Emitted when the image fails to load; the avatar then shows its label or icon.
   */
  aOnImageError: EventEmitter<AnyAvatarCustomEvent<IAnyAvatarAvatarImageErrorEvent>>;
}


@ProxyCmp({
  defineCustomElementFn: defineAnyAvatarGroup,
  inputs: ['anyStyle', 'ariaLabel', 'deviceMode', 'externalStyles', 'max', 'pt', 'styleClass', 'unstyled']
})
@Component({
  selector: 'any-avatar-group',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: '<ng-content></ng-content>',
  // eslint-disable-next-line @angular-eslint/no-inputs-metadata-property
  inputs: ['anyStyle', 'ariaLabel', 'deviceMode', 'externalStyles', 'max', 'pt', 'styleClass', 'unstyled'],
})
export class AnyAvatarGroup {
  protected el: HTMLAnyAvatarGroupElement;
  constructor(c: ChangeDetectorRef, r: ElementRef, protected z: NgZone) {
    c.detach();
    this.el = r.nativeElement;
  }
}


export declare interface AnyAvatarGroup extends Components.AnyAvatarGroup {}


@ProxyCmp({
  defineCustomElementFn: defineAnyBadge,
  inputs: ['anyStyle', 'deviceMode', 'dot', 'externalStyles', 'pt', 'severity', 'size', 'styleClass', 'unstyled', 'value']
})
@Component({
  selector: 'any-badge',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: '<ng-content></ng-content>',
  // eslint-disable-next-line @angular-eslint/no-inputs-metadata-property
  inputs: ['anyStyle', 'deviceMode', 'dot', 'externalStyles', 'pt', 'severity', 'size', 'styleClass', 'unstyled', 'value'],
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
  defineCustomElementFn: defineAnyBadgeOverlay,
  inputs: ['styleClass']
})
@Component({
  selector: 'any-badge-overlay',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: '<ng-content></ng-content>',
  // eslint-disable-next-line @angular-eslint/no-inputs-metadata-property
  inputs: ['styleClass'],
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
  defineCustomElementFn: defineAnyBreadcrumb,
  inputs: ['anyStyle', 'ariaLabel', 'deviceMode', 'externalStyles', 'items', 'overflowLabel', 'pt', 'separator', 'styleClass', 'unstyled']
})
@Component({
  selector: 'any-breadcrumb',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: '<ng-content></ng-content>',
  // eslint-disable-next-line @angular-eslint/no-inputs-metadata-property
  inputs: ['anyStyle', 'ariaLabel', 'deviceMode', 'externalStyles', 'items', 'overflowLabel', 'pt', 'separator', 'styleClass', 'unstyled'],
  outputs: ['aOnItemSelect'],
})
export class AnyBreadcrumb {
  protected el: HTMLAnyBreadcrumbElement;
  @Output() aOnItemSelect = new EventEmitter<AnyBreadcrumbCustomEvent<IAnyBreadcrumbMenuItemCommandEvent>>();
  constructor(c: ChangeDetectorRef, r: ElementRef, protected z: NgZone) {
    c.detach();
    this.el = r.nativeElement;
  }
}


import type { AnyBreadcrumbCustomEvent } from '@anywhere-ui/core/dist/components';
import type { MenuItemCommandEvent as IAnyBreadcrumbMenuItemCommandEvent } from '@anywhere-ui/core/dist/components';

export declare interface AnyBreadcrumb extends Components.AnyBreadcrumb {
  /**
   * Emitted when an item is selected (also from the mobile sheet).
   */
  aOnItemSelect: EventEmitter<AnyBreadcrumbCustomEvent<IAnyBreadcrumbMenuItemCommandEvent>>;
}


@ProxyCmp({
  defineCustomElementFn: defineAnyButton,
  inputs: ['anyStyle', 'badge', 'badgeClass', 'deviceMode', 'disabled', 'externalStyles', 'icon', 'iconHeight', 'iconPos', 'iconWidth', 'label', 'loading', 'loadingIcon', 'loadingIconStyleClass', 'pt', 'ripple', 'styleClass', 'type', 'unstyled'],
  methods: ['getNativeElement', 'resetRipple']
})
@Component({
  selector: 'any-button',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: '<ng-content></ng-content>',
  // eslint-disable-next-line @angular-eslint/no-inputs-metadata-property
  inputs: ['anyStyle', 'badge', 'badgeClass', 'deviceMode', 'disabled', 'externalStyles', 'icon', 'iconHeight', 'iconPos', 'iconWidth', 'label', 'loading', 'loadingIcon', 'loadingIconStyleClass', 'pt', 'ripple', 'styleClass', 'type', 'unstyled'],
  outputs: ['aOnClick', 'aOnFocus', 'aOnBlur'],
})
export class AnyButton {
  protected el: HTMLAnyButtonElement;
  @Output() aOnClick = new EventEmitter<AnyButtonCustomEvent<MouseEvent>>();
  @Output() aOnFocus = new EventEmitter<AnyButtonCustomEvent<FocusEvent>>();
  @Output() aOnBlur = new EventEmitter<AnyButtonCustomEvent<FocusEvent>>();
  constructor(c: ChangeDetectorRef, r: ElementRef, protected z: NgZone) {
    c.detach();
    this.el = r.nativeElement;
  }
}


import type { AnyButtonCustomEvent } from '@anywhere-ui/core/dist/components';

export declare interface AnyButton extends Components.AnyButton {
  /**
   * Callback to execute when button is clicked.
   */
  aOnClick: EventEmitter<AnyButtonCustomEvent<MouseEvent>>;
  /**
   * Callback to execute when button is focused.
   */
  aOnFocus: EventEmitter<AnyButtonCustomEvent<FocusEvent>>;
  /**
   * Callback to execute when button loses focus.
   */
  aOnBlur: EventEmitter<AnyButtonCustomEvent<FocusEvent>>;
}


@ProxyCmp({
  defineCustomElementFn: defineAnyCard,
  inputs: ['anyStyle', 'deviceMode', 'externalStyles', 'header', 'pt', 'styleClass', 'subtitle', 'unstyled']
})
@Component({
  selector: 'any-card',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: '<ng-content></ng-content>',
  // eslint-disable-next-line @angular-eslint/no-inputs-metadata-property
  inputs: ['anyStyle', 'deviceMode', 'externalStyles', 'header', 'pt', 'styleClass', 'subtitle', 'unstyled'],
})
export class AnyCard {
  protected el: HTMLAnyCardElement;
  constructor(c: ChangeDetectorRef, r: ElementRef, protected z: NgZone) {
    c.detach();
    this.el = r.nativeElement;
  }
}


export declare interface AnyCard extends Components.AnyCard {}


@ProxyCmp({
  defineCustomElementFn: defineAnyCheckbox,
  inputs: ['anyStyle', 'anyTabIndex', 'binary', 'checkboxIcon', 'checked', 'deviceMode', 'disabled', 'externalStyles', 'helperText', 'indeterminate', 'inputId', 'invalid', 'label', 'labelStyleClass', 'name', 'pt', 'readonly', 'required', 'styleClass', 'unstyled', 'value'],
  methods: ['setFocus']
})
@Component({
  selector: 'any-checkbox',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: '<ng-content></ng-content>',
  // eslint-disable-next-line @angular-eslint/no-inputs-metadata-property
  inputs: ['anyStyle', 'anyTabIndex', 'binary', 'checkboxIcon', 'checked', 'deviceMode', 'disabled', 'externalStyles', 'helperText', 'indeterminate', 'inputId', 'invalid', 'label', 'labelStyleClass', 'name', 'pt', 'readonly', 'required', 'styleClass', 'unstyled', 'value'],
  outputs: ['valueChange', 'aOnFocus', 'aOnBlur'],
})
export class AnyCheckbox {
  protected el: HTMLAnyCheckboxElement;
  @Output() valueChange = new EventEmitter<AnyCheckboxCustomEvent<IAnyCheckboxCheckboxChangeEvent>>();
  @Output() aOnFocus = new EventEmitter<AnyCheckboxCustomEvent<void>>();
  @Output() aOnBlur = new EventEmitter<AnyCheckboxCustomEvent<void>>();
  constructor(c: ChangeDetectorRef, r: ElementRef, protected z: NgZone) {
    c.detach();
    this.el = r.nativeElement;
  }
}


import type { AnyCheckboxCustomEvent } from '@anywhere-ui/core/dist/components';
import type { CheckboxChangeEvent as IAnyCheckboxCheckboxChangeEvent } from '@anywhere-ui/core/dist/components';

export declare interface AnyCheckbox extends Components.AnyCheckbox {
  /**
   * Emitted when the box is checked or unchecked: `checked` and, for a `binary` box, the new state as `value`.
   */
  valueChange: EventEmitter<AnyCheckboxCustomEvent<IAnyCheckboxCheckboxChangeEvent>>;
  /**
   * Emitted when the toggle has focus.
   */
  aOnFocus: EventEmitter<AnyCheckboxCustomEvent<void>>;
  /**
   * Emitted when the toggle loses focus.
   */
  aOnBlur: EventEmitter<AnyCheckboxCustomEvent<void>>;
}


@ProxyCmp({
  defineCustomElementFn: defineAnyChip,
  inputs: ['anyStyle', 'anyTabIndex', 'deviceMode', 'disabled', 'externalStyles', 'icon', 'image', 'imageAlt', 'label', 'pt', 'removable', 'removeAriaLabel', 'removeIcon', 'styleClass', 'unstyled']
})
@Component({
  selector: 'any-chip',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: '<ng-content></ng-content>',
  // eslint-disable-next-line @angular-eslint/no-inputs-metadata-property
  inputs: ['anyStyle', 'anyTabIndex', 'deviceMode', 'disabled', 'externalStyles', 'icon', 'image', 'imageAlt', 'label', 'pt', 'removable', 'removeAriaLabel', 'removeIcon', 'styleClass', 'unstyled'],
  outputs: ['aOnRemove'],
})
export class AnyChip {
  protected el: HTMLAnyChipElement;
  @Output() aOnRemove = new EventEmitter<AnyChipCustomEvent<IAnyChipChipRemoveEvent>>();
  constructor(c: ChangeDetectorRef, r: ElementRef, protected z: NgZone) {
    c.detach();
    this.el = r.nativeElement;
  }
}


import type { AnyChipCustomEvent } from '@anywhere-ui/core/dist/components';
import type { ChipRemoveEvent as IAnyChipChipRemoveEvent } from '@anywhere-ui/core/dist/components';

export declare interface AnyChip extends Components.AnyChip {
  /**
   * Emitted when the remove button is clicked or activated with Enter,
Space, Backspace or Delete. The chip hides itself unless the event is
cancelled with `preventDefault()`, for example when a list re-renders it.
   */
  aOnRemove: EventEmitter<AnyChipCustomEvent<IAnyChipChipRemoveEvent>>;
}


@ProxyCmp({
  defineCustomElementFn: defineAnyConfirmDialog,
  inputs: ['acceptLabel', 'anyStyle', 'deviceMode', 'externalStyles', 'header', 'message', 'pt', 'rejectLabel', 'severity', 'styleClass', 'unstyled', 'visible']
})
@Component({
  selector: 'any-confirm-dialog',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: '<ng-content></ng-content>',
  // eslint-disable-next-line @angular-eslint/no-inputs-metadata-property
  inputs: ['acceptLabel', 'anyStyle', 'deviceMode', 'externalStyles', 'header', 'message', 'pt', 'rejectLabel', 'severity', 'styleClass', 'unstyled', 'visible'],
  outputs: ['aOnAccept', 'aOnReject', 'visibleChange'],
})
export class AnyConfirmDialog {
  protected el: HTMLAnyConfirmDialogElement;
  @Output() aOnAccept = new EventEmitter<AnyConfirmDialogCustomEvent<void>>();
  @Output() aOnReject = new EventEmitter<AnyConfirmDialogCustomEvent<void>>();
  @Output() visibleChange = new EventEmitter<AnyConfirmDialogCustomEvent<boolean>>();
  constructor(c: ChangeDetectorRef, r: ElementRef, protected z: NgZone) {
    c.detach();
    this.el = r.nativeElement;
  }
}


import type { AnyConfirmDialogCustomEvent } from '@anywhere-ui/core/dist/components';

export declare interface AnyConfirmDialog extends Components.AnyConfirmDialog {
  /**
   * Emitted when the user clicks the accept button.
   */
  aOnAccept: EventEmitter<AnyConfirmDialogCustomEvent<void>>;
  /**
   * Emitted when the user clicks the reject button.
   */
  aOnReject: EventEmitter<AnyConfirmDialogCustomEvent<void>>;
  /**
   * Emitted with `false` when the confirmation closes: accept, reject, Escape, the backdrop or a swipe.
   */
  visibleChange: EventEmitter<AnyConfirmDialogCustomEvent<boolean>>;
}


@ProxyCmp({
  defineCustomElementFn: defineAnyContextmenu,
  inputs: ['anyStyle', 'backLabel', 'deviceMode', 'disabled', 'externalStyles', 'header', 'items', 'pt', 'styleClass', 'target', 'unstyled'],
  methods: ['openAt', 'close']
})
@Component({
  selector: 'any-contextmenu',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: '<ng-content></ng-content>',
  // eslint-disable-next-line @angular-eslint/no-inputs-metadata-property
  inputs: ['anyStyle', 'backLabel', 'deviceMode', 'disabled', 'externalStyles', 'header', 'items', 'pt', 'styleClass', 'target', 'unstyled'],
  outputs: ['aOnItemSelect', 'aOnShow', 'aOnHide'],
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


import type { AnyContextmenuCustomEvent } from '@anywhere-ui/core/dist/components';
import type { MenuItemCommandEvent as IAnyContextmenuMenuItemCommandEvent } from '@anywhere-ui/core/dist/components';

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
  defineCustomElementFn: defineAnyDataTable,
  inputs: ['aggregateScope', 'anyStyle', 'columnOrder', 'columnResizeMode', 'columnWidths', 'columns', 'contextMenuSelection', 'csvSeparator', 'dataKey', 'density', 'deviceMode', 'disabled', 'editMode', 'emptyFilterMessage', 'emptyMessage', 'expandableRowGroups', 'expandedRowGroups', 'expandedRows', 'exportFilename', 'externalStyles', 'filterDelay', 'filterDisplay', 'filters', 'globalFilter', 'groupFooter', 'groupHeader', 'groupRowsBy', 'hiddenColumns', 'lazy', 'loading', 'loadingRows', 'mobileLayout', 'multiSortMeta', 'page', 'paginator', 'pt', 'readonly', 'reorderableColumns', 'resizableColumns', 'rowClass', 'rowExpansion', 'rowStyle', 'rows', 'scrollViewportHeight', 'scrollable', 'selectAllScope', 'selection', 'selectionMode', 'showColumnChooser', 'showCurrentPageReport', 'showFilterChips', 'showSelectAll', 'sortField', 'sortMode', 'sortOrder', 'stateKey', 'stateStorage', 'stripedRows', 'styleClass', 'totalRecords', 'unstyled', 'value', 'virtualRowHeight', 'virtualScroll'],
  methods: ['getState', 'clearState', 'reload', 'setColumnVisible', 'setFilter', 'clearFilters', 'exportCSV', 'print', 'startEdit', 'saveEdit', 'cancelEdit', 'selectAll', 'clearSelection']
})
@Component({
  selector: 'any-data-table',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: '<ng-content></ng-content>',
  // eslint-disable-next-line @angular-eslint/no-inputs-metadata-property
  inputs: ['aggregateScope', 'anyStyle', 'columnOrder', 'columnResizeMode', 'columnWidths', 'columns', 'contextMenuSelection', 'csvSeparator', 'dataKey', 'density', 'deviceMode', 'disabled', 'editMode', 'emptyFilterMessage', 'emptyMessage', 'expandableRowGroups', 'expandedRowGroups', 'expandedRows', 'exportFilename', 'externalStyles', 'filterDelay', 'filterDisplay', 'filters', 'globalFilter', 'groupFooter', 'groupHeader', 'groupRowsBy', 'hiddenColumns', 'lazy', 'loading', 'loadingRows', 'mobileLayout', 'multiSortMeta', 'page', 'paginator', 'pt', 'readonly', 'reorderableColumns', 'resizableColumns', 'rowClass', 'rowExpansion', 'rowStyle', 'rows', 'scrollViewportHeight', 'scrollable', 'selectAllScope', 'selection', 'selectionMode', 'showColumnChooser', 'showCurrentPageReport', 'showFilterChips', 'showSelectAll', 'sortField', 'sortMode', 'sortOrder', 'stateKey', 'stateStorage', 'stripedRows', 'styleClass', 'totalRecords', 'unstyled', 'value', 'virtualRowHeight', 'virtualScroll'],
  outputs: ['sortChange', 'rowSelectionChange', 'aOnSelectionClear', 'pageChange', 'filterChange', 'columnVisibilityChange', 'aOnLazyLoad', 'aOnStateRestore', 'aOnRowClick', 'aOnRowDblClick', 'aOnRowContextMenu', 'cellSelectionChange', 'aOnRowToggle', 'aOnRowGroupToggle', 'aOnRowReorder', 'aOnColumnResize', 'aOnColumnReorder', 'aOnEditInit', 'aOnEditComplete', 'aOnEditCancel', 'virtualRangeChange'],
})
export class AnyDataTable {
  protected el: HTMLAnyDataTableElement;
  @Output() sortChange = new EventEmitter<AnyDataTableCustomEvent<IAnyDataTableDataTableSortEvent>>();
  @Output() rowSelectionChange = new EventEmitter<AnyDataTableCustomEvent<IAnyDataTableDataTableSelectionEvent>>();
  @Output() aOnSelectionClear = new EventEmitter<AnyDataTableCustomEvent<IAnyDataTableDataTableSelectionClearEvent>>();
  @Output() pageChange = new EventEmitter<AnyDataTableCustomEvent<{ page: number; rows: number; first: number; pageCount: number; }>>();
  @Output() filterChange = new EventEmitter<AnyDataTableCustomEvent<IAnyDataTableDataTableFilterEvent>>();
  @Output() columnVisibilityChange = new EventEmitter<AnyDataTableCustomEvent<IAnyDataTableDataTableColumnVisibilityEvent>>();
  @Output() aOnLazyLoad = new EventEmitter<AnyDataTableCustomEvent<IAnyDataTableDataTableLazyLoadEvent>>();
  @Output() aOnStateRestore = new EventEmitter<AnyDataTableCustomEvent<IAnyDataTableDataTableState>>();
  @Output() aOnRowClick = new EventEmitter<AnyDataTableCustomEvent<IAnyDataTableDataTableRowEvent>>();
  @Output() aOnRowDblClick = new EventEmitter<AnyDataTableCustomEvent<IAnyDataTableDataTableRowEvent>>();
  @Output() aOnRowContextMenu = new EventEmitter<AnyDataTableCustomEvent<IAnyDataTableDataTableRowContextMenuEvent>>();
  @Output() cellSelectionChange = new EventEmitter<AnyDataTableCustomEvent<IAnyDataTableDataTableCellSelectionEvent>>();
  @Output() aOnRowToggle = new EventEmitter<AnyDataTableCustomEvent<IAnyDataTableDataTableRowToggleEvent>>();
  @Output() aOnRowGroupToggle = new EventEmitter<AnyDataTableCustomEvent<IAnyDataTableDataTableRowGroupToggleEvent>>();
  @Output() aOnRowReorder = new EventEmitter<AnyDataTableCustomEvent<IAnyDataTableDataTableRowReorderEvent>>();
  @Output() aOnColumnResize = new EventEmitter<AnyDataTableCustomEvent<IAnyDataTableDataTableColumnResizeEvent>>();
  @Output() aOnColumnReorder = new EventEmitter<AnyDataTableCustomEvent<IAnyDataTableDataTableColumnReorderEvent>>();
  @Output() aOnEditInit = new EventEmitter<AnyDataTableCustomEvent<IAnyDataTableDataTableEditEvent>>();
  @Output() aOnEditComplete = new EventEmitter<AnyDataTableCustomEvent<IAnyDataTableDataTableEditCompleteEvent>>();
  @Output() aOnEditCancel = new EventEmitter<AnyDataTableCustomEvent<IAnyDataTableDataTableEditEvent>>();
  @Output() virtualRangeChange = new EventEmitter<AnyDataTableCustomEvent<IAnyDataTableDataTableVirtualRangeEvent>>();
  constructor(c: ChangeDetectorRef, r: ElementRef, protected z: NgZone) {
    c.detach();
    this.el = r.nativeElement;
  }
}


import type { AnyDataTableCustomEvent } from '@anywhere-ui/core/dist/components';
import type { DataTableSortEvent as IAnyDataTableDataTableSortEvent } from '@anywhere-ui/core/dist/components';
import type { DataTableSelectionEvent as IAnyDataTableDataTableSelectionEvent } from '@anywhere-ui/core/dist/components';
import type { DataTableSelectionClearEvent as IAnyDataTableDataTableSelectionClearEvent } from '@anywhere-ui/core/dist/components';
import type { DataTableFilterEvent as IAnyDataTableDataTableFilterEvent } from '@anywhere-ui/core/dist/components';
import type { DataTableColumnVisibilityEvent as IAnyDataTableDataTableColumnVisibilityEvent } from '@anywhere-ui/core/dist/components';
import type { DataTableLazyLoadEvent as IAnyDataTableDataTableLazyLoadEvent } from '@anywhere-ui/core/dist/components';
import type { DataTableState as IAnyDataTableDataTableState } from '@anywhere-ui/core/dist/components';
import type { DataTableRowEvent as IAnyDataTableDataTableRowEvent } from '@anywhere-ui/core/dist/components';
import type { DataTableRowContextMenuEvent as IAnyDataTableDataTableRowContextMenuEvent } from '@anywhere-ui/core/dist/components';
import type { DataTableCellSelectionEvent as IAnyDataTableDataTableCellSelectionEvent } from '@anywhere-ui/core/dist/components';
import type { DataTableRowToggleEvent as IAnyDataTableDataTableRowToggleEvent } from '@anywhere-ui/core/dist/components';
import type { DataTableRowGroupToggleEvent as IAnyDataTableDataTableRowGroupToggleEvent } from '@anywhere-ui/core/dist/components';
import type { DataTableRowReorderEvent as IAnyDataTableDataTableRowReorderEvent } from '@anywhere-ui/core/dist/components';
import type { DataTableColumnResizeEvent as IAnyDataTableDataTableColumnResizeEvent } from '@anywhere-ui/core/dist/components';
import type { DataTableColumnReorderEvent as IAnyDataTableDataTableColumnReorderEvent } from '@anywhere-ui/core/dist/components';
import type { DataTableEditEvent as IAnyDataTableDataTableEditEvent } from '@anywhere-ui/core/dist/components';
import type { DataTableEditCompleteEvent as IAnyDataTableDataTableEditCompleteEvent } from '@anywhere-ui/core/dist/components';
import type { DataTableVirtualRangeEvent as IAnyDataTableDataTableVirtualRangeEvent } from '@anywhere-ui/core/dist/components';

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
  aOnLazyLoad: EventEmitter<AnyDataTableCustomEvent<IAnyDataTableDataTableLazyLoadEvent>>;
  /**
   * Emitted after load when `stateKey` restored a saved state, so the page can
sync its own controls (for example a global search input).
   */
  aOnStateRestore: EventEmitter<AnyDataTableCustomEvent<IAnyDataTableDataTableState>>;
  /**
   * Emitted when a body row is clicked (not on a button, link or input inside it).
   */
  aOnRowClick: EventEmitter<AnyDataTableCustomEvent<IAnyDataTableDataTableRowEvent>>;
  /**
   * Emitted when a body row is double-clicked.
   */
  aOnRowDblClick: EventEmitter<AnyDataTableCustomEvent<IAnyDataTableDataTableRowEvent>>;
  /**
   * Emitted on a right-click or the context menu key on a row. Call
`originalEvent.preventDefault()` and open a menu at `x`/`y`.
   */
  aOnRowContextMenu: EventEmitter<AnyDataTableCustomEvent<IAnyDataTableDataTableRowContextMenuEvent>>;
  /**
   * Emitted when the cell selection changes (`selectionMode="cell"`).
   */
  cellSelectionChange: EventEmitter<AnyDataTableCustomEvent<IAnyDataTableDataTableCellSelectionEvent>>;
  /**
   * Emitted when a row is expanded or collapsed.
   */
  aOnRowToggle: EventEmitter<AnyDataTableCustomEvent<IAnyDataTableDataTableRowToggleEvent>>;
  /**
   * Emitted when a row group is expanded or collapsed.
   */
  aOnRowGroupToggle: EventEmitter<AnyDataTableCustomEvent<IAnyDataTableDataTableRowGroupToggleEvent>>;
  /**
   * Emitted after a row was moved with its drag handle or the keyboard.
   */
  aOnRowReorder: EventEmitter<AnyDataTableCustomEvent<IAnyDataTableDataTableRowReorderEvent>>;
  /**
   * Emitted when a column resize ends (pointer released, or each key press).
   */
  aOnColumnResize: EventEmitter<AnyDataTableCustomEvent<IAnyDataTableDataTableColumnResizeEvent>>;
  /**
   * Emitted after a column was moved by dragging its header or with the keyboard.
   */
  aOnColumnReorder: EventEmitter<AnyDataTableCustomEvent<IAnyDataTableDataTableColumnReorderEvent>>;
  /**
   * A cell or row editor opened (`editMode`).
   */
  aOnEditInit: EventEmitter<AnyDataTableCustomEvent<IAnyDataTableDataTableEditEvent>>;
  /**
   * A valid edit is saved: `newRow` replaces the row in `value`. Call
`preventDefault()` to reject it; the editor then stays open.
   */
  aOnEditComplete: EventEmitter<AnyDataTableCustomEvent<IAnyDataTableDataTableEditCompleteEvent>>;
  /**
   * An edit was cancelled (Escape, the Cancel button or `cancelEdit()`).
   */
  aOnEditCancel: EventEmitter<AnyDataTableCustomEvent<IAnyDataTableDataTableEditEvent>>;
  /**
   * Virtual scrolling rendered another range of rows (`virtualScroll`).
   */
  virtualRangeChange: EventEmitter<AnyDataTableCustomEvent<IAnyDataTableDataTableVirtualRangeEvent>>;
}


@ProxyCmp({
  defineCustomElementFn: defineAnyDatePicker,
  inputs: ['anyStyle', 'appendTo', 'ariaLabel', 'closeLabel', 'dateTemplate', 'deviceMode', 'disabled', 'disabledDates', 'doneLabel', 'externalStyles', 'firstDayOfWeek', 'floatLabel', 'floatLabelAnimation', 'header', 'helperText', 'hourFormat', 'inline', 'inputId', 'invalid', 'label', 'locale', 'maxDate', 'minDate', 'name', 'numberOfMonths', 'placeholder', 'presets', 'pt', 'readonly', 'required', 'selectionMode', 'showButtonBar', 'showTime', 'showWeek', 'styleClass', 'timeOnly', 'unstyled', 'value', 'view', 'visible', 'weekHeader'],
  methods: ['open', 'close', 'toggle', 'clear']
})
@Component({
  selector: 'any-date-picker',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: '<ng-content></ng-content>',
  // eslint-disable-next-line @angular-eslint/no-inputs-metadata-property
  inputs: ['anyStyle', 'appendTo', 'ariaLabel', 'closeLabel', 'dateTemplate', 'deviceMode', 'disabled', 'disabledDates', 'doneLabel', 'externalStyles', 'firstDayOfWeek', 'floatLabel', 'floatLabelAnimation', 'header', 'helperText', 'hourFormat', 'inline', 'inputId', 'invalid', 'label', 'locale', 'maxDate', 'minDate', 'name', 'numberOfMonths', 'placeholder', 'presets', 'pt', 'readonly', 'required', 'selectionMode', 'showButtonBar', 'showTime', 'showWeek', 'styleClass', 'timeOnly', 'unstyled', 'value', 'view', 'visible', 'weekHeader'],
  outputs: ['valueChange', 'visibleChange'],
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


import type { AnyDatePickerCustomEvent } from '@anywhere-ui/core/dist/components';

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
  defineCustomElementFn: defineAnyDialog,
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


import type { AnyDialogCustomEvent } from '@anywhere-ui/core/dist/components';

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
  defineCustomElementFn: defineAnyDivider,
  inputs: ['align', 'anyStyle', 'ariaLabel', 'deviceMode', 'externalStyles', 'layout', 'pt', 'styleClass', 'type', 'unstyled']
})
@Component({
  selector: 'any-divider',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: '<ng-content></ng-content>',
  // eslint-disable-next-line @angular-eslint/no-inputs-metadata-property
  inputs: ['align', 'anyStyle', 'ariaLabel', 'deviceMode', 'externalStyles', 'layout', 'pt', 'styleClass', 'type', 'unstyled'],
})
export class AnyDivider {
  protected el: HTMLAnyDividerElement;
  constructor(c: ChangeDetectorRef, r: ElementRef, protected z: NgZone) {
    c.detach();
    this.el = r.nativeElement;
  }
}


export declare interface AnyDivider extends Components.AnyDivider {}


@ProxyCmp({
  defineCustomElementFn: defineAnyDrawer,
  inputs: ['anyStyle', 'ariaLabel', 'ariaLabelledBy', 'blockScroll', 'closable', 'closeOnEscape', 'contentStyleClass', 'deviceMode', 'dismissableMask', 'externalStyles', 'header', 'headerStyleClass', 'maskStyleClass', 'modal', 'position', 'pt', 'showHeader', 'size', 'styleClass', 'unstyled', 'visible'],
  methods: ['open', 'close', 'toggle']
})
@Component({
  selector: 'any-drawer',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: '<ng-content></ng-content>',
  // eslint-disable-next-line @angular-eslint/no-inputs-metadata-property
  inputs: ['anyStyle', 'ariaLabel', 'ariaLabelledBy', 'blockScroll', 'closable', 'closeOnEscape', 'contentStyleClass', 'deviceMode', 'dismissableMask', 'externalStyles', 'header', 'headerStyleClass', 'maskStyleClass', 'modal', 'position', 'pt', 'showHeader', 'size', 'styleClass', 'unstyled', 'visible'],
  outputs: ['visibleChange', 'aOnShow', 'aOnHide'],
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


import type { AnyDrawerCustomEvent } from '@anywhere-ui/core/dist/components';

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
  defineCustomElementFn: defineAnyDropdown,
  inputs: ['anyStyle', 'anyTabIndex', 'appendTo', 'ariaLabel', 'autoZIndex', 'baseZIndex', 'clearIcon', 'closeLabel', 'deviceMode', 'disabled', 'dropdownIcon', 'externalStyles', 'filter', 'floatLabel', 'floatLabelAnimation', 'header', 'helperText', 'hideAnimation', 'inputId', 'invalid', 'label', 'name', 'optionLabel', 'optionValue', 'options', 'panelScrollHeight', 'placeholder', 'pt', 'readonly', 'required', 'showAnimation', 'showClear', 'styleClass', 'unstyled', 'value', 'virtualScroll', 'visible'],
  methods: ['open', 'close']
})
@Component({
  selector: 'any-dropdown',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: '<ng-content></ng-content>',
  // eslint-disable-next-line @angular-eslint/no-inputs-metadata-property
  inputs: ['anyStyle', 'anyTabIndex', 'appendTo', 'ariaLabel', 'autoZIndex', 'baseZIndex', 'clearIcon', 'closeLabel', 'deviceMode', 'disabled', 'dropdownIcon', 'externalStyles', 'filter', 'floatLabel', 'floatLabelAnimation', 'header', 'helperText', 'hideAnimation', 'inputId', 'invalid', 'label', 'name', 'optionLabel', 'optionValue', 'options', 'panelScrollHeight', 'placeholder', 'pt', 'readonly', 'required', 'showAnimation', 'showClear', 'styleClass', 'unstyled', 'value', 'virtualScroll', 'visible'],
  outputs: ['valueChange', 'visibleChange', 'aOnPanelShow', 'aOnPanelShowStart', 'aOnPanelHide', 'aOnPanelHideStart', 'aOnFocus', 'aOnBlur', 'aOnClick'],
})
export class AnyDropdown {
  protected el: HTMLAnyDropdownElement;
  @Output() valueChange = new EventEmitter<AnyDropdownCustomEvent<IAnyDropdownDropdownChangeEvent>>();
  @Output() visibleChange = new EventEmitter<AnyDropdownCustomEvent<boolean>>();
  @Output() aOnPanelShow = new EventEmitter<AnyDropdownCustomEvent<IAnyDropdownDropdownPanelEvent>>();
  @Output() aOnPanelShowStart = new EventEmitter<AnyDropdownCustomEvent<IAnyDropdownDropdownPanelEvent>>();
  @Output() aOnPanelHide = new EventEmitter<AnyDropdownCustomEvent<IAnyDropdownDropdownPanelEvent>>();
  @Output() aOnPanelHideStart = new EventEmitter<AnyDropdownCustomEvent<IAnyDropdownDropdownPanelEvent>>();
  @Output() aOnFocus = new EventEmitter<AnyDropdownCustomEvent<FocusEvent>>();
  @Output() aOnBlur = new EventEmitter<AnyDropdownCustomEvent<FocusEvent>>();
  @Output() aOnClick = new EventEmitter<AnyDropdownCustomEvent<MouseEvent>>();
  constructor(c: ChangeDetectorRef, r: ElementRef, protected z: NgZone) {
    c.detach();
    this.el = r.nativeElement;
  }
}


import type { AnyDropdownCustomEvent } from '@anywhere-ui/core/dist/components';
import type { DropdownChangeEvent as IAnyDropdownDropdownChangeEvent } from '@anywhere-ui/core/dist/components';
import type { DropdownPanelEvent as IAnyDropdownDropdownPanelEvent } from '@anywhere-ui/core/dist/components';

export declare interface AnyDropdown extends Components.AnyDropdown {
  /**
   * Callback to invoke when value of dropdown changes.
   */
  valueChange: EventEmitter<AnyDropdownCustomEvent<IAnyDropdownDropdownChangeEvent>>;
  /**
   * Emitted when the panel opens (`true`) or closes (`false`).
   */
  visibleChange: EventEmitter<AnyDropdownCustomEvent<boolean>>;
  /**
   * Callback to invoke when dropdown overlay gets visible.
   */
  aOnPanelShow: EventEmitter<AnyDropdownCustomEvent<IAnyDropdownDropdownPanelEvent>>;
  /**
   * Callback to invoke when dropdown overlay before gets visible.
   */
  aOnPanelShowStart: EventEmitter<AnyDropdownCustomEvent<IAnyDropdownDropdownPanelEvent>>;
  /**
   * Callback to invoke when dropdown overlay gets hidden.
   */
  aOnPanelHide: EventEmitter<AnyDropdownCustomEvent<IAnyDropdownDropdownPanelEvent>>;
  /**
   * Callback to invoke when dropdown overlay before gets hidden.
   */
  aOnPanelHideStart: EventEmitter<AnyDropdownCustomEvent<IAnyDropdownDropdownPanelEvent>>;
  /**
   * Callback to invoke when dropdown gets focus.
   */
  aOnFocus: EventEmitter<AnyDropdownCustomEvent<FocusEvent>>;
  /**
   * Callback to invoke when dropdown loses focus.
   */
  aOnBlur: EventEmitter<AnyDropdownCustomEvent<FocusEvent>>;
  /**
   * Callback to invoke when component is clicked.
   */
  aOnClick: EventEmitter<AnyDropdownCustomEvent<MouseEvent>>;
}


@ProxyCmp({
  defineCustomElementFn: defineAnyFieldset,
  inputs: ['anyStyle', 'collapsed', 'deviceMode', 'externalStyles', 'legend', 'pt', 'styleClass', 'toggleable', 'unstyled'],
  methods: ['toggle']
})
@Component({
  selector: 'any-fieldset',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: '<ng-content></ng-content>',
  // eslint-disable-next-line @angular-eslint/no-inputs-metadata-property
  inputs: ['anyStyle', 'collapsed', 'deviceMode', 'externalStyles', 'legend', 'pt', 'styleClass', 'toggleable', 'unstyled'],
  outputs: ['collapsedChange'],
})
export class AnyFieldset {
  protected el: HTMLAnyFieldsetElement;
  @Output() collapsedChange = new EventEmitter<AnyFieldsetCustomEvent<boolean>>();
  constructor(c: ChangeDetectorRef, r: ElementRef, protected z: NgZone) {
    c.detach();
    this.el = r.nativeElement;
  }
}


import type { AnyFieldsetCustomEvent } from '@anywhere-ui/core/dist/components';

export declare interface AnyFieldset extends Components.AnyFieldset {
  /**
   * Emitted with the new `collapsed` state when the user collapses or expands the fieldset.
   */
  collapsedChange: EventEmitter<AnyFieldsetCustomEvent<boolean>>;
}


@ProxyCmp({
  defineCustomElementFn: defineAnyInputMask,
  inputs: ['anyStyle', 'autoClear', 'autocomplete', 'deviceMode', 'disabled', 'externalStyles', 'floatLabel', 'floatLabelAnimation', 'helperText', 'inputId', 'invalid', 'label', 'mask', 'name', 'placeholder', 'pt', 'readonly', 'required', 'slotChar', 'styleClass', 'unmask', 'unstyled', 'value'],
  methods: ['getNativeElement', 'setFocus']
})
@Component({
  selector: 'any-input-mask',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: '<ng-content></ng-content>',
  // eslint-disable-next-line @angular-eslint/no-inputs-metadata-property
  inputs: ['anyStyle', 'autoClear', 'autocomplete', 'deviceMode', 'disabled', 'externalStyles', 'floatLabel', 'floatLabelAnimation', 'helperText', 'inputId', 'invalid', 'label', 'mask', 'name', 'placeholder', 'pt', 'readonly', 'required', 'slotChar', 'styleClass', 'unmask', 'unstyled', 'value'],
  outputs: ['valueChange', 'aOnComplete', 'aOnFocus', 'aOnBlur'],
})
export class AnyInputMask {
  protected el: HTMLAnyInputMaskElement;
  @Output() valueChange = new EventEmitter<AnyInputMaskCustomEvent<string | null>>();
  @Output() aOnComplete = new EventEmitter<AnyInputMaskCustomEvent<IAnyInputMaskInputMaskCompleteEvent>>();
  @Output() aOnFocus = new EventEmitter<AnyInputMaskCustomEvent<FocusEvent>>();
  @Output() aOnBlur = new EventEmitter<AnyInputMaskCustomEvent<FocusEvent>>();
  constructor(c: ChangeDetectorRef, r: ElementRef, protected z: NgZone) {
    c.detach();
    this.el = r.nativeElement;
  }
}


import type { AnyInputMaskCustomEvent } from '@anywhere-ui/core/dist/components';
import type { InputMaskCompleteEvent as IAnyInputMaskInputMaskCompleteEvent } from '@anywhere-ui/core/dist/components';

export declare interface AnyInputMask extends Components.AnyInputMask {
  /**
   * Emitted when the value changes, by typing, a paste, a cut or `autoClear`.
   */
  valueChange: EventEmitter<AnyInputMaskCustomEvent<string | null>>;
  /**
   * Emitted when the typing fills the last required place of the mask.
   */
  aOnComplete: EventEmitter<AnyInputMaskCustomEvent<IAnyInputMaskInputMaskCompleteEvent>>;
  /**
   * Emitted when the input receives the focus.
   */
  aOnFocus: EventEmitter<AnyInputMaskCustomEvent<FocusEvent>>;
  /**
   * Emitted when the input loses the focus.
   */
  aOnBlur: EventEmitter<AnyInputMaskCustomEvent<FocusEvent>>;
}


@ProxyCmp({
  defineCustomElementFn: defineAnyInputNumber,
  inputs: ['aPrefix', 'aSuffix', 'aTitle', 'allowEmpty', 'anyStyle', 'anyTabIndex', 'autocomplete', 'buttonLayout', 'currency', 'currencyDisplay', 'decrementButtonClass', 'decrementButtonIcon', 'deviceMode', 'disabled', 'externalStyles', 'floatLabel', 'floatLabelAnimation', 'format', 'helperText', 'incrementButtonClass', 'incrementButtonIcon', 'inputId', 'inputStyle', 'inputStyleClass', 'inputWrapperClass', 'invalid', 'label', 'locale', 'localeMatcher', 'max', 'maxFractionDigits', 'maxlength', 'min', 'minFractionDigits', 'mode', 'name', 'placeholder', 'pt', 'readonly', 'required', 'showButtons', 'size', 'step', 'styleClass', 'unstyled', 'useGrouping', 'value'],
  methods: ['getNativeElement', 'setFocus']
})
@Component({
  selector: 'any-input-number',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: '<ng-content></ng-content>',
  // eslint-disable-next-line @angular-eslint/no-inputs-metadata-property
  inputs: ['aPrefix', 'aSuffix', 'aTitle', 'allowEmpty', 'anyStyle', 'anyTabIndex', 'autocomplete', 'buttonLayout', 'currency', 'currencyDisplay', 'decrementButtonClass', 'decrementButtonIcon', 'deviceMode', 'disabled', 'externalStyles', 'floatLabel', 'floatLabelAnimation', 'format', 'helperText', 'incrementButtonClass', 'incrementButtonIcon', 'inputId', 'inputStyle', 'inputStyleClass', 'inputWrapperClass', 'invalid', 'label', 'locale', 'localeMatcher', 'max', 'maxFractionDigits', 'maxlength', 'min', 'minFractionDigits', 'mode', 'name', 'placeholder', 'pt', 'readonly', 'required', 'showButtons', 'size', 'step', 'styleClass', 'unstyled', 'useGrouping', 'value'],
  outputs: ['aOnInput', 'aOnFocus', 'aOnBlur', 'aOnKeyDown', 'valueChange'],
})
export class AnyInputNumber {
  protected el: HTMLAnyInputNumberElement;
  @Output() aOnInput = new EventEmitter<AnyInputNumberCustomEvent<IAnyInputNumberInputNumberInputEvent>>();
  @Output() aOnFocus = new EventEmitter<AnyInputNumberCustomEvent<FocusEvent>>();
  @Output() aOnBlur = new EventEmitter<AnyInputNumberCustomEvent<FocusEvent>>();
  @Output() aOnKeyDown = new EventEmitter<AnyInputNumberCustomEvent<KeyboardEvent>>();
  @Output() valueChange = new EventEmitter<AnyInputNumberCustomEvent<IAnyInputNumberInputNumberChangeEvent>>();
  constructor(c: ChangeDetectorRef, r: ElementRef, protected z: NgZone) {
    c.detach();
    this.el = r.nativeElement;
  }
}


import type { AnyInputNumberCustomEvent } from '@anywhere-ui/core/dist/components';
import type { InputNumberInputEvent as IAnyInputNumberInputNumberInputEvent } from '@anywhere-ui/core/dist/components';
import type { InputNumberChangeEvent as IAnyInputNumberInputNumberChangeEvent } from '@anywhere-ui/core/dist/components';

export declare interface AnyInputNumber extends Components.AnyInputNumber {
  /**
   * Callback to invoke when the value is entered.
   */
  aOnInput: EventEmitter<AnyInputNumberCustomEvent<IAnyInputNumberInputNumberInputEvent>>;
  /**
   * Callback to invoke when input receives focus.
   */
  aOnFocus: EventEmitter<AnyInputNumberCustomEvent<FocusEvent>>;
  /**
   * Callback to invoke when input loses focus.
   */
  aOnBlur: EventEmitter<AnyInputNumberCustomEvent<FocusEvent>>;
  /**
   * Callback to invoke when keyboard key is down.
   */
  aOnKeyDown: EventEmitter<AnyInputNumberCustomEvent<KeyboardEvent>>;
  /**
   * Callback to invoke when value of componnt changes
   */
  valueChange: EventEmitter<AnyInputNumberCustomEvent<IAnyInputNumberInputNumberChangeEvent>>;
}


@ProxyCmp({
  defineCustomElementFn: defineAnyInputOtp,
  inputs: ['anyStyle', 'autocomplete', 'cellLabel', 'deviceMode', 'disabled', 'externalStyles', 'helperText', 'integerOnly', 'invalid', 'length', 'mask', 'name', 'pt', 'readonly', 'required', 'styleClass', 'unstyled', 'value'],
  methods: ['getNativeElement', 'setFocus']
})
@Component({
  selector: 'any-input-otp',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: '<ng-content></ng-content>',
  // eslint-disable-next-line @angular-eslint/no-inputs-metadata-property
  inputs: ['anyStyle', 'autocomplete', 'cellLabel', 'deviceMode', 'disabled', 'externalStyles', 'helperText', 'integerOnly', 'invalid', 'length', 'mask', 'name', 'pt', 'readonly', 'required', 'styleClass', 'unstyled', 'value'],
  outputs: ['valueChange', 'aOnComplete', 'aOnFocus', 'aOnBlur'],
})
export class AnyInputOtp {
  protected el: HTMLAnyInputOtpElement;
  @Output() valueChange = new EventEmitter<AnyInputOtpCustomEvent<string | null>>();
  @Output() aOnComplete = new EventEmitter<AnyInputOtpCustomEvent<IAnyInputOtpInputOtpCompleteEvent>>();
  @Output() aOnFocus = new EventEmitter<AnyInputOtpCustomEvent<FocusEvent>>();
  @Output() aOnBlur = new EventEmitter<AnyInputOtpCustomEvent<FocusEvent>>();
  constructor(c: ChangeDetectorRef, r: ElementRef, protected z: NgZone) {
    c.detach();
    this.el = r.nativeElement;
  }
}


import type { AnyInputOtpCustomEvent } from '@anywhere-ui/core/dist/components';
import type { InputOtpCompleteEvent as IAnyInputOtpInputOtpCompleteEvent } from '@anywhere-ui/core/dist/components';

export declare interface AnyInputOtp extends Components.AnyInputOtp {
  /**
   * Emitted when the code changes.
   */
  valueChange: EventEmitter<AnyInputOtpCustomEvent<string | null>>;
  /**
   * Emitted when the typing or a paste fills the last cell.
   */
  aOnComplete: EventEmitter<AnyInputOtpCustomEvent<IAnyInputOtpInputOtpCompleteEvent>>;
  /**
   * Emitted when the focus enters the cells.
   */
  aOnFocus: EventEmitter<AnyInputOtpCustomEvent<FocusEvent>>;
  /**
   * Emitted when the focus leaves the cells.
   */
  aOnBlur: EventEmitter<AnyInputOtpCustomEvent<FocusEvent>>;
}


@ProxyCmp({
  defineCustomElementFn: defineAnyInputSwitch,
  inputs: ['anyStyle', 'anyTabIndex', 'ariaLabelledBy', 'checked', 'deviceMode', 'disabled', 'externalStyles', 'falseValue', 'helperText', 'inputId', 'invalid', 'name', 'pt', 'readonly', 'required', 'styleClass', 'trueValue', 'unstyled']
})
@Component({
  selector: 'any-input-switch',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: '<ng-content></ng-content>',
  // eslint-disable-next-line @angular-eslint/no-inputs-metadata-property
  inputs: ['anyStyle', 'anyTabIndex', 'ariaLabelledBy', 'checked', 'deviceMode', 'disabled', 'externalStyles', 'falseValue', 'helperText', 'inputId', 'invalid', 'name', 'pt', 'readonly', 'required', 'styleClass', 'trueValue', 'unstyled'],
  outputs: ['valueChange', 'aOnFocus', 'aOnBlur'],
})
export class AnyInputSwitch {
  protected el: HTMLAnyInputSwitchElement;
  @Output() valueChange = new EventEmitter<AnyInputSwitchCustomEvent<IAnyInputSwitchInputSwitchChangeEvent>>();
  @Output() aOnFocus = new EventEmitter<AnyInputSwitchCustomEvent<void>>();
  @Output() aOnBlur = new EventEmitter<AnyInputSwitchCustomEvent<void>>();
  constructor(c: ChangeDetectorRef, r: ElementRef, protected z: NgZone) {
    c.detach();
    this.el = r.nativeElement;
  }
}


import type { AnyInputSwitchCustomEvent } from '@anywhere-ui/core/dist/components';
import type { InputSwitchChangeEvent as IAnyInputSwitchInputSwitchChangeEvent } from '@anywhere-ui/core/dist/components';

export declare interface AnyInputSwitch extends Components.AnyInputSwitch {
  /**
   * Callback to invoke when value of dropdown changes.
   */
  valueChange: EventEmitter<AnyInputSwitchCustomEvent<IAnyInputSwitchInputSwitchChangeEvent>>;
  /**
   * Emitted when the toggle has focus.
   */
  aOnFocus: EventEmitter<AnyInputSwitchCustomEvent<void>>;
  /**
   * Emitted when the toggle loses focus.
   */
  aOnBlur: EventEmitter<AnyInputSwitchCustomEvent<void>>;
}


@ProxyCmp({
  defineCustomElementFn: defineAnyInputText,
  inputs: ['aTitle', 'anyStyle', 'anyTabIndex', 'autocomplete', 'deviceMode', 'disabled', 'externalStyles', 'floatLabel', 'floatLabelAnimation', 'helperText', 'inputClass', 'inputHolderClass', 'inputId', 'inputStyle', 'inputWrapperClass', 'invalid', 'label', 'leftIconClass', 'maxlength', 'name', 'placeholder', 'pt', 'readonly', 'required', 'rightIconClass', 'size', 'styleClass', 'unstyled', 'value'],
  methods: ['getNativeElement', 'setFocus']
})
@Component({
  selector: 'any-input-text',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: '<ng-content></ng-content>',
  // eslint-disable-next-line @angular-eslint/no-inputs-metadata-property
  inputs: ['aTitle', 'anyStyle', 'anyTabIndex', 'autocomplete', 'deviceMode', 'disabled', 'externalStyles', 'floatLabel', 'floatLabelAnimation', 'helperText', 'inputClass', 'inputHolderClass', 'inputId', 'inputStyle', 'inputWrapperClass', 'invalid', 'label', 'leftIconClass', 'maxlength', 'name', 'placeholder', 'pt', 'readonly', 'required', 'rightIconClass', 'size', 'styleClass', 'unstyled', 'value'],
  outputs: ['valueChange'],
})
export class AnyInputText {
  protected el: HTMLAnyInputTextElement;
  @Output() valueChange = new EventEmitter<AnyInputTextCustomEvent<string>>();
  constructor(c: ChangeDetectorRef, r: ElementRef, protected z: NgZone) {
    c.detach();
    this.el = r.nativeElement;
  }
}


import type { AnyInputTextCustomEvent } from '@anywhere-ui/core/dist/components';

export declare interface AnyInputText extends Components.AnyInputText {
  /**
   * Callback to invoke when value of input text changes
   */
  valueChange: EventEmitter<AnyInputTextCustomEvent<string>>;
}


@ProxyCmp({
  defineCustomElementFn: defineAnyInputTextarea,
  inputs: ['anyStyle', 'autoResize', 'autocapitalize', 'cols', 'deviceMode', 'disabled', 'externalStyles', 'floatLabel', 'floatLabelAnimation', 'helperText', 'inputId', 'inputWrapperClass', 'invalid', 'label', 'name', 'placeholder', 'pt', 'readonly', 'required', 'rows', 'spellcheck', 'styleClass', 'unstyled', 'value', 'wrap'],
  methods: ['setFocus', 'getNativeElement']
})
@Component({
  selector: 'any-input-textarea',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: '<ng-content></ng-content>',
  // eslint-disable-next-line @angular-eslint/no-inputs-metadata-property
  inputs: ['anyStyle', 'autoResize', 'autocapitalize', 'cols', 'deviceMode', 'disabled', 'externalStyles', 'floatLabel', 'floatLabelAnimation', 'helperText', 'inputId', 'inputWrapperClass', 'invalid', 'label', 'name', 'placeholder', 'pt', 'readonly', 'required', 'rows', 'spellcheck', 'styleClass', 'unstyled', 'value', 'wrap'],
  outputs: ['aOnBlur', 'aOnFocus', 'aOnResize', 'aOnInput', 'valueChange'],
})
export class AnyInputTextarea {
  protected el: HTMLAnyInputTextareaElement;
  @Output() aOnBlur = new EventEmitter<AnyInputTextareaCustomEvent<FocusEvent>>();
  @Output() aOnFocus = new EventEmitter<AnyInputTextareaCustomEvent<FocusEvent>>();
  @Output() aOnResize = new EventEmitter<AnyInputTextareaCustomEvent<IAnyInputTextareaTextareaResizeEvent>>();
  @Output() aOnInput = new EventEmitter<AnyInputTextareaCustomEvent<InputEvent>>();
  @Output() valueChange = new EventEmitter<AnyInputTextareaCustomEvent<IAnyInputTextareaTextareaChangeEventDetail>>();
  constructor(c: ChangeDetectorRef, r: ElementRef, protected z: NgZone) {
    c.detach();
    this.el = r.nativeElement;
  }
}


import type { AnyInputTextareaCustomEvent } from '@anywhere-ui/core/dist/components';
import type { TextareaResizeEvent as IAnyInputTextareaTextareaResizeEvent } from '@anywhere-ui/core/dist/components';
import type { TextareaChangeEventDetail as IAnyInputTextareaTextareaChangeEventDetail } from '@anywhere-ui/core/dist/components';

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
  aOnResize: EventEmitter<AnyInputTextareaCustomEvent<IAnyInputTextareaTextareaResizeEvent>>;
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
  defineCustomElementFn: defineAnyListbox,
  inputs: ['anyStyle', 'ariaLabel', 'checkbox', 'checkmark', 'dataKey', 'deviceMode', 'disabled', 'emptyFilterMessage', 'emptyMessage', 'externalStyles', 'filter', 'filterBy', 'filterLocale', 'filterMatchMode', 'filterValue', 'group', 'helperText', 'inputId', 'invalid', 'listStyle', 'metaKeySelection', 'multiple', 'name', 'optionDisabled', 'optionGroupChildren', 'optionLabel', 'optionValue', 'options', 'pt', 'readonly', 'required', 'scrollerHeight', 'searchIcon', 'showToggleAll', 'styleClass', 'unstyled', 'value', 'virtualScroll'],
  methods: ['setFilterInputFocus', 'setFocus']
})
@Component({
  selector: 'any-listbox',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: '<ng-content></ng-content>',
  // eslint-disable-next-line @angular-eslint/no-inputs-metadata-property
  inputs: ['anyStyle', 'ariaLabel', 'checkbox', 'checkmark', 'dataKey', 'deviceMode', 'disabled', 'emptyFilterMessage', 'emptyMessage', 'externalStyles', 'filter', 'filterBy', 'filterLocale', 'filterMatchMode', 'filterValue', 'group', 'helperText', 'inputId', 'invalid', 'listStyle', 'metaKeySelection', 'multiple', 'name', 'optionDisabled', 'optionGroupChildren', 'optionLabel', 'optionValue', 'options', 'pt', 'readonly', 'required', 'scrollerHeight', 'searchIcon', 'showToggleAll', 'styleClass', 'unstyled', 'value', 'virtualScroll'],
  outputs: ['valueChange'],
})
export class AnyListbox {
  protected el: HTMLAnyListboxElement;
  @Output() valueChange = new EventEmitter<AnyListboxCustomEvent<IAnyListboxSelectChangeEventDetail>>();
  constructor(c: ChangeDetectorRef, r: ElementRef, protected z: NgZone) {
    c.detach();
    this.el = r.nativeElement;
  }
}


import type { AnyListboxCustomEvent } from '@anywhere-ui/core/dist/components';
import type { SelectChangeEventDetail as IAnyListboxSelectChangeEventDetail } from '@anywhere-ui/core/dist/components';

export declare interface AnyListbox extends Components.AnyListbox {
  /**
   * Callback to invoke when value of listbox changes
   */
  valueChange: EventEmitter<AnyListboxCustomEvent<IAnyListboxSelectChangeEventDetail>>;
}


@ProxyCmp({
  defineCustomElementFn: defineAnyMenu,
  inputs: ['anyStyle', 'ariaLabel', 'backLabel', 'deviceMode', 'externalStyles', 'items', 'orientation', 'pt', 'styleClass', 'unstyled'],
  methods: ['setFocus', 'closeSubmenus']
})
@Component({
  selector: 'any-menu',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: '<ng-content></ng-content>',
  // eslint-disable-next-line @angular-eslint/no-inputs-metadata-property
  inputs: ['anyStyle', 'ariaLabel', 'backLabel', 'deviceMode', 'externalStyles', 'items', 'orientation', 'pt', 'styleClass', 'unstyled'],
  outputs: ['aOnItemSelect'],
})
export class AnyMenu {
  protected el: HTMLAnyMenuElement;
  @Output() aOnItemSelect = new EventEmitter<AnyMenuCustomEvent<IAnyMenuMenuItemCommandEvent>>();
  constructor(c: ChangeDetectorRef, r: ElementRef, protected z: NgZone) {
    c.detach();
    this.el = r.nativeElement;
  }
}


import type { AnyMenuCustomEvent } from '@anywhere-ui/core/dist/components';
import type { MenuItemCommandEvent as IAnyMenuMenuItemCommandEvent } from '@anywhere-ui/core/dist/components';

export declare interface AnyMenu extends Components.AnyMenu {
  /**
   * Emitted when an item is selected.
   */
  aOnItemSelect: EventEmitter<AnyMenuCustomEvent<IAnyMenuMenuItemCommandEvent>>;
}


@ProxyCmp({
  defineCustomElementFn: defineAnyMenubar,
  inputs: ['anyStyle', 'ariaLabel', 'backLabel', 'deviceMode', 'externalStyles', 'header', 'items', 'pt', 'styleClass', 'unstyled']
})
@Component({
  selector: 'any-menubar',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: '<ng-content></ng-content>',
  // eslint-disable-next-line @angular-eslint/no-inputs-metadata-property
  inputs: ['anyStyle', 'ariaLabel', 'backLabel', 'deviceMode', 'externalStyles', 'header', 'items', 'pt', 'styleClass', 'unstyled'],
  outputs: ['aOnItemSelect'],
})
export class AnyMenubar {
  protected el: HTMLAnyMenubarElement;
  @Output() aOnItemSelect = new EventEmitter<AnyMenubarCustomEvent<IAnyMenubarMenuItemCommandEvent>>();
  constructor(c: ChangeDetectorRef, r: ElementRef, protected z: NgZone) {
    c.detach();
    this.el = r.nativeElement;
  }
}


import type { AnyMenubarCustomEvent } from '@anywhere-ui/core/dist/components';
import type { MenuItemCommandEvent as IAnyMenubarMenuItemCommandEvent } from '@anywhere-ui/core/dist/components';

export declare interface AnyMenubar extends Components.AnyMenubar {
  /**
   * Emitted when an item is selected.
   */
  aOnItemSelect: EventEmitter<AnyMenubarCustomEvent<IAnyMenubarMenuItemCommandEvent>>;
}


@ProxyCmp({
  defineCustomElementFn: defineAnyMessage,
  inputs: ['anyStyle', 'closable', 'closeAriaLabel', 'deviceMode', 'externalStyles', 'icon', 'life', 'pt', 'severity', 'showIcon', 'styleClass', 'text', 'unstyled', 'visible'],
  methods: ['open', 'close']
})
@Component({
  selector: 'any-message',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: '<ng-content></ng-content>',
  // eslint-disable-next-line @angular-eslint/no-inputs-metadata-property
  inputs: ['anyStyle', 'closable', 'closeAriaLabel', 'deviceMode', 'externalStyles', 'icon', 'life', 'pt', 'severity', 'showIcon', 'styleClass', 'text', 'unstyled', 'visible'],
  outputs: ['visibleChange', 'aOnClose'],
})
export class AnyMessage {
  protected el: HTMLAnyMessageElement;
  @Output() visibleChange = new EventEmitter<AnyMessageCustomEvent<boolean>>();
  @Output() aOnClose = new EventEmitter<AnyMessageCustomEvent<IAnyMessageMessageCloseEvent>>();
  constructor(c: ChangeDetectorRef, r: ElementRef, protected z: NgZone) {
    c.detach();
    this.el = r.nativeElement;
  }
}


import type { AnyMessageCustomEvent } from '@anywhere-ui/core/dist/components';
import type { MessageCloseEvent as IAnyMessageMessageCloseEvent } from '@anywhere-ui/core/dist/components';

export declare interface AnyMessage extends Components.AnyMessage {
  /**
   * Emitted when the message is shown or hidden, with the new `visible`.
   */
  visibleChange: EventEmitter<AnyMessageCustomEvent<boolean>>;
  /**
   * Emitted when the message closes, with what closed it.
   */
  aOnClose: EventEmitter<AnyMessageCustomEvent<IAnyMessageMessageCloseEvent>>;
}


@ProxyCmp({
  defineCustomElementFn: defineAnyMultiselect,
  inputs: ['anyStyle', 'anyTabIndex', 'checkbox', 'clearIcon', 'closeLabel', 'dataKey', 'defaultLabel', 'deviceMode', 'disabled', 'display', 'doneLabel', 'dropdownIcon', 'externalStyles', 'filter', 'floatLabel', 'floatLabelAnimation', 'group', 'header', 'helperText', 'hideAnimation', 'inputId', 'invalid', 'label', 'name', 'optionGroupChildren', 'optionLabel', 'optionValue', 'options', 'panelScrollHeight', 'placeholder', 'pt', 'readonly', 'required', 'showAnimation', 'showClear', 'showToggleAll', 'styleClass', 'unstyled', 'value', 'virtualScroll', 'visible'],
  methods: ['open', 'close']
})
@Component({
  selector: 'any-multiselect',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: '<ng-content></ng-content>',
  // eslint-disable-next-line @angular-eslint/no-inputs-metadata-property
  inputs: ['anyStyle', 'anyTabIndex', 'checkbox', 'clearIcon', 'closeLabel', 'dataKey', 'defaultLabel', 'deviceMode', 'disabled', 'display', 'doneLabel', 'dropdownIcon', 'externalStyles', 'filter', 'floatLabel', 'floatLabelAnimation', 'group', 'header', 'helperText', 'hideAnimation', 'inputId', 'invalid', 'label', 'name', 'optionGroupChildren', 'optionLabel', 'optionValue', 'options', 'panelScrollHeight', 'placeholder', 'pt', 'readonly', 'required', 'showAnimation', 'showClear', 'showToggleAll', 'styleClass', 'unstyled', 'value', 'virtualScroll', 'visible'],
  outputs: ['valueChange', 'visibleChange', 'aOnPanelShow', 'aOnPanelShowStart', 'aOnPanelHide', 'aOnPanelHideStart', 'aOnFocus', 'aOnBlur', 'aOnClick'],
})
export class AnyMultiselect {
  protected el: HTMLAnyMultiselectElement;
  @Output() valueChange = new EventEmitter<AnyMultiselectCustomEvent<IAnyMultiselectMultiSelectChangeEvent>>();
  @Output() visibleChange = new EventEmitter<AnyMultiselectCustomEvent<boolean>>();
  @Output() aOnPanelShow = new EventEmitter<AnyMultiselectCustomEvent<IAnyMultiselectMultiSelectPanelEvent>>();
  @Output() aOnPanelShowStart = new EventEmitter<AnyMultiselectCustomEvent<IAnyMultiselectMultiSelectPanelEvent>>();
  @Output() aOnPanelHide = new EventEmitter<AnyMultiselectCustomEvent<IAnyMultiselectMultiSelectPanelEvent>>();
  @Output() aOnPanelHideStart = new EventEmitter<AnyMultiselectCustomEvent<IAnyMultiselectMultiSelectPanelEvent>>();
  @Output() aOnFocus = new EventEmitter<AnyMultiselectCustomEvent<FocusEvent>>();
  @Output() aOnBlur = new EventEmitter<AnyMultiselectCustomEvent<FocusEvent>>();
  @Output() aOnClick = new EventEmitter<AnyMultiselectCustomEvent<MouseEvent>>();
  constructor(c: ChangeDetectorRef, r: ElementRef, protected z: NgZone) {
    c.detach();
    this.el = r.nativeElement;
  }
}


import type { AnyMultiselectCustomEvent } from '@anywhere-ui/core/dist/components';
import type { MultiSelectChangeEvent as IAnyMultiselectMultiSelectChangeEvent } from '@anywhere-ui/core/dist/components';
import type { MultiSelectPanelEvent as IAnyMultiselectMultiSelectPanelEvent } from '@anywhere-ui/core/dist/components';

export declare interface AnyMultiselect extends Components.AnyMultiselect {
  /**
   * Callback to invoke when value of dropdown changes
   */
  valueChange: EventEmitter<AnyMultiselectCustomEvent<IAnyMultiselectMultiSelectChangeEvent>>;
  /**
   * Emitted when the panel opens (`true`) or closes (`false`).
   */
  visibleChange: EventEmitter<AnyMultiselectCustomEvent<boolean>>;
  /**
   * Callback to invoke when dropdown overlay gets visible
   */
  aOnPanelShow: EventEmitter<AnyMultiselectCustomEvent<IAnyMultiselectMultiSelectPanelEvent>>;
  /**
   * Callback to invoke when dropdown overlay before gets visible
   */
  aOnPanelShowStart: EventEmitter<AnyMultiselectCustomEvent<IAnyMultiselectMultiSelectPanelEvent>>;
  /**
   * Callback to invoke when dropdown overlay gets hidden
   */
  aOnPanelHide: EventEmitter<AnyMultiselectCustomEvent<IAnyMultiselectMultiSelectPanelEvent>>;
  /**
   * Callback to invoke when dropdown overlay before gets hidden
   */
  aOnPanelHideStart: EventEmitter<AnyMultiselectCustomEvent<IAnyMultiselectMultiSelectPanelEvent>>;
  /**
   * Callback to invoke when dropdown gets focus
   */
  aOnFocus: EventEmitter<AnyMultiselectCustomEvent<FocusEvent>>;
  /**
   * Callback to invoke when dropdown loses focus
   */
  aOnBlur: EventEmitter<AnyMultiselectCustomEvent<FocusEvent>>;
  /**
   * Callback to invoke when component is clicked
   */
  aOnClick: EventEmitter<AnyMultiselectCustomEvent<MouseEvent>>;
}


@ProxyCmp({
  defineCustomElementFn: defineAnyOverlay,
  inputs: ['anyStyle', 'appendTo', 'autoZIndex', 'baseZIndex', 'closeLabel', 'deviceMode', 'externalStyles', 'header', 'hideAnimation', 'mobilePresentation', 'pt', 'showAnimation', 'showClose', 'styleClass', 'target', 'unstyled', 'visible']
})
@Component({
  selector: 'any-overlay',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: '<ng-content></ng-content>',
  // eslint-disable-next-line @angular-eslint/no-inputs-metadata-property
  inputs: ['anyStyle', 'appendTo', 'autoZIndex', 'baseZIndex', 'closeLabel', 'deviceMode', 'externalStyles', 'header', 'hideAnimation', 'mobilePresentation', 'pt', 'showAnimation', 'showClose', 'styleClass', 'target', 'unstyled', 'visible'],
  outputs: ['aOnShow', 'aOnShowStart', 'aOnHide', 'aOnHideStart', 'aOnDismiss'],
})
export class AnyOverlay {
  protected el: HTMLAnyOverlayElement;
  @Output() aOnShow = new EventEmitter<AnyOverlayCustomEvent<IAnyOverlayOverlayAnimationDetail>>();
  @Output() aOnShowStart = new EventEmitter<AnyOverlayCustomEvent<IAnyOverlayOverlayAnimationDetail>>();
  @Output() aOnHide = new EventEmitter<AnyOverlayCustomEvent<IAnyOverlayOverlayAnimationDetail>>();
  @Output() aOnHideStart = new EventEmitter<AnyOverlayCustomEvent<IAnyOverlayOverlayAnimationDetail>>();
  @Output() aOnDismiss = new EventEmitter<AnyOverlayCustomEvent<{ reason: IAnyOverlayOverlayDismissReason }>>();
  constructor(c: ChangeDetectorRef, r: ElementRef, protected z: NgZone) {
    c.detach();
    this.el = r.nativeElement;
  }
}


import type { AnyOverlayCustomEvent } from '@anywhere-ui/core/dist/components';
import type { OverlayAnimationDetail as IAnyOverlayOverlayAnimationDetail } from '@anywhere-ui/core/dist/components';
import type { OverlayDismissReason as IAnyOverlayOverlayDismissReason } from '@anywhere-ui/core/dist/components';

export declare interface AnyOverlay extends Components.AnyOverlay {
  /**
   * Callback to invoke when the dropdown overlay becomes visible.
   */
  aOnShow: EventEmitter<AnyOverlayCustomEvent<IAnyOverlayOverlayAnimationDetail>>;
  /**
   * Callback to invoke when the dropdown overlay is about to become visible.
   */
  aOnShowStart: EventEmitter<AnyOverlayCustomEvent<IAnyOverlayOverlayAnimationDetail>>;
  /**
   * Callback to invoke when the dropdown overlay becomes hidden.
   */
  aOnHide: EventEmitter<AnyOverlayCustomEvent<IAnyOverlayOverlayAnimationDetail>>;
  /**
   * Callback to invoke when the dropdown overlay is about to become hidden.
   */
  aOnHideStart: EventEmitter<AnyOverlayCustomEvent<IAnyOverlayOverlayAnimationDetail>>;
  /**
   * Mobile: the user dismissed the sheet with a backdrop tap, a swipe down, the
Escape key or the full-screen close button. The owner closes it by setting
`visible` to `false`.
   */
  aOnDismiss: EventEmitter<AnyOverlayCustomEvent<{ reason: IAnyOverlayOverlayDismissReason }>>;
}


@ProxyCmp({
  defineCustomElementFn: defineAnyPaginator,
  inputs: ['anyStyle', 'currentPageReportTemplate', 'deviceMode', 'disabled', 'externalStyles', 'maxPageLinks', 'page', 'pageStatusTemplate', 'pt', 'rows', 'rowsPerPageLabel', 'rowsPerPageOptions', 'showCurrentPageReport', 'showPageLinks', 'showRowsPerPage', 'styleClass', 'totalRecords', 'unstyled']
})
@Component({
  selector: 'any-paginator',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: '<ng-content></ng-content>',
  // eslint-disable-next-line @angular-eslint/no-inputs-metadata-property
  inputs: ['anyStyle', 'currentPageReportTemplate', 'deviceMode', 'disabled', 'externalStyles', 'maxPageLinks', 'page', 'pageStatusTemplate', 'pt', 'rows', 'rowsPerPageLabel', 'rowsPerPageOptions', 'showCurrentPageReport', 'showPageLinks', 'showRowsPerPage', 'styleClass', 'totalRecords', 'unstyled'],
  outputs: ['pageChange'],
})
export class AnyPaginator {
  protected el: HTMLAnyPaginatorElement;
  @Output() pageChange = new EventEmitter<AnyPaginatorCustomEvent<IAnyPaginatorPaginatorPageChangeEvent>>();
  constructor(c: ChangeDetectorRef, r: ElementRef, protected z: NgZone) {
    c.detach();
    this.el = r.nativeElement;
  }
}


import type { AnyPaginatorCustomEvent } from '@anywhere-ui/core/dist/components';
import type { PaginatorPageChangeEvent as IAnyPaginatorPaginatorPageChangeEvent } from '@anywhere-ui/core/dist/components';

export declare interface AnyPaginator extends Components.AnyPaginator {
  /**
   * Emitted when the page or rows-per-page value changes.
   */
  pageChange: EventEmitter<AnyPaginatorCustomEvent<IAnyPaginatorPaginatorPageChangeEvent>>;
}


@ProxyCmp({
  defineCustomElementFn: defineAnyPanel,
  inputs: ['anyStyle', 'collapsed', 'deviceMode', 'disabled', 'externalStyles', 'header', 'pt', 'styleClass', 'toggleAriaLabel', 'toggleable', 'unstyled'],
  methods: ['toggle']
})
@Component({
  selector: 'any-panel',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: '<ng-content></ng-content>',
  // eslint-disable-next-line @angular-eslint/no-inputs-metadata-property
  inputs: ['anyStyle', 'collapsed', 'deviceMode', 'disabled', 'externalStyles', 'header', 'pt', 'styleClass', 'toggleAriaLabel', 'toggleable', 'unstyled'],
  outputs: ['collapsedChange'],
})
export class AnyPanel {
  protected el: HTMLAnyPanelElement;
  @Output() collapsedChange = new EventEmitter<AnyPanelCustomEvent<boolean>>();
  constructor(c: ChangeDetectorRef, r: ElementRef, protected z: NgZone) {
    c.detach();
    this.el = r.nativeElement;
  }
}


import type { AnyPanelCustomEvent } from '@anywhere-ui/core/dist/components';

export declare interface AnyPanel extends Components.AnyPanel {
  /**
   * Emitted with the new `collapsed` state when the user collapses or expands the panel.
   */
  collapsedChange: EventEmitter<AnyPanelCustomEvent<boolean>>;
}


@ProxyCmp({
  defineCustomElementFn: defineAnyPassword,
  inputs: ['anyStyle', 'autocomplete', 'deviceMode', 'disabled', 'externalStyles', 'feedback', 'floatLabel', 'floatLabelAnimation', 'helperText', 'hideAnimation', 'inputId', 'invalid', 'label', 'maxlength', 'mediumLabel', 'mediumRegex', 'name', 'placeholder', 'promptLabel', 'pt', 'readonly', 'required', 'showAnimation', 'strongLabel', 'strongRegex', 'styleClass', 'toggleLabel', 'toggleMask', 'unstyled', 'value', 'weakLabel'],
  methods: ['getNativeElement', 'setFocus']
})
@Component({
  selector: 'any-password',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: '<ng-content></ng-content>',
  // eslint-disable-next-line @angular-eslint/no-inputs-metadata-property
  inputs: ['anyStyle', 'autocomplete', 'deviceMode', 'disabled', 'externalStyles', 'feedback', 'floatLabel', 'floatLabelAnimation', 'helperText', 'hideAnimation', 'inputId', 'invalid', 'label', 'maxlength', 'mediumLabel', 'mediumRegex', 'name', 'placeholder', 'promptLabel', 'pt', 'readonly', 'required', 'showAnimation', 'strongLabel', 'strongRegex', 'styleClass', 'toggleLabel', 'toggleMask', 'unstyled', 'value', 'weakLabel'],
  outputs: ['valueChange', 'aOnFocus', 'aOnBlur'],
})
export class AnyPassword {
  protected el: HTMLAnyPasswordElement;
  @Output() valueChange = new EventEmitter<AnyPasswordCustomEvent<string>>();
  @Output() aOnFocus = new EventEmitter<AnyPasswordCustomEvent<FocusEvent>>();
  @Output() aOnBlur = new EventEmitter<AnyPasswordCustomEvent<FocusEvent>>();
  constructor(c: ChangeDetectorRef, r: ElementRef, protected z: NgZone) {
    c.detach();
    this.el = r.nativeElement;
  }
}


import type { AnyPasswordCustomEvent } from '@anywhere-ui/core/dist/components';

export declare interface AnyPassword extends Components.AnyPassword {
  /**
   * Emitted when the password changes.
   */
  valueChange: EventEmitter<AnyPasswordCustomEvent<string>>;
  /**
   * Emitted when the input receives the focus.
   */
  aOnFocus: EventEmitter<AnyPasswordCustomEvent<FocusEvent>>;
  /**
   * Emitted when the input loses the focus.
   */
  aOnBlur: EventEmitter<AnyPasswordCustomEvent<FocusEvent>>;
}


@ProxyCmp({
  defineCustomElementFn: defineAnyPopover,
  inputs: ['anyStyle', 'ariaLabel', 'closeOnEscape', 'contentStyleClass', 'deviceMode', 'dismissable', 'externalStyles', 'header', 'position', 'pt', 'styleClass', 'target', 'unstyled', 'visible'],
  methods: ['open', 'close', 'toggle']
})
@Component({
  selector: 'any-popover',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: '<ng-content></ng-content>',
  // eslint-disable-next-line @angular-eslint/no-inputs-metadata-property
  inputs: ['anyStyle', 'ariaLabel', 'closeOnEscape', 'contentStyleClass', 'deviceMode', 'dismissable', 'externalStyles', 'header', 'position', 'pt', 'styleClass', 'target', 'unstyled', 'visible'],
  outputs: ['visibleChange', 'aOnShow', 'aOnHide'],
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


import type { AnyPopoverCustomEvent } from '@anywhere-ui/core/dist/components';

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
  defineCustomElementFn: defineAnyProgressBar,
  inputs: ['animated', 'anyStyle', 'deviceMode', 'externalStyles', 'label', 'max', 'mode', 'pt', 'respectReducedMotion', 'showValue', 'striped', 'styleClass', 'unit', 'unstyled', 'value']
})
@Component({
  selector: 'any-progress-bar',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: '<ng-content></ng-content>',
  // eslint-disable-next-line @angular-eslint/no-inputs-metadata-property
  inputs: ['animated', 'anyStyle', 'deviceMode', 'externalStyles', 'label', 'max', 'mode', 'pt', 'respectReducedMotion', 'showValue', 'striped', 'styleClass', 'unit', 'unstyled', 'value'],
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
  defineCustomElementFn: defineAnyProgressSpinner,
  inputs: ['animationDuration', 'anyStyle', 'ariaLabel', 'deviceMode', 'externalStyles', 'pt', 'strokeWidth', 'styleClass', 'unstyled']
})
@Component({
  selector: 'any-progress-spinner',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: '<ng-content></ng-content>',
  // eslint-disable-next-line @angular-eslint/no-inputs-metadata-property
  inputs: ['animationDuration', 'anyStyle', 'ariaLabel', 'deviceMode', 'externalStyles', 'pt', 'strokeWidth', 'styleClass', 'unstyled'],
})
export class AnyProgressSpinner {
  protected el: HTMLAnyProgressSpinnerElement;
  constructor(c: ChangeDetectorRef, r: ElementRef, protected z: NgZone) {
    c.detach();
    this.el = r.nativeElement;
  }
}


export declare interface AnyProgressSpinner extends Components.AnyProgressSpinner {}


@ProxyCmp({
  defineCustomElementFn: defineAnyRadioButton,
  inputs: ['anyStyle', 'anyTabIndex', 'deviceMode', 'disabled', 'externalStyles', 'helperText', 'inputId', 'invalid', 'label', 'labelStyleClass', 'name', 'pt', 'readonly', 'required', 'styleClass', 'unstyled', 'value'],
  methods: ['setFocus']
})
@Component({
  selector: 'any-radio-button',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: '<ng-content></ng-content>',
  // eslint-disable-next-line @angular-eslint/no-inputs-metadata-property
  inputs: ['anyStyle', 'anyTabIndex', 'deviceMode', 'disabled', 'externalStyles', 'helperText', 'inputId', 'invalid', 'label', 'labelStyleClass', 'name', 'pt', 'readonly', 'required', 'styleClass', 'unstyled', 'value'],
  outputs: ['aOnSelect', 'aOnFocus', 'aOnBlur'],
})
export class AnyRadioButton {
  protected el: HTMLAnyRadioButtonElement;
  @Output() aOnSelect = new EventEmitter<AnyRadioButtonCustomEvent<MouseEvent>>();
  @Output() aOnFocus = new EventEmitter<AnyRadioButtonCustomEvent<FocusEvent>>();
  @Output() aOnBlur = new EventEmitter<AnyRadioButtonCustomEvent<FocusEvent>>();
  constructor(c: ChangeDetectorRef, r: ElementRef, protected z: NgZone) {
    c.detach();
    this.el = r.nativeElement;
  }
}


import type { AnyRadioButtonCustomEvent } from '@anywhere-ui/core/dist/components';

export declare interface AnyRadioButton extends Components.AnyRadioButton {
  /**
   * Callback to invoke on radio button select.
   */
  aOnSelect: EventEmitter<AnyRadioButtonCustomEvent<MouseEvent>>;
  /**
   * Callback to invoke when the radio button receives focus.
   */
  aOnFocus: EventEmitter<AnyRadioButtonCustomEvent<FocusEvent>>;
  /**
   * Callback to invoke when the radio button loses focus.
   */
  aOnBlur: EventEmitter<AnyRadioButtonCustomEvent<FocusEvent>>;
}


@ProxyCmp({
  defineCustomElementFn: defineAnyRadioGroup,
  inputs: ['allowEmptySelection', 'anyStyle', 'deviceMode', 'disabled', 'externalStyles', 'helperText', 'invalid', 'name', 'pt', 'readonly', 'required', 'styleClass', 'unstyled', 'value']
})
@Component({
  selector: 'any-radio-group',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: '<ng-content></ng-content>',
  // eslint-disable-next-line @angular-eslint/no-inputs-metadata-property
  inputs: ['allowEmptySelection', 'anyStyle', 'deviceMode', 'disabled', 'externalStyles', 'helperText', 'invalid', 'name', 'pt', 'readonly', 'required', 'styleClass', 'unstyled', 'value'],
  outputs: ['valueChange'],
})
export class AnyRadioGroup {
  protected el: HTMLAnyRadioGroupElement;
  @Output() valueChange = new EventEmitter<AnyRadioGroupCustomEvent<IAnyRadioGroupRadioGroupChangeEventDetail>>();
  constructor(c: ChangeDetectorRef, r: ElementRef, protected z: NgZone) {
    c.detach();
    this.el = r.nativeElement;
  }
}


import type { AnyRadioGroupCustomEvent } from '@anywhere-ui/core/dist/components';
import type { RadioGroupChangeEventDetail as IAnyRadioGroupRadioGroupChangeEventDetail } from '@anywhere-ui/core/dist/components';

export declare interface AnyRadioGroup extends Components.AnyRadioGroup {
  /**
   * Emitted when the value has changed.
   */
  valueChange: EventEmitter<AnyRadioGroupCustomEvent<IAnyRadioGroupRadioGroupChangeEventDetail>>;
}


@ProxyCmp({
  defineCustomElementFn: defineAnyRating,
  inputs: ['anyStyle', 'cancel', 'deviceMode', 'disabled', 'externalStyles', 'helperText', 'invalid', 'name', 'pt', 'readonly', 'required', 'selectedIcon', 'starLabel', 'stars', 'styleClass', 'unselectedIcon', 'unstyled', 'value'],
  methods: ['setFocus']
})
@Component({
  selector: 'any-rating',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: '<ng-content></ng-content>',
  // eslint-disable-next-line @angular-eslint/no-inputs-metadata-property
  inputs: ['anyStyle', 'cancel', 'deviceMode', 'disabled', 'externalStyles', 'helperText', 'invalid', 'name', 'pt', 'readonly', 'required', 'selectedIcon', 'starLabel', 'stars', 'styleClass', 'unselectedIcon', 'unstyled', 'value'],
  outputs: ['valueChange', 'aOnFocus', 'aOnBlur'],
})
export class AnyRating {
  protected el: HTMLAnyRatingElement;
  @Output() valueChange = new EventEmitter<AnyRatingCustomEvent<number | null>>();
  @Output() aOnFocus = new EventEmitter<AnyRatingCustomEvent<FocusEvent>>();
  @Output() aOnBlur = new EventEmitter<AnyRatingCustomEvent<FocusEvent>>();
  constructor(c: ChangeDetectorRef, r: ElementRef, protected z: NgZone) {
    c.detach();
    this.el = r.nativeElement;
  }
}


import type { AnyRatingCustomEvent } from '@anywhere-ui/core/dist/components';

export declare interface AnyRating extends Components.AnyRating {
  /**
   * Emitted when the score changes (`null` when it is cleared).
   */
  valueChange: EventEmitter<AnyRatingCustomEvent<number | null>>;
  /**
   * Emitted when the focus enters the stars.
   */
  aOnFocus: EventEmitter<AnyRatingCustomEvent<FocusEvent>>;
  /**
   * Emitted when the focus leaves the stars.
   */
  aOnBlur: EventEmitter<AnyRatingCustomEvent<FocusEvent>>;
}


@ProxyCmp({
  defineCustomElementFn: defineAnyRippleEffect,
  inputs: ['anyStyle', 'deviceMode', 'externalStyles', 'pt', 'styleClass', 'type', 'unstyled']
})
@Component({
  selector: 'any-ripple-effect',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: '<ng-content></ng-content>',
  // eslint-disable-next-line @angular-eslint/no-inputs-metadata-property
  inputs: ['anyStyle', 'deviceMode', 'externalStyles', 'pt', 'styleClass', 'type', 'unstyled'],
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
  defineCustomElementFn: defineAnySelectButton,
  inputs: ['allowEmpty', 'anyStyle', 'ariaLabel', 'ariaLabelledBy', 'deviceMode', 'disabled', 'externalStyles', 'helperText', 'inputId', 'invalid', 'multiple', 'name', 'optionDisabled', 'optionIcon', 'optionLabel', 'optionValue', 'options', 'pt', 'readonly', 'required', 'size', 'styleClass', 'unstyled', 'value'],
  methods: ['setFocus']
})
@Component({
  selector: 'any-select-button',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: '<ng-content></ng-content>',
  // eslint-disable-next-line @angular-eslint/no-inputs-metadata-property
  inputs: ['allowEmpty', 'anyStyle', 'ariaLabel', 'ariaLabelledBy', 'deviceMode', 'disabled', 'externalStyles', 'helperText', 'inputId', 'invalid', 'multiple', 'name', 'optionDisabled', 'optionIcon', 'optionLabel', 'optionValue', 'options', 'pt', 'readonly', 'required', 'size', 'styleClass', 'unstyled', 'value'],
  outputs: ['valueChange', 'aOnFocus', 'aOnBlur'],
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


import type { AnySelectButtonCustomEvent } from '@anywhere-ui/core/dist/components';
import type { SelectButtonChangeEvent as IAnySelectButtonSelectButtonChangeEvent } from '@anywhere-ui/core/dist/components';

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
  defineCustomElementFn: defineAnySkeleton,
  inputs: ['animation', 'anyStyle', 'borderRadius', 'deviceMode', 'externalStyles', 'height', 'pt', 'respectReducedMotion', 'shape', 'styleClass', 'unstyled', 'width']
})
@Component({
  selector: 'any-skeleton',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: '<ng-content></ng-content>',
  // eslint-disable-next-line @angular-eslint/no-inputs-metadata-property
  inputs: ['animation', 'anyStyle', 'borderRadius', 'deviceMode', 'externalStyles', 'height', 'pt', 'respectReducedMotion', 'shape', 'styleClass', 'unstyled', 'width'],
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
  defineCustomElementFn: defineAnySlider,
  inputs: ['anyStyle', 'ariaLabel', 'ariaLabelledBy', 'deviceMode', 'disabled', 'externalStyles', 'helperText', 'inputId', 'invalid', 'max', 'min', 'name', 'orientation', 'pt', 'range', 'readonly', 'required', 'showTicks', 'step', 'styleClass', 'tooltip', 'unstyled', 'value', 'valueFormat'],
  methods: ['setFocus']
})
@Component({
  selector: 'any-slider',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: '<ng-content></ng-content>',
  // eslint-disable-next-line @angular-eslint/no-inputs-metadata-property
  inputs: ['anyStyle', 'ariaLabel', 'ariaLabelledBy', 'deviceMode', 'disabled', 'externalStyles', 'helperText', 'inputId', 'invalid', 'max', 'min', 'name', 'orientation', 'pt', 'range', 'readonly', 'required', 'showTicks', 'step', 'styleClass', 'tooltip', 'unstyled', 'value', 'valueFormat'],
  outputs: ['valueChange', 'aOnSlideEnd', 'aOnFocus', 'aOnBlur'],
})
export class AnySlider {
  protected el: HTMLAnySliderElement;
  @Output() valueChange = new EventEmitter<AnySliderCustomEvent<IAnySliderSliderChangeEvent>>();
  @Output() aOnSlideEnd = new EventEmitter<AnySliderCustomEvent<IAnySliderSliderChangeEvent>>();
  @Output() aOnFocus = new EventEmitter<AnySliderCustomEvent<FocusEvent>>();
  @Output() aOnBlur = new EventEmitter<AnySliderCustomEvent<FocusEvent>>();
  constructor(c: ChangeDetectorRef, r: ElementRef, protected z: NgZone) {
    c.detach();
    this.el = r.nativeElement;
  }
}


import type { AnySliderCustomEvent } from '@anywhere-ui/core/dist/components';
import type { SliderChangeEvent as IAnySliderSliderChangeEvent } from '@anywhere-ui/core/dist/components';

export declare interface AnySlider extends Components.AnySlider {
  /**
   * Emitted on every change while dragging, clicking or using the keyboard.
   */
  valueChange: EventEmitter<AnySliderCustomEvent<IAnySliderSliderChangeEvent>>;
  /**
   * Emitted once when a drag or a key press ends.
   */
  aOnSlideEnd: EventEmitter<AnySliderCustomEvent<IAnySliderSliderChangeEvent>>;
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
  defineCustomElementFn: defineAnySplitter,
  inputs: ['anyStyle', 'deviceMode', 'disabled', 'externalStyles', 'gutterSize', 'layout', 'mobileLayout', 'pt', 'stateKey', 'stateStorage', 'step', 'styleClass', 'unstyled'],
  methods: ['resetSizes']
})
@Component({
  selector: 'any-splitter',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: '<ng-content></ng-content>',
  // eslint-disable-next-line @angular-eslint/no-inputs-metadata-property
  inputs: ['anyStyle', 'deviceMode', 'disabled', 'externalStyles', 'gutterSize', 'layout', 'mobileLayout', 'pt', 'stateKey', 'stateStorage', 'step', 'styleClass', 'unstyled'],
  outputs: ['aOnResizeStart', 'aOnResizeEnd'],
})
export class AnySplitter {
  protected el: HTMLAnySplitterElement;
  @Output() aOnResizeStart = new EventEmitter<AnySplitterCustomEvent<IAnySplitterSplitterResizeEvent>>();
  @Output() aOnResizeEnd = new EventEmitter<AnySplitterCustomEvent<IAnySplitterSplitterResizeEvent>>();
  constructor(c: ChangeDetectorRef, r: ElementRef, protected z: NgZone) {
    c.detach();
    this.el = r.nativeElement;
  }
}


import type { AnySplitterCustomEvent } from '@anywhere-ui/core/dist/components';
import type { SplitterResizeEvent as IAnySplitterSplitterResizeEvent } from '@anywhere-ui/core/dist/components';

export declare interface AnySplitter extends Components.AnySplitter {
  /**
   * Emitted when a gutter starts to move, by a pointer or a key, with the sizes before the move.
   */
  aOnResizeStart: EventEmitter<AnySplitterCustomEvent<IAnySplitterSplitterResizeEvent>>;
  /**
   * Emitted when a gutter stops, with the new sizes.
   */
  aOnResizeEnd: EventEmitter<AnySplitterCustomEvent<IAnySplitterSplitterResizeEvent>>;
}


@ProxyCmp({
  defineCustomElementFn: defineAnySplitterPanel,
  inputs: ['anyStyle', 'deviceMode', 'externalStyles', 'gutterAriaLabel', 'minSize', 'pt', 'size', 'styleClass', 'unstyled']
})
@Component({
  selector: 'any-splitter-panel',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: '<ng-content></ng-content>',
  // eslint-disable-next-line @angular-eslint/no-inputs-metadata-property
  inputs: ['anyStyle', 'deviceMode', 'externalStyles', 'gutterAriaLabel', 'minSize', 'pt', 'size', 'styleClass', 'unstyled'],
})
export class AnySplitterPanel {
  protected el: HTMLAnySplitterPanelElement;
  constructor(c: ChangeDetectorRef, r: ElementRef, protected z: NgZone) {
    c.detach();
    this.el = r.nativeElement;
  }
}


export declare interface AnySplitterPanel extends Components.AnySplitterPanel {}


@ProxyCmp({
  defineCustomElementFn: defineAnyTabPanel,
  inputs: ['disabled', 'header', 'selected']
})
@Component({
  selector: 'any-tab-panel',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: '<ng-content></ng-content>',
  // eslint-disable-next-line @angular-eslint/no-inputs-metadata-property
  inputs: ['disabled', 'header', 'selected'],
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
  defineCustomElementFn: defineAnyTabView,
  inputs: ['activeIndex', 'anyStyle', 'deviceMode', 'externalStyles', 'pt', 'styleClass', 'swipeable', 'unstyled']
})
@Component({
  selector: 'any-tab-view',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: '<ng-content></ng-content>',
  // eslint-disable-next-line @angular-eslint/no-inputs-metadata-property
  inputs: ['activeIndex', 'anyStyle', 'deviceMode', 'externalStyles', 'pt', 'styleClass', 'swipeable', 'unstyled'],
  outputs: ['aOnTabChange'],
})
export class AnyTabView {
  protected el: HTMLAnyTabViewElement;
  @Output() aOnTabChange = new EventEmitter<AnyTabViewCustomEvent<IAnyTabViewTabViewChangeEvent>>();
  constructor(c: ChangeDetectorRef, r: ElementRef, protected z: NgZone) {
    c.detach();
    this.el = r.nativeElement;
  }
}


import type { AnyTabViewCustomEvent } from '@anywhere-ui/core/dist/components';
import type { TabViewChangeEvent as IAnyTabViewTabViewChangeEvent } from '@anywhere-ui/core/dist/components';

export declare interface AnyTabView extends Components.AnyTabView {
  /**
   * Emitted when the user opens a tab (a click, the keyboard or a swipe); not
when `activeIndex` is set from code.
   */
  aOnTabChange: EventEmitter<AnyTabViewCustomEvent<IAnyTabViewTabViewChangeEvent>>;
}


@ProxyCmp({
  defineCustomElementFn: defineAnyTag,
  inputs: ['anyStyle', 'deviceMode', 'externalStyles', 'icon', 'pt', 'rounded', 'severity', 'styleClass', 'unstyled', 'value']
})
@Component({
  selector: 'any-tag',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: '<ng-content></ng-content>',
  // eslint-disable-next-line @angular-eslint/no-inputs-metadata-property
  inputs: ['anyStyle', 'deviceMode', 'externalStyles', 'icon', 'pt', 'rounded', 'severity', 'styleClass', 'unstyled', 'value'],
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
  defineCustomElementFn: defineAnyToast,
  inputs: ['anyStyle', 'ariaLabel', 'baseZIndex', 'deviceMode', 'externalStyles', 'group', 'maxWidth', 'mobileStackLimit', 'position', 'pt', 'styleClass', 'unstyled'],
  methods: ['show', 'clear']
})
@Component({
  selector: 'any-toast',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: '<ng-content></ng-content>',
  // eslint-disable-next-line @angular-eslint/no-inputs-metadata-property
  inputs: ['anyStyle', 'ariaLabel', 'baseZIndex', 'deviceMode', 'externalStyles', 'group', 'maxWidth', 'mobileStackLimit', 'position', 'pt', 'styleClass', 'unstyled'],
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
  defineCustomElementFn: defineAnyToggleButton,
  inputs: ['anyStyle', 'anyTabIndex', 'ariaLabel', 'ariaLabelledBy', 'checked', 'checkedIcon', 'checkedLabel', 'deviceMode', 'disabled', 'externalStyles', 'helperText', 'iconPos', 'inputId', 'invalid', 'name', 'pt', 'readonly', 'required', 'size', 'styleClass', 'uncheckedIcon', 'uncheckedLabel', 'unstyled'],
  methods: ['setFocus']
})
@Component({
  selector: 'any-toggle-button',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: '<ng-content></ng-content>',
  // eslint-disable-next-line @angular-eslint/no-inputs-metadata-property
  inputs: ['anyStyle', 'anyTabIndex', 'ariaLabel', 'ariaLabelledBy', 'checked', 'checkedIcon', 'checkedLabel', 'deviceMode', 'disabled', 'externalStyles', 'helperText', 'iconPos', 'inputId', 'invalid', 'name', 'pt', 'readonly', 'required', 'size', 'styleClass', 'uncheckedIcon', 'uncheckedLabel', 'unstyled'],
  outputs: ['valueChange', 'aOnFocus', 'aOnBlur'],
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


import type { AnyToggleButtonCustomEvent } from '@anywhere-ui/core/dist/components';
import type { ToggleButtonChangeEvent as IAnyToggleButtonToggleButtonChangeEvent } from '@anywhere-ui/core/dist/components';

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
  defineCustomElementFn: defineAnyToolbar,
  inputs: ['anyStyle', 'ariaLabel', 'deviceMode', 'externalStyles', 'overflow', 'pt', 'styleClass', 'unstyled']
})
@Component({
  selector: 'any-toolbar',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: '<ng-content></ng-content>',
  // eslint-disable-next-line @angular-eslint/no-inputs-metadata-property
  inputs: ['anyStyle', 'ariaLabel', 'deviceMode', 'externalStyles', 'overflow', 'pt', 'styleClass', 'unstyled'],
})
export class AnyToolbar {
  protected el: HTMLAnyToolbarElement;
  constructor(c: ChangeDetectorRef, r: ElementRef, protected z: NgZone) {
    c.detach();
    this.el = r.nativeElement;
  }
}


export declare interface AnyToolbar extends Components.AnyToolbar {}


@ProxyCmp({
  defineCustomElementFn: defineAnyTooltip,
  inputs: ['anyStyle', 'ariaLabel', 'content', 'contentStyleClass', 'deviceMode', 'disabled', 'externalStyles', 'hideDelay', 'position', 'pt', 'showDelay', 'styleClass', 'target', 'touchHideDelay', 'unstyled'],
  methods: ['open', 'close']
})
@Component({
  selector: 'any-tooltip',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: '<ng-content></ng-content>',
  // eslint-disable-next-line @angular-eslint/no-inputs-metadata-property
  inputs: ['anyStyle', 'ariaLabel', 'content', 'contentStyleClass', 'deviceMode', 'disabled', 'externalStyles', 'hideDelay', 'position', 'pt', 'showDelay', 'styleClass', 'target', 'touchHideDelay', 'unstyled'],
  outputs: ['aOnShow', 'aOnHide'],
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


import type { AnyTooltipCustomEvent } from '@anywhere-ui/core/dist/components';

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
  defineCustomElementFn: defineAnyTree,
  inputs: ['anyStyle', 'checkbox', 'deviceMode', 'disabled', 'emptyMessage', 'expandedKeys', 'externalStyles', 'nodes', 'pt', 'selectedKeys', 'selectionMode', 'styleClass', 'unstyled']
})
@Component({
  selector: 'any-tree',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: '<ng-content></ng-content>',
  // eslint-disable-next-line @angular-eslint/no-inputs-metadata-property
  inputs: ['anyStyle', 'checkbox', 'deviceMode', 'disabled', 'emptyMessage', 'expandedKeys', 'externalStyles', 'nodes', 'pt', 'selectedKeys', 'selectionMode', 'styleClass', 'unstyled'],
  outputs: ['aOnNodeSelect', 'aOnNodeToggle', 'treeSelectionChange'],
})
export class AnyTree {
  protected el: HTMLAnyTreeElement;
  @Output() aOnNodeSelect = new EventEmitter<AnyTreeCustomEvent<{ node: IAnyTreeTreeNode }>>();
  @Output() aOnNodeToggle = new EventEmitter<AnyTreeCustomEvent<{ node: IAnyTreeTreeNode; expanded: boolean }>>();
  @Output() treeSelectionChange = new EventEmitter<AnyTreeCustomEvent<{ keys: any[]; node?: IAnyTreeTreeNode }>>();
  constructor(c: ChangeDetectorRef, r: ElementRef, protected z: NgZone) {
    c.detach();
    this.el = r.nativeElement;
  }
}


import type { AnyTreeCustomEvent } from '@anywhere-ui/core/dist/components';
import type { TreeNode as IAnyTreeTreeNode } from '@anywhere-ui/core/dist/components';

export declare interface AnyTree extends Components.AnyTree {
  /**
   * Emitted when a node is selected or unselected.
   */
  aOnNodeSelect: EventEmitter<AnyTreeCustomEvent<{ node: IAnyTreeTreeNode }>>;
  /**
   * Emitted when a node expands or collapses.
   */
  aOnNodeToggle: EventEmitter<AnyTreeCustomEvent<{ node: IAnyTreeTreeNode; expanded: boolean }>>;
  /**
   * Emitted with the selected keys after the selection changes.
   */
  treeSelectionChange: EventEmitter<AnyTreeCustomEvent<{ keys: any[]; node?: IAnyTreeTreeNode }>>;
}


@ProxyCmp({
  defineCustomElementFn: defineAnyTreeTable,
  inputs: ['anyStyle', 'columns', 'deviceMode', 'disabled', 'emptyFilterMessage', 'emptyMessage', 'expandedKeys', 'externalStyles', 'filterMode', 'filters', 'globalFilter', 'loading', 'pt', 'selectedKeys', 'selectionMode', 'sortField', 'sortOrder', 'styleClass', 'unstyled', 'value'],
  methods: ['expandAll', 'collapseAll']
})
@Component({
  selector: 'any-tree-table',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: '<ng-content></ng-content>',
  // eslint-disable-next-line @angular-eslint/no-inputs-metadata-property
  inputs: ['anyStyle', 'columns', 'deviceMode', 'disabled', 'emptyFilterMessage', 'emptyMessage', 'expandedKeys', 'externalStyles', 'filterMode', 'filters', 'globalFilter', 'loading', 'pt', 'selectedKeys', 'selectionMode', 'sortField', 'sortOrder', 'styleClass', 'unstyled', 'value'],
  outputs: ['aOnNodeToggle', 'selectedKeysChange', 'sortChange', 'filterChange'],
})
export class AnyTreeTable {
  protected el: HTMLAnyTreeTableElement;
  @Output() aOnNodeToggle = new EventEmitter<AnyTreeTableCustomEvent<IAnyTreeTableTreeTableToggleEvent>>();
  @Output() selectedKeysChange = new EventEmitter<AnyTreeTableCustomEvent<IAnyTreeTableTreeTableSelectionEvent>>();
  @Output() sortChange = new EventEmitter<AnyTreeTableCustomEvent<IAnyTreeTableTreeTableSortEvent>>();
  @Output() filterChange = new EventEmitter<AnyTreeTableCustomEvent<IAnyTreeTableTreeTableFilterEvent>>();
  constructor(c: ChangeDetectorRef, r: ElementRef, protected z: NgZone) {
    c.detach();
    this.el = r.nativeElement;
  }
}


import type { AnyTreeTableCustomEvent } from '@anywhere-ui/core/dist/components';
import type { TreeTableToggleEvent as IAnyTreeTableTreeTableToggleEvent } from '@anywhere-ui/core/dist/components';
import type { TreeTableSelectionEvent as IAnyTreeTableTreeTableSelectionEvent } from '@anywhere-ui/core/dist/components';
import type { TreeTableSortEvent as IAnyTreeTableTreeTableSortEvent } from '@anywhere-ui/core/dist/components';
import type { TreeTableFilterEvent as IAnyTreeTableTreeTableFilterEvent } from '@anywhere-ui/core/dist/components';

export declare interface AnyTreeTable extends Components.AnyTreeTable {
  /**
   * Emitted when a row expands or collapses; a `leaf: false` node loads its children here.
   */
  aOnNodeToggle: EventEmitter<AnyTreeTableCustomEvent<IAnyTreeTableTreeTableToggleEvent>>;
  /**
   * Emitted with the selected keys after the selection changes.
   */
  selectedKeysChange: EventEmitter<AnyTreeTableCustomEvent<IAnyTreeTableTreeTableSelectionEvent>>;
  /**
   * Emitted when a column header changes the sort.
   */
  sortChange: EventEmitter<AnyTreeTableCustomEvent<IAnyTreeTableTreeTableSortEvent>>;
  /**
   * Emitted when a filter of the filter row changes.
   */
  filterChange: EventEmitter<AnyTreeTableCustomEvent<IAnyTreeTableTreeTableFilterEvent>>;
}


@ProxyCmp({
  defineCustomElementFn: defineAnyVirtualScroller,
  inputs: ['anyStyle', 'contentElemClass', 'contentElemTag', 'delay', 'deviceMode', 'emptyMessage', 'itemElemClass', 'itemSize', 'itemTag', 'items', 'lazy', 'pt', 'rowsPerPage', 'scrollElemClass', 'scrollerHeight', 'styleClass', 'unstyled']
})
@Component({
  selector: 'any-virtual-scroller',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: '<ng-content></ng-content>',
  // eslint-disable-next-line @angular-eslint/no-inputs-metadata-property
  inputs: ['anyStyle', 'contentElemClass', 'contentElemTag', 'delay', 'deviceMode', 'emptyMessage', 'itemElemClass', 'itemSize', 'itemTag', 'items', 'lazy', 'pt', 'rowsPerPage', 'scrollElemClass', 'scrollerHeight', 'styleClass', 'unstyled'],
  outputs: ['aOnScrollProgress', 'aOnClusterChange', 'aOnClusterWillChange', 'aOnLazyLoad', 'aOnItemClick'],
})
export class AnyVirtualScroller {
  protected el: HTMLAnyVirtualScrollerElement;
  @Output() aOnScrollProgress = new EventEmitter<AnyVirtualScrollerCustomEvent<IAnyVirtualScrollerVirtualScrollerScrollProgressEvent>>();
  @Output() aOnClusterChange = new EventEmitter<AnyVirtualScrollerCustomEvent<IAnyVirtualScrollerVirtualScrollerRangeEvent>>();
  @Output() aOnClusterWillChange = new EventEmitter<AnyVirtualScrollerCustomEvent<IAnyVirtualScrollerVirtualScrollerClusterWillChangeEvent>>();
  @Output() aOnLazyLoad = new EventEmitter<AnyVirtualScrollerCustomEvent<IAnyVirtualScrollerVirtualScrollerRangeEvent>>();
  @Output() aOnItemClick = new EventEmitter<AnyVirtualScrollerCustomEvent<IAnyVirtualScrollerVirtualScrollerItemClickEvent>>();
  constructor(c: ChangeDetectorRef, r: ElementRef, protected z: NgZone) {
    c.detach();
    this.el = r.nativeElement;
  }
}


import type { AnyVirtualScrollerCustomEvent } from '@anywhere-ui/core/dist/components';
import type { VirtualScrollerScrollProgressEvent as IAnyVirtualScrollerVirtualScrollerScrollProgressEvent } from '@anywhere-ui/core/dist/components';
import type { VirtualScrollerRangeEvent as IAnyVirtualScrollerVirtualScrollerRangeEvent } from '@anywhere-ui/core/dist/components';
import type { VirtualScrollerClusterWillChangeEvent as IAnyVirtualScrollerVirtualScrollerClusterWillChangeEvent } from '@anywhere-ui/core/dist/components';
import type { VirtualScrollerItemClickEvent as IAnyVirtualScrollerVirtualScrollerItemClickEvent } from '@anywhere-ui/core/dist/components';

export declare interface AnyVirtualScroller extends Components.AnyVirtualScroller {
  /**
   * Will be called on scrolling. Returns progress position
   */
  aOnScrollProgress: EventEmitter<AnyVirtualScrollerCustomEvent<IAnyVirtualScrollerVirtualScrollerScrollProgressEvent>>;
  /**
   * Will be called right after replacing previous cluster with new one
   */
  aOnClusterChange: EventEmitter<AnyVirtualScrollerCustomEvent<IAnyVirtualScrollerVirtualScrollerRangeEvent>>;
  /**
   * Will be called right before replacing previous cluster with new one
   */
  aOnClusterWillChange: EventEmitter<AnyVirtualScrollerCustomEvent<IAnyVirtualScrollerVirtualScrollerClusterWillChangeEvent>>;
  /**
   * Callback to invoke in lazy mode to load new data
   */
  aOnLazyLoad: EventEmitter<AnyVirtualScrollerCustomEvent<IAnyVirtualScrollerVirtualScrollerRangeEvent>>;
  /**
   * Callback when item is clicked
   */
  aOnItemClick: EventEmitter<AnyVirtualScrollerCustomEvent<IAnyVirtualScrollerVirtualScrollerItemClickEvent>>;
}


