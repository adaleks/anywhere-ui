import { Component, Element, Host, Prop, State, Watch, h } from "@stencil/core";
import { appUrl } from "../../../../app/navigation.js";

type PreviewDevice = "phone" | "tablet";
type PreviewOrientation = "portrait" | "landscape";
type PreviewMode = "auto" | "mobile" | "desktop";

interface Insets {
  top: number;
  right: number;
  bottom: number;
  left: number;
}

/** Screen sizes (portrait, CSS pixels) of the neutral device frames. */
const SCREENS: Record<PreviewDevice, { width: number; height: number }> = {
  phone: { width: 390, height: 844 },
  tablet: { width: 820, height: 1180 },
};

/** Simulated safe-area insets (notch / status bar, home indicator). */
const INSETS: Record<PreviewDevice, Record<PreviewOrientation, Insets>> = {
  phone: {
    portrait: { top: 47, right: 0, bottom: 34, left: 0 },
    landscape: { top: 0, right: 47, bottom: 21, left: 47 },
  },
  tablet: {
    portrait: { top: 24, right: 0, bottom: 20, left: 0 },
    landscape: { top: 24, right: 0, bottom: 20, left: 0 },
  },
};

const NO_INSETS: Insets = { top: 0, right: 0, bottom: 0, left: 0 };
const BEZEL = 12;
const MAX_FRAME_HEIGHT = 900;
/**
 * The framed screen stands for a touch-only phone or tablet, where `auto`
 * resolves to mobile at any width. A desktop browser has no coarse pointer, so
 * the preview raises the iframe's mobile breakpoint above every screen size.
 */
const TOUCH_DEVICE_BREAKPOINT = 4096;
/** Below this width (a real phone) the demos are shown without a frame. */
const FRAMELESS_BELOW = 520;

const DEVICE_OPTIONS = [
  { label: "Phone", value: "phone" },
  { label: "Tablet", value: "tablet" },
];
const ORIENTATION_OPTIONS = [
  { label: "Portrait", value: "portrait" },
  { label: "Landscape", value: "landscape" },
];
const MODE_OPTIONS = [
  { label: "Auto", value: "auto" },
  { label: "Mobile", value: "mobile" },
  { label: "Desktop", value: "desktop" },
];

/**
 * Showcase device preview: renders a showcase route in embed mode
 * (`?embed=1`) inside an iframe in a neutral phone or tablet frame, so media
 * queries and `deviceMode="auto"` really resolve against the device size. The
 * frame simulates the safe-area insets through `--anySafeArea*`; the theme
 * follows the showcase live (localStorage).
 */
@Component({
  tag: "app-device-preview",
  styleUrl: "app-device-preview.scss",
  shadow: false,
  scoped: true,
})
export class AppDevicePreview {
  @Element() element: HTMLElement;

  /** Showcase route to preview, for example `/dropdown`. */
  @Prop() path: string = "/mobile";

  /** Id of the section to scroll to inside the preview. */
  @Prop() section?: string;

  /**
   * Only the phone, without the toolbar, and framed at every width (scaled
   * down instead): the live phone on the home page. The iframe loads lazily.
   */
  @Prop() compact: boolean = false;

  @State() device: PreviewDevice = "phone";
  @State() orientation: PreviewOrientation = "portrait";
  @State() mode: PreviewMode = "auto";
  @State() scale = 1;
  @State() framed = true;
  @State() src = "";

  private stage?: HTMLElement;
  private iframe?: HTMLIFrameElement;
  private observer?: ResizeObserver;

  componentWillLoad() {
    this.framed = this.compact || window.innerWidth >= FRAMELESS_BELOW;
    this.src = this.buildSrc();
  }

  componentDidLoad() {
    this.measure();
    if (typeof ResizeObserver !== "undefined" && this.stage) {
      this.observer = new ResizeObserver(() => this.measure());
      this.observer.observe(this.stage);
    }
  }

  disconnectedCallback() {
    this.observer?.disconnect();
  }

  @Watch("path")
  @Watch("section")
  targetChanged() {
    this.src = this.buildSrc();
  }

  private get isNested() {
    return document.documentElement.classList.contains("embed-mode");
  }

  private get screen() {
    const size = SCREENS[this.device];
    return this.orientation === "portrait"
      ? size
      : { width: size.height, height: size.width };
  }

  private get insets(): Insets {
    return this.framed ? INSETS[this.device][this.orientation] : NO_INSETS;
  }

  /** The embed URL; it also carries the current state for "Open in a new tab". */
  private buildSrc() {
    const params = new URLSearchParams({ embed: "1", "anywhere-ui:deviceMode": this.mode });
    if (this.framed) {
      params.set("anywhere-ui:mobileBreakpoint", String(TOUCH_DEVICE_BREAKPOINT));
    }
    const insets = this.insets;
    (Object.keys(insets) as (keyof Insets)[]).forEach((side) => {
      if (insets[side] > 0) params.set(`safe-${side}`, String(insets[side]));
    });
    if (this.section) params.set("section", this.section);
    return `${appUrl(this.path)}?${params.toString()}`;
  }

