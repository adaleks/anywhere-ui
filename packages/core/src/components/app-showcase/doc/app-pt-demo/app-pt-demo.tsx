import {
  Component,
  Element,
  Host,
  Prop,
  Watch,
  h,
} from "@stencil/core";

interface PtSection {
  name: string;
  description: string;
}

/**
 * Generic live Pass Through demo: component preview + section list with
 * part highlighting.
 */
@Component({
  tag: "app-pt-demo",
  styleUrl: "app-pt-demo.scss",
  shadow: false,
  scoped: true,
})
export class AppPtDemo {
  @Element() element: HTMLElement;

  @Prop() tag!: string;
  @Prop() sections: PtSection[] = [];
  @Prop() demo: {
    html?: string;
    selector?: string;
    props?: Record<string, any>;
    setup?: (target: HTMLElement) => void;
  } = null;

  activeSection: string = "";
  private previewHost!: HTMLElement;
  private target: HTMLElement | null = null;
  private highlighted: HTMLElement | null = null;
  private previousOutline = "";
  private previousOutlineOffset = "";
  private renderedTag: string = "";

  componentDidLoad() {
    this.renderPreview();
  }

  componentDidUpdate() {
    if (this.tag !== this.renderedTag) {
      this.renderPreview();
    }
  }

  @Watch("tag")
  tagChanged() {
    this.renderPreview();
  }

  @Watch("demo")
  demoChanged() {
    this.renderPreview();
  }

  private renderPreview() {
    if (!this.previewHost || !this.tag) {
      return;
    }
    this.clearHighlight();
    this.renderedTag = this.tag;

    this.previewHost.innerHTML =
      this.demo?.html || `<${this.tag}></${this.tag}>`;
    const selector = this.demo?.selector || this.tag;
    this.target = this.previewHost.querySelector(selector) as HTMLElement;

    if (this.target) {
      // Some components set height: 100%; keep the preview compact.
      this.target.style.height = "auto";
    }

    if (this.target && this.demo?.props) {
      Object.assign(this.target, this.demo.props);
    }
    this.demo?.setup?.(this.target);
  }

  private setActive(section: string) {
    this.clearHighlight();
    this.activeSection = section;
    this.syncActiveClasses(section);
    this.highlightSection(section);
  }

  private syncActiveClasses(section: string) {
    this.element
      .querySelectorAll(".pt-demo__section")
      .forEach((el) =>
        el.classList.toggle(
          "pt-demo__section--active",
          el.getAttribute("data-section") === section
        )
      );
  }

  private highlightSection(section: string) {
    const target = this.previewHost?.querySelector(
      this.demo?.selector || this.tag
    ) as HTMLElement;
    if (!target) {
      return;
    }

    const part =
      (target.matches(`[part~="${section}"]`) && target) ||
      (target.shadowRoot?.querySelector(
        `[part~="${section}"]`
      ) as HTMLElement) ||
      (target.querySelector(`[part~="${section}"]`) as HTMLElement);

    if (!part || part === this.highlighted) {
      return;
    }

    this.highlighted = part;
    this.previousOutline = part.style.outline;
    this.previousOutlineOffset = part.style.outlineOffset;
    part.setAttribute("data-pt-highlight", section);
    part.style.outline = "2px dashed var(--primaryColor)";
    part.style.outlineOffset = "3px";
  }

  private clearHighlight() {
    if (this.highlighted) {
      this.highlighted.style.outline = this.previousOutline;
      this.highlighted.style.outlineOffset = this.previousOutlineOffset;
      this.highlighted.removeAttribute("data-pt-highlight");
      this.highlighted = null;
    }
    this.activeSection = "";
    this.syncActiveClasses("");
  }

  private get code() {
    const component = (this.tag || "").replace(/^any-/, "");
    const section = this.sections?.[0]?.name || "root";
    return {
      javascript: `
const element = document.querySelector("${this.tag}");

element.pt = {
  ${section}: {
    style: { outline: "2px solid var(--primaryColor)" },
  },
};
`,
    };
  }

  render() {
    return (
      <Host>
        <div class="pt-demo">
          <div class="pt-demo__preview full-card" ref={(el) => (this.previewHost = el)}></div>
          <aside class="pt-demo__sections surface-card border-1 border-round p-3">
            <div class="pt-demo__title">PT sections</div>
            {(this.sections || []).map((section) => (
              <button
                type="button"
                data-section={section.name}
                class={{
                  "pt-demo__section": true,
                  "pt-demo__section--active":
                    this.activeSection === section.name,
                }}
                onMouseEnter={() => this.setActive(section.name)}
                onMouseLeave={() => this.clearHighlight()}
                onFocus={() => this.setActive(section.name)}
                onBlur={() => this.clearHighlight()}
              >
                <span class="pt-demo__section-name">{section.name}</span>
                <span class="pt-demo__section-hint">
                  {section.description}
                </span>
              </button>
            ))}
          </aside>
        </div>
        <app-code code={this.code} selector="pt-demo"></app-code>
      </Host>
    );
  }
}
