import { Component, Host, h, Element, State, Prop, Watch } from "@stencil/core";
import { watchForOptions } from "../../utils/watch-options";
import { config } from "../../global/config";
import {
  classNames,
  getPT,
  mergeStyles,
  splitPT,
} from "../../utils/pt";
import { applyShadowStyles } from "../../utils/styles";
import type { AnywhereStyle } from "../../utils/styles";
import type { AnyTabViewPassThroughOptions } from "./tab-view-pt";

@Component({
  tag: "any-tab-view",
  styleUrl: "tab-view.scss",
  shadow: true,
})
export class TabView {
  private didInit: boolean = false;
  private mutationO?: MutationObserver;

  @State() tabPanels: NodeListOf<HTMLAnyTabPanelElement>;
  @State() tabs: HTMLAnyTabPanelElement[];
  @State() _activeIndex: number = null;

  @Element() private element: HTMLElement;

  /**
   * Index of the active tab to change selected tab programmatically.
   */
  @Prop({ mutable: true }) activeIndex: number = 0;

  /**
   * Inline style of the component.
   */
  @Prop() anyStyle: any = null;

  /**
   * Style class of the component.
   */
  @Prop() styleClass: string = null;

  /**
   * Pass Through options for the tab view sections.
   */
  @Prop() pt?: AnyTabViewPassThroughOptions = null;

  /**
   * Removes the default styles. Falls back to the global `unstyled` config.
   */
  @Prop() unstyled?: boolean = undefined;

  /**
   * External styles adopted into this component's shadow root.
   */
  @Prop() externalStyles?: AnywhereStyle[] = null;

  private isUnstyled = false;

  @Watch("activeIndex")
  activeIndexChanged(newValue: number) {
    if (this.didInit && this.mutationO) {
      this._activeIndex = newValue;

      if (
        this.tabs &&
        this.tabs.length &&
        this._activeIndex != null &&
        this.tabs.length > this._activeIndex
      ) {
        this.findSelectedTab().selected = false;
        this.tabs[this._activeIndex].selected = true;
      }
    }
  }

  componentWillLoad() {
    this.isUnstyled =
      this.unstyled ?? config.getBoolean("unstyled", false);
    this.initTabs();
    this.activeIndexChanged(this.activeIndex);
  }

  componentDidLoad() {
    this.didInit = true;
    applyShadowStyles(this.element, {
      unstyled: this.isUnstyled,
      styles: this.externalStyles,
    });
  }

  @Watch("unstyled")
  unstyledChanged() {
    this.isUnstyled = this.unstyled ?? config.getBoolean("unstyled", false);
    applyShadowStyles(this.element, {
      unstyled: this.isUnstyled,
      styles: this.externalStyles,
    });
  }

  async connectedCallback() {
    this.mutationO = watchForOptions(this.element, "li", async () => {});
  }

  disconnectedCallback() {
    if (this.mutationO) {
      this.mutationO.disconnect();
      this.mutationO = undefined;
    }
  }

  initTabs(): void {
    this.tabPanels = this.element.querySelectorAll("any-tab-panel");
    this.tabs = Array.from(this.tabPanels);
    let selectedTab: HTMLAnyTabPanelElement = this.findSelectedTab();

    if (!selectedTab && this.tabs.length) {
      if (this.activeIndex != null && this.tabs.length > this.activeIndex)
        this.tabs[this.activeIndex].selected = true;
      else this.tabs[0].selected = true;
    }
  }

  findSelectedTab() {
    for (let i = 0; i < this.tabs.length; i++) {
      if (this.tabs[i].selected) {
        return this.tabs[i];
      }
    }
    return null;
  }

  open(event: Event, tab: HTMLAnyTabPanelElement, index: number) {
    if (tab.disabled) {
      if (event) {
        event.preventDefault();
      }
      return;
    }

    if (!tab.selected) {
      let selectedTab: HTMLAnyTabPanelElement = this.findSelectedTab();
      if (selectedTab) {
        selectedTab.selected = false;
      }

      tab.selected = true;
      this._activeIndex = index;
      this.activeIndex = index;
    }

    if (event) {
      event.preventDefault();
    }
  }

  render() {
    const ptContext = {
      props: this,
      state: { activeIndex: this._activeIndex },
      instance: this,
    };
    const globalPT = config.get("pt", {});
    const rootPT = splitPT(
      getPT("tab-view", "root", this.pt, ptContext, globalPT)
    );
    const navPT = splitPT(
      getPT("tab-view", "nav", this.pt, ptContext, globalPT)
    );
    const panelPT = splitPT(
      getPT("tab-view", "panel", this.pt, ptContext, globalPT)
    );

    return (
      <Host class={this.isUnstyled ? "any-unstyled" : undefined}>
        <div class="any-element">
          <div
            {...rootPT.attrs}
            part={classNames("root", rootPT.part)}
            class={classNames(
              "any-tabview any-component",
              this.styleClass,
              rootPT.class
            )}
            style={mergeStyles(this.anyStyle, rootPT.style)}
          >
            <div class="any-tabview-nav-container">
              <div class="any-tabview-nav-content">
                <ul
                  {...navPT.attrs}
                  part={classNames("nav", navPT.part)}
                  class={classNames("any-tabview-nav", navPT.class)}
                  style={navPT.style}
                  role="tablist"
                >
                  {this.tabs.map(
                    (tab: HTMLAnyTabPanelElement, index: number) => {
                      const tabCtx = {
                        props: this,
                        state: {
                          selected: tab.selected,
                          disabled: tab.disabled,
                          index,
                        },
                        instance: this,
                      };
                      const tabPT = splitPT(
                        getPT("tab-view", "tab", this.pt, tabCtx, globalPT)
                      );
                      const navLinkPT = splitPT(
                        getPT("tab-view", "navLink", this.pt, tabCtx, globalPT)
                      );
                      const titlePT = splitPT(
                        getPT("tab-view", "title", this.pt, tabCtx, globalPT)
                      );

                      return (
                        <li
                          {...tabPT.attrs}
                          role="presentation"
                          part={classNames("tab", tabPT.part)}
                          class={classNames(
                            tab.selected && "any-highlight",
                            tab.disabled && "any-disabled",
                            tabPT.class
                          )}
                          style={tabPT.style}
                        >
                          <a
                            {...navLinkPT.attrs}
                            role="tab"
                            part={classNames("navLink", navLinkPT.part)}
                            class={classNames(
                              "any-tabview-nav-link",
                              navLinkPT.class
                            )}
                            style={navLinkPT.style}
                            onClick={(e: Event) => this.open(e, tab, index)}
                            onKeyDown={(e: KeyboardEvent) => {
                              if (e.key === "Enter") this.open(e, tab, index);
                            }}
                            tabindex={tab.disabled ? null : 0}
                          >
                            <span
                              {...titlePT.attrs}
                              part={classNames("title", titlePT.part)}
                              class={classNames(
                                "any-tabview-title",
                                titlePT.class
                              )}
                              style={titlePT.style}
                            >
                              {tab.header}
                            </span>
                            <any-ripple-effect exportparts="any-ink: any-ink"></any-ripple-effect>
                          </a>
                        </li>
                      );
                    }
                  )}
                </ul>
              </div>
            </div>
            <div
              {...panelPT.attrs}
              part={classNames("panel", panelPT.part)}
              class={classNames("any-tabview-panels", panelPT.class)}
              style={panelPT.style}
            >
              <slot></slot>
            </div>
          </div>
        </div>
      </Host>
    );
  }
}
