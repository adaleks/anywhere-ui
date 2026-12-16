// import Iconify from '@iconify/iconify';
import {
  Component,
  Prop,
  State,
  Element,
  h,
  Event,
  EventEmitter,
  Watch,
  Listen,
  Host,
  Method,
} from "@stencil/core";
import _ from "lodash";
import Iconify from "@iconify/iconify";
import { loadIcons } from "../../utils/load-icons";
import { findAndReplaceInnerHtml, get } from "../../utils/utils";
import { renderHiddenInput } from "../../utils/helpers";
import { config } from "../../global/config";
import {
  classNames,
  getPT,
  mergeStyles,
  splitPT,
} from "../../utils/pt";
import { applyShadowStyles } from "../../utils/styles";
import type { AnywhereStyle } from "../../utils/styles";
import type { AnyDropdownPassThroughOptions } from "./dropdown-pt";

const parseValue = (value: any) => {
  if (value == null) {
    return undefined;
  }
  if (Array.isArray(value)) {
    return value.join(",");
  }
  return value.toString();
};

/**
 * Dropdown, also known as Select, is used to choose an item from a collection of options.
 *
 * @part any-dropdown - This refers to the actual component.
 * @slot item - Represents individual items in the dropdown list.
 *   Use this slot to customize the appearance of each item in the list.
 * @slot selectedItem - Represents the currently selected item in the dropdown.
 *   Use this slot to customize the appearance of the selected item in the dropdown.
 */
@Component({
  tag: "any-dropdown",
  styleUrl: "dropdown.scss",
  shadow: true,
})
export class AnyDropdown {
  private dropdownWrapper: HTMLElement;
  private selectedOptionLabel: string = null;
  private hasItemSlot: boolean;
  private hasSelectedItemSlot: boolean;
  private selectedItem: any = null;
  private textInput?: HTMLInputElement;

  @Element() private element: HTMLElement;

  private isUnstyled = false;

  /** Controls overlay visibility. */
  @Prop({ mutable: true }) isOpened: boolean = false;
  private openedAt = 0;

  /**
   * An array of objects to display as the available options.
   */
  @Prop() options: any[] = null;

  /**
   * Name of the label field of an option
   */
  @Prop() optionLabel: string = "label";

  /**
   * Identifier of the focus input to match a label defined for the component.
   */
  @Prop() inputId: string = `any-dd-${dropdownIds++}`;

  /**
   * Name of the dropdown input.
   */
  @Prop() name: string = this.inputId;

  /**
   * When specified, displays a filter input at header.
   */
  @Prop() filter: boolean = false;

  /**
   * Name of the value field of an option.
   */
  @Prop() optionValue: string = "value";

  /**
   * Default text to display when no option is selected.
   */
  @Prop() placeholder?: string = null;

  /**
   * Icon class of the dropdown icon.
   */
  @Prop() dropdownIcon?: string = "fa-solid:chevron-down";

  /**
   * Icon class of the dropdown clear icon.
   */
  @Prop() clearIcon?: string = "fa-solid:times";

  /**
   * Base zIndex value to use in layering.
   */
  @Prop() baseZIndex?: string = "0";

  /**
   * Keyframe name the show animation.
   */
  @Prop() showAnimation?: string = "fadeScaleIn";

  /**
   * Transition options of the hide animation.
   */
  @Prop() hideAnimation?: string = "fadeScaleOut";

  /**
   * Index of the element in tabbing order.
   */
  @Prop() anyTabIndex?: number = 0;

  /**
   * Inline style of the element.
   */
  @Prop() anyStyle?: any = null;

  /**
   * Pass Through options for the dropdown sections.
   */
  @Prop() pt?: AnyDropdownPassThroughOptions = null;

  /**
   * Removes the default styles. Falls back to the global `unstyled` config.
   */
  @Prop() unstyled?: boolean = undefined;

  /**
   * External styles adopted into this component's shadow root.
   */
  @Prop() externalStyles?: AnywhereStyle[] = null;