  private measure() {
    if (!this.stage) return;
    const available = this.stage.clientWidth;
    const framed = this.compact || window.innerWidth >= FRAMELESS_BELOW;
    if (framed !== this.framed) {
      this.framed = framed;
      this.applyToFrame();
    }
    const screen = this.screen;
    const outerWidth = screen.width + BEZEL * 2;
    const outerHeight = screen.height + BEZEL * 2;
    this.scale = Math.min(1, available / outerWidth, MAX_FRAME_HEIGHT / outerHeight);
  }

  /** Applies the mode and insets to the loaded page without reloading it. */
  private applyToFrame() {
    const win = this.iframe?.contentWindow as any;
    const doc = this.iframe?.contentDocument;
    if (!win || !doc?.documentElement) return;
    if (this.framed) win.AnywhereUI?.setMobileBreakpoint?.(TOUCH_DEVICE_BREAKPOINT);
    win.AnywhereUI?.setDeviceMode?.(this.mode);
    const insets = this.insets;
    (Object.keys(insets) as (keyof Insets)[]).forEach((side) => {
      const name = `--anySafeArea${side.charAt(0).toUpperCase()}${side.slice(1)}`;
      if (insets[side] > 0) doc.documentElement.style.setProperty(name, `${insets[side]}px`);
      else doc.documentElement.style.removeProperty(name);
    });
  }

  private change(key: "device" | "orientation" | "mode", value: string) {
    if (!value || (this as any)[key] === value) return;
    (this as any)[key] = value;
    this.measure();
    this.applyToFrame();
  }

  private openInNewTab = () => {
    window.open(this.buildSrc(), "_blank", "noopener");
  };

  private renderToolbar() {
    return (
      <div class="device-preview__toolbar">
        {this.framed && (
          <div class="device-preview__group" role="group" aria-label="Device">
            <any-select-button
              class="device-preview__device"
              options={DEVICE_OPTIONS}
              value={this.device}
              allowEmpty={false}
              onValueChange={(event: CustomEvent) => this.change("device", event.detail.value)}
            ></any-select-button>
          </div>
        )}
        {this.framed && (
          <div class="device-preview__group" role="group" aria-label="Orientation">
            <any-select-button
              class="device-preview__orientation"
              options={ORIENTATION_OPTIONS}
              value={this.orientation}
              allowEmpty={false}
              onValueChange={(event: CustomEvent) =>
                this.change("orientation", event.detail.value)
              }
            ></any-select-button>
          </div>
        )}
        <div class="device-preview__group" role="group" aria-label="Device mode">
          <any-select-button
            class="device-preview__mode"
            options={MODE_OPTIONS}
            value={this.mode}
            allowEmpty={false}
            onValueChange={(event: CustomEvent) => this.change("mode", event.detail.value)}
          ></any-select-button>
        </div>
        <any-button
          class="device-preview__open"
          label="Open in a new tab"
          icon="fa-solid:external-link-alt"
          style-class="any-button-text"
          onClick={this.openInNewTab}
        ></any-button>
      </div>
    );
  }

  render() {
    if (this.isNested) {
      return (
        <Host>
          <p class="device-preview__nested">
            The device preview is not shown inside a preview.
          </p>
        </Host>
      );
    }

    const screen = this.screen;
    const insets = this.insets;
    const outerWidth = screen.width + BEZEL * 2;
    const outerHeight = screen.height + BEZEL * 2;
    const iframe = (
      <iframe
        class="device-preview__iframe"
        title={`Device preview of ${this.path}`}
        src={this.src}
        ref={(el) => (this.iframe = el)}
        loading={this.compact ? "lazy" : undefined}
        onLoad={() => this.applyToFrame()}
      ></iframe>
    );

    return (
      <Host
        data-device={this.framed ? this.device : "none"}
        data-orientation={this.orientation}
        data-mode={this.mode}
      >
        {!this.compact && this.renderToolbar()}
        <div class="device-preview__stage" ref={(el) => (this.stage = el)}>
          {this.framed ? (
            <div
              class="device-preview__holder"
              style={{
                width: `${outerWidth * this.scale}px`,
                height: `${outerHeight * this.scale}px`,
              }}
            >
              <div
                class={`device-preview__frame device-preview__frame--${this.device}`}
                style={{
                  width: `${outerWidth}px`,
                  height: `${outerHeight}px`,
                  transform: `scale(${this.scale})`,
                }}
              >
                <div
                  class="device-preview__screen"
                  style={{ width: `${screen.width}px`, height: `${screen.height}px` }}
                >
                  {iframe}
                  {insets.top > 0 && (
                    <div
                      class="device-preview__status"
                      style={{ height: `${insets.top}px` }}
                      aria-hidden="true"
                    >
                      <span>9:41</span>
                      {this.device === "phone" && <span class="device-preview__island"></span>}
                      <span class="device-preview__signal"></span>
                    </div>
                  )}
                  {insets.bottom > 0 && (
                    <div class="device-preview__home" aria-hidden="true"></div>
                  )}
                </div>
              </div>
            </div>
          ) : (
            <div class="device-preview__frameless">{iframe}</div>
          )}
        </div>
      </Host>
    );
  }
}
