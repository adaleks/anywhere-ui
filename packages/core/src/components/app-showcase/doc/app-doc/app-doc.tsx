import { Component, h, Host, Prop, State } from "@stencil/core";
import { findComponentByName } from "../../../../app/data/components-meta";
import { PASS_THROUGH_SECTIONS } from "../../../../app/data/pass-through-sections";
import { PT_DEMOS } from "../../../../app/data/pt-demos";
import { MOBILE_SUPPORT } from "../../../../app/data/mobile-support";
import { getRoutePath } from "../../../../app/navigation.js";
import { pageChangesHtml } from "../../../../app/page-changes.js";

@Component({
  tag: "app-doc",
  styleUrl: "app-doc.scss",
  shadow: false,
  scoped: true,
})
export class AppDoc {
  @Prop() docs!: any[];
  @Prop() apiDocs!: string[];
  @Prop() docTitle: string;
  @Prop() header!: string;
  @Prop() description!: string;
  @Prop() githubPage!: string;

  @State() activeTab: number = 0;

  componentWillLoad() {
    const hash = decodeURIComponent(window.location.hash.replace(/^#/, ""));
    if (hash === "api" || hash.startsWith("api.")) {
      this.activeTab = 1;
    } else if (hash === "pt" || hash.startsWith("pt.")) {
      this.activeTab = 2;
    } else if (hash === "mobile" && this.hasMobileMode) {
      this.activeTab = 3;
    } else {
      this.activeTab = 0;
    }
  }

  /** The Mobile tab is shown for components whose mobile mode is supported. */
  private get hasMobileMode() {
    const tag = this.apiDocs?.[0];
    return (MOBILE_SUPPORT as any[]).some(
      (entry) => entry.tag === tag && entry.status === "supported"
    );
  }

  /** The page route without its tab or section, for example `/dropdown`. */
  private get route() {
    return getRoutePath();
  }

  activateTab(index: number) {
    this.activeTab = index;
  }

  goOnGithubPage() {
    window.open(this.githubPage, "_blank");
  }

  render() {
    const meta = findComponentByName(this.header);
    const tag = this.apiDocs?.[0];
    const ptSections = tag
      ? (PASS_THROUGH_SECTIONS as any)[tag]
      : undefined;
    const ptDemo = tag ? (PT_DEMOS as any)[tag] : undefined;
    // what changed in the latest and the next release (#407)
    const changes = pageChangesHtml(this.route);

    return (
      <Host>
        <div class="doc-component">
          <div class="doc-component-top">
            <ul class="doc-tabmenu">
              <li class={this.activeTab === 0 ? "doc-tabmenu-active" : ""}>
                <button type="button" onClick={() => this.activateTab(0)}>
                  FEATURES
                </button>
              </li>
              {this.apiDocs && (
                <li class={this.activeTab === 1 ? "doc-tabmenu-active" : ""}>
                  <button type="button" onClick={() => this.activateTab(1)}>
                    API
                  </button>
                </li>
              )}
              {ptSections && (
                <li class={this.activeTab === 2 ? "doc-tabmenu-active" : ""}>
                  <button type="button" onClick={() => this.activateTab(2)}>
                    PASS THROUGH
                  </button>
                </li>
              )}
              {this.hasMobileMode && (
                <li class={this.activeTab === 3 ? "doc-tabmenu-active" : ""}>
                  <button type="button" onClick={() => this.activateTab(3)}>
                    MOBILE
                  </button>
                </li>
              )}
            </ul>
            <div class="app-demoactions">
              <div class="any-d-flex any-ai-end any-jc-end any-mt-3">
                <any-button
                  title="How on Github Repository"
                  id="view_on_github"
                  icon="fa-brands:github"
                  style-class="any-button-rounded any-button-text any-button-lg any-button-plain"
                  onClick={() => this.goOnGithubPage()}
                ></any-button>
              </div>
            </div>
          </div>
          <div class="doc-tabpanels">
            <div class={`doc-tabpanel ${this.activeTab !== 0 ? "hidden" : ""}`}>
              <div class="doc-main">
                <div class="doc-intro">
                  <nav class="doc-breadcrumb">
                    <a href="components" data-link>
                      <i class="iconify" data-icon="fa-solid:grid"></i> Components
                    </a>
                    <span>/</span>
                    <span>{meta?.category ?? "Component"}</span>
                    <span>/</span>
                    <span class="doc-breadcrumb__current">{this.header}</span>
                  </nav>
                  <div class="doc-hero">
                    <span class="doc-hero__icon">
                      <i class="iconify" data-icon={meta?.icon ?? "fa-solid:cube"}></i>
                    </span>
                    <div class="doc-hero__body">
                      <h1>{this.header}</h1>
                      <p>{this.description}</p>
                      <div class="doc-chips">
                        <span class="doc-chip">
                          <i class="iconify" data-icon="fa-solid:layer-group"></i>
                          {meta?.category ?? "Component"}
                        </span>
                        <span class="doc-chip doc-chip--success">
                          <i class="iconify" data-icon="fa-solid:check"></i> Stable
                        </span>
                        <span class="doc-chip">
                          <i class="iconify" data-icon="fa-solid:cube"></i> Web Component
                        </span>
                      </div>
                    </div>
                  </div>
                  {changes && <div class="doc-changes" innerHTML={changes}></div>}
                </div>
                <app-docsection docs={this.docs}></app-docsection>
              </div>
              <app-docsection-nav docs={this.docs}></app-docsection-nav>
            </div>
            <div class={`${this.activeTab !== 1 ? "hidden" : ""}`}>
              <app-docapisection
                docs={this.apiDocs}
                header={this.header}
              ></app-docapisection>
            </div>
            {ptSections && (
              <div class={`${this.activeTab !== 2 ? "hidden" : ""}`}>
                <app-pttable
                  tag={tag}
                  sections={ptSections}
                  demo={ptDemo}
                ></app-pttable>
              </div>
            )}
            {this.hasMobileMode && this.activeTab === 3 && (
              <div class="doc-mobile">
                <app-device-preview path={this.route}></app-device-preview>
              </div>
            )}
          </div>
        </div>
      </Host>
    );
  }
}