  /**
   * Height of the viewport in pixels, a scrollbar is defined if height of list exceeds this value.
   */
  @Prop() panelScrollHeight?: string = "200px";

  /**
   * When enabled, a clear icon is displayed to clear the value.
   */
  @Prop() showClear?: boolean = false;

  /**
   * Whether to automatically manage layering.
   */
  @Prop() autoZIndex?: boolean = true;

  /**
   * Value of the dropdown list.
   */
  @Prop({ mutable: true }) value?: any = null;

  /**
   * When present, it specifies that the element should be disabled.
   */
  @Prop() disabled: boolean = false;

  /**
   * When present, it specifies that the element value cannot be changed.
   */
  @Prop() readonly: boolean = false;

  /** When present, the dropdown is required. */
  @Prop() required: boolean = false;

  /** Marks the dropdown as invalid and styles the helper text as an error. */
  @Prop() invalid: boolean = false;

  /** Helper or error message shown below the dropdown. */
  @Prop() helperText: string;

  /**
   * When present, list virtual scroller is enabled.
   */
  @Prop() virtualScroll: boolean = false;

  /**
   * Callback to invoke when value of dropdown changes.
   */
  @Event() valueChange?: EventEmitter;

  /**
   * Callback to invoke when dropdown overlay gets visible.
   */
  @Event() aOnPanelShow?: EventEmitter;

  /**
   * Callback to invoke when dropdown overlay before gets visible.
   */
  @Event() aOnPanelShowStart?: EventEmitter;

  /**
   * Callback to invoke when dropdown overlay gets hidden.
   */
  @Event() aOnPanelHide?: EventEmitter;

  /**
   * Callback to invoke when dropdown overlay before gets hidden.
   */
  @Event() aOnPanelHideStart?: EventEmitter;

  /**
   * Callback to invoke when dropdown gets focus.
   */
  @Event() aOnFocus?: EventEmitter;

  /**
   * Callback to invoke when dropdown loses focus.
   */
  @Event() aOnBlur?: EventEmitter;

  /**
   * Callback to invoke when component is clicked.
   */
  @Event() aOnClick?: EventEmitter;

  @Watch("value")
  valueChanged() {
    // console.debug("The new value of DropDown is: ", newValue, oldValue);
    if (this.options) {
      this.selectedItem = this.options.find((x) =>
        _.isEqual(x.value, this.value)
      );
      if (this.selectedItem && this.showClear) {
        const dropdownClearElement = this.element.shadowRoot.querySelector(
          ".any-dropdown-clear-icon"
        );
        if (dropdownClearElement)
          dropdownClearElement.innerHTML = Iconify.renderHTML(
            this.clearIcon,
            {}
          );
      }
      const labelEl = this.element.shadowRoot.querySelector(
        ".any-dropdown-label"
      ) as HTMLElement;
      if (
        this.selectedItem &&
        get(this.optionLabel.split("."), this.selectedItem) &&
        !this.hasSelectedItemSlot
      ) {
        labelEl.innerHTML = get(this.optionLabel.split("."), this.selectedItem);
        labelEl.classList.remove("any-placeholder");
      }

      if (!this.value && !this.selectedItem) {
        labelEl.classList.add("any-placeholder");
        this.selectedOptionLabel = null;
        if (!this.hasSelectedItemSlot && this.placeholder) {
          labelEl.innerHTML = this.placeholder;
        }
      }
    }
  }

  @Listen("click", { target: "document" })
  handleClick(e) {
    // if (this.readonly) return;
    if (e.srcElement === this.element) {
      this.aOnClick.emit(e);
    }
    this.handleClickOutside(e);
  }

  @Watch("isOpened")
  isOpenedChanged(opened: boolean) {
    if (opened) this.openedAt = Date.now();
  }
  @Watch("unstyled")
  unstyledChanged() {
    this.isUnstyled = this.unstyled ?? config.getBoolean("unstyled", false);
    applyShadowStyles(this.element, {
      unstyled: this.isUnstyled,
      styles: this.externalStyles,
    });
  }

  /** Opens the overlay. */
  @Method()
  async open(): Promise<void> {
    if (this.disabled || this.readonly) return;
    this.isOpened = true;
  }

  /** Closes the overlay. */
  @Method()
  async close(): Promise<void> {
    this.isOpened = false;
  }
  componentDidLoad() {
    if (this.isOpened) this.openedAt = Date.now();
    this.dropdownWrapper = this.element.shadowRoot.querySelector(
      ".any-dropdown"
    ) as HTMLElement;
    applyShadowStyles(this.element, {
      unstyled: this.isUnstyled,
      styles: this.externalStyles,
    });
    // const dropdownPanelClone = this.element.shadowRoot.querySelector(
    //   ".any-dropdown-panel-clone"
    // ) as HTMLElement;
    if (this.value) {
      const labelEl = this.element.shadowRoot.querySelector(
        ".any-dropdown-label"
      ) as HTMLElement;
      if (this.selectedItem)
        if (this.showClear) {
          const dropdownClearElement = this.element.shadowRoot.querySelector(
            ".any-dropdown-clear-icon"
          );
          dropdownClearElement.innerHTML = Iconify.renderHTML(
            this.clearIcon,
            {}
          );
        }
      labelEl.classList.remove("any-placeholder");
      if (
        this.selectedItem &&
        get(this.optionLabel.split("."), this.selectedItem) &&
        !this.hasSelectedItemSlot
      ) {
        labelEl.innerHTML = get(this.optionLabel.split("."), this.selectedItem);
        labelEl.classList.remove("any-placeholder");
        //  this.selectedOptionLabel = label;
      }
    }
    // this.panelHeight = dropdownPanelClone.offsetHeight;
    // dropdownPanelClone.remove();
  }

  componentWillLoad() {
    this.isUnstyled =
      this.unstyled ?? config.getBoolean("unstyled", false);
    this.hasItemSlot = !!this.element.querySelector('[slot="item"]');
    this.hasSelectedItemSlot = !!this.element.querySelector(
      '[slot="selectedItem"]'
    );

    this.loadIcons();
    if (this.value) {
      this.selectedItem = this.options.find((x) =>
        _.isEqual(x.value, this.value)
      );
    }
  }

  async loadIcons() {
    await loadIcons([this.dropdownIcon, this.clearIcon]).catch((err) => {
      console.error("Failed to load icons:", err.missing);
    });
    const dropdownTriggerElement = this.element.shadowRoot.querySelector(
      ".any-dropdown-trigger-icon"
    );
    dropdownTriggerElement.innerHTML = Iconify.renderHTML(
      this.dropdownIcon,
      {}
    );
  }

  private handleElementClick(e) {
    if (this.disabled || this.readonly) return;
    const multiselectClearElement = this.element.shadowRoot.querySelector(
      ".any-dropdown-clear-icon"
    );

    if (!e.composedPath().includes(multiselectClearElement)) {
      const overlayElement = this.element.shadowRoot
        .querySelector("any-listbox")
        .shadowRoot.querySelector(".any-listbox-header") as HTMLElement;
      if (!e.composedPath().includes(overlayElement)) {
        this.isOpened = !this.isOpened;
      }
      if (!this.isOpened) this.textInput.focus();
    } else {
      this.isOpened = false;
    }

    if (!this.isOpened) {
      const rippleElements = this.element.shadowRoot
        .querySelector("any-listbox")
        ?.shadowRoot.querySelectorAll("any-ripple-effect");

      rippleElements?.forEach((rippleElement) => {
        rippleElement.shadowRoot
          ?.querySelector(".any-ink")
          ?.classList.remove("any-ink-active");
      });
    }
  }

  handleClickOutside = (event: MouseEvent) => {
    if (Date.now() - this.openedAt < 250) return;
    const overlayElement = this.element.shadowRoot
      .querySelector("any-overlay")
      ?.shadowRoot.querySelector(".any-overlay");
    const clickedElement = event.target as HTMLElement;
    if (
      overlayElement &&
      !overlayElement.contains(clickedElement) &&
      !this.element.contains(clickedElement) &&
      !clickedElement.classList.contains(".any-element")
    ) {
      this.isOpened = false;
    }
    if (!this.element.contains(clickedElement) && this.textInput) {
      this.textInput.blur();
    }
  };

  onClearClick(_e: MouseEvent) {
    this.value = null;
    this.valueChange.emit({ originalEvent: _e, value: null });
    // this.focus = false;
  }

  private onValueChangeCallback(event) {
    if (!event.detail.value || _.isEmpty(event.detail.originalEvent)) return;
    const label = event.detail.originalEvent.currentTarget.ariaLabel;
    const labelEl = this.element.shadowRoot.querySelector(
      ".any-dropdown-label"
    ) as HTMLElement;
    this.selectedOptionLabel = label;
    this.value = event.detail.value;
    this.valueChange.emit({
      originalEvent: event.detail.originalEvent,
      value: this.value,
    });
    if (this.selectedOptionLabel) {
      labelEl.classList.remove("any-placeholder");
    } else {
      labelEl.classList.add("any-placeholder");
    }
  }

  private getContent(slot: string, itemData?: any) {
    const node = this.element
      .querySelector('[slot="' + slot + '"]')
      .cloneNode(true) as HTMLElement;

    if (!itemData) {
      return node.innerHTML;
    }
    const newNode = findAndReplaceInnerHtml(node, itemData);

    return newNode.innerHTML;
  }

  onOverlayShowStart(e: CustomEvent) {
    if (this.filter) {
      const listbox = this.element.shadowRoot.querySelector(
        "any-listbox"
      ) as HTMLAnyListboxElement;
      listbox.setFilterInputFocus();
    }

    this.aOnPanelShowStart.emit(e);
  }

  onOverlayHideStart(e: CustomEvent) {
    this.aOnPanelHideStart.emit(e);
  }

  onOverlayHide(e: CustomEvent) {
    this.aOnPanelHide.emit(e);
  }

  onOverlayShow(e: CustomEvent) {
    this.aOnPanelShow.emit(e);
  }

  private syncFocusPart(focused: boolean) {
    const parts = (this.dropdownWrapper.getAttribute("part") || "any-dropdown")
      .split(/\s+/)
      .filter(Boolean)
      .filter((part) => part !== "any-dropdown-focused");
    if (focused) parts.push("any-dropdown-focused");
    this.dropdownWrapper.setAttribute("part", parts.join(" ") || "any-dropdown");
  }
  onFocusCallback(e: FocusEvent) {
    if (this.readonly) return;
    // console.log("event focus", e.composedPath());
    this.dropdownWrapper.classList.add("any-state-focus");
    this.syncFocusPart(true);

    this.aOnFocus.emit(e);
  }

  onFocusOutCallback(e: FocusEvent) {
    if (this.readonly) return;
    // console.log("event focus out", e);
    this.dropdownWrapper.classList.remove("any-state-focus");
    this.syncFocusPart(false);

    this.aOnBlur.emit(e);
  }

  render() {
    const { disabled, element, name, value } = this;

    renderHiddenInput(
      true,
      element,
      name,
      value ? parseValue(value) : "",
      disabled
    );

    const ptContext = {
      props: this,
      state: { disabled, opened: this.isOpened },
      instance: this,
    };
    const globalPT = config.get("pt", {});
    const rootPT = splitPT(
      getPT("dropdown", "root", this.pt, ptContext, globalPT)
    );
    const labelPT = splitPT(
      getPT("dropdown", "label", this.pt, ptContext, globalPT)
    );
    const triggerPT = splitPT(
      getPT("dropdown", "trigger", this.pt, ptContext, globalPT)
    );
    const panelPT = splitPT(
      getPT("dropdown", "panel", this.pt, ptContext, globalPT)
    );

    return (
      <Host class={this.isUnstyled ? "any-unstyled" : undefined}>
        <div
          {...rootPT.attrs}
          part={classNames("any-dropdown", "root", rootPT.part)}
          style={mergeStyles(this.anyStyle, rootPT.style)}
          class={classNames(
            "any-component any-dropdown any-corner-all",
            this.invalid && "any-invalid",
            disabled && "any-disabled",
            rootPT.class
          )}
          tabindex={this.anyTabIndex}
          onFocus={(e) => {
            this.onFocusCallback(e);
          }}
          onBlur={(e) => {
            this.onFocusOutCallback(e);
          }}
          onClick={(e) => this.handleElementClick(e)}
        >
          {this.hasSelectedItemSlot && this.selectedItem ? (
            <span
              {...labelPT.attrs}
              part={classNames("label", labelPT.part)}
              class={classNames(
                "any-dropdown-label any-inputtext any-corner-all any-placeholder",
                labelPT.class
              )}
              style={labelPT.style}
            >
              <div
                slot="selectedItem"
                innerHTML={this.getContent("selectedItem", this.selectedItem)}
              ></div>
            </span>
          ) : (
            <span
              {...labelPT.attrs}
              part={classNames("label", labelPT.part)}
              innerHTML={
                this.selectedOptionLabel
                  ? this.selectedOptionLabel
                  : this.placeholder
              }
              class={classNames(
                "any-dropdown-label any-inputtext any-corner-all any-placeholder",
                labelPT.class
              )}
              style={labelPT.style}
            ></span>
          )}
          <div class="any-hidden-accessible">
            <input
              type="text"
              ref={(el) => (this.textInput = el as HTMLInputElement)}
              tabindex={this.anyTabIndex}
              id={this.inputId}
              name={name}
              required={this.required}
              aria-invalid={this.invalid ? "true" : undefined}
              aria-describedby={this.helperText ? `-helper` : undefined}
              onFocus={(e) => {
                this.onFocusCallback(e);
              }}
              onBlur={(e) => {
                this.onFocusOutCallback(e);
              }}
            />
          </div>
          {this.showClear && (
            <i
              class="any-dropdown-clear-icon iconify"
              style={{ display: this.selectedItem ? "block" : "none" }}
              onClick={(e) => this.onClearClick(e)}
            ></i>
          )}
          <div
            {...triggerPT.attrs}
            part={classNames("trigger", triggerPT.part)}
            class={classNames(
              "any-dropdown-trigger any-state-default any-corner-right",
              triggerPT.class
            )}
            style={triggerPT.style}
            aria-expanded={this.isOpened}
          >
            <span class="any-dropdown-trigger-icon iconify"></span>
          </div>
          <any-overlay
            {...panelPT.attrs}
            part={classNames("panel", panelPT.part)}
            class={panelPT.class}
            style={mergeStyles(
              !this.virtualScroll
                ? { "max-height": this.panelScrollHeight }
                : undefined,
              panelPT.style
            )}
            target={this.element}
            visible={this.isOpened}
            hideAnimation={this.hideAnimation}
            showAnimation={this.showAnimation}
            onAOnShowStart={(e) => this.onOverlayShowStart(e)}
            onAOnHideStart={(e) => this.onOverlayHideStart(e)}
            onAOnHide={(e) => this.onOverlayHide(e)}
            onAOnShow={(e) => this.onOverlayShow(e)}
          >
            <any-listbox
              exportparts="any-ink: any-ink"
              name={name}
              disabled={this.disabled}
              readonly={this.readonly}
              options={this.options}
              optionLabel={this.optionLabel}
              optionValue={this.optionValue}
              value={value}
              filter={this.filter}
              scrollerHeight={
                this.virtualScroll ? this.panelScrollHeight : undefined
              }
              virtualScroll={this.virtualScroll}
              onValueChange={(ev: any) => this.onValueChangeCallback(ev)}
            >
              {this.hasItemSlot && (
                <div slot="item" innerHTML={this.getContent("item")}></div>
              )}
            </any-listbox>
          </any-overlay>
        </div>
        {this.helperText && (
          <small
            id={`-helper`}
            class={classNames("any-dropdown-helper", this.invalid && "any-invalid-helper")}
          >
            {this.helperText}
          </small>
        )}
      </Host>
    );
  }
}
let dropdownIds = 0;
