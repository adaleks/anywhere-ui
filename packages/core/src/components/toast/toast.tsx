import {
  Component,
  Element,
  Host,
  Method,
  Prop,
  State,
  Watch,
  h,
} from "@stencil/core";
import { config } from "../../global/config";
import {
  classNames,
  getPT,
  mergeStyles,
  splitPT,
} from "../../utils/pt";
import { applyShadowStyles } from "../../utils/styles";
import type { AnywhereStyle } from "../../utils/styles";
import { toast } from "../../utils/toast";
import type { ToastMessage } from "../../utils/toast";
import type { AnyToastPassThroughOptions } from "./toast-pt";

/**
 * Toast renders messages shown through the shared `toast` store.
 *
 * @part root - The host element.
 * @part container - The message list.
 * @part message - A message.
 * @part icon - The severity marker.
 * @part content - The text wrapper.
 * @part summary - The summary line.
 * @part detail - The detail line.
 * @part closeButton - The close button.
 */
@Component({
  tag: "any-toast",
  styleUrl: "toast.scss",
  shadow: true,
})
export class AnyToast {
  private unsubscribe?: () => void;
  private isUnstyled = false;

  @Element() element: HTMLElement;

  /**
   * Screen position of the message stack.
   */
  @Prop() position:
    | "top-right"
    | "top-left"
    | "top-center"
    | "bottom-right"
    | "bottom-left"
    | "bottom-center" = "top-right";

  /**
   * Maximum width of each message.
   */
  @Prop() maxWidth: string = "24rem";

  /**
   * Base z-index of the toast host.
   */
  @Prop() baseZIndex: number = 2000;

  /**
   * Accessible label for the notification region.
   */
  @Prop() ariaLabel: string = "Notifications";

  /**
   * Inline style of the host.
   */
  @Prop() anyStyle: any = null;

  /**
   * Pass Through options for the toast sections.
   */
  @Prop() pt?: AnyToastPassThroughOptions = null;

  /**
   * Removes the default styles. Falls back to the global `unstyled` config.
   */
  @Prop() unstyled?: boolean = undefined;

  /**
   * External styles adopted into this component's shadow root.
   */
  @Prop() externalStyles?: AnywhereStyle[] = null;

  @State() messages: ToastMessage[] = [];

  componentWillLoad() {
    this.isUnstyled = this.unstyled ?? config.getBoolean("unstyled", false);
  }

  componentDidLoad() {
    applyShadowStyles(this.element, {
      unstyled: this.isUnstyled,
      styles: this.externalStyles,
    });
    this.unsubscribe = toast.subscribe((messages) => {
      this.messages = messages;
    });
  }

  disconnectedCallback() {
    this.unsubscribe?.();
    this.unsubscribe = undefined;
  }

  @Watch("unstyled")
  unstyledChanged() {
    this.isUnstyled = this.unstyled ?? config.getBoolean("unstyled", false);
    applyShadowStyles(this.element, {
      unstyled: this.isUnstyled,
      styles: this.externalStyles,
    });
  }

  /** Shows a toast and returns its id. */
  @Method()
  async show(message: ToastMessage): Promise<string> {
    return toast.show(message);
  }

  /** Removes all toasts. */
  @Method()
  async clear(): Promise<void> {
    toast.clear();
  }

  private close(event: MouseEvent, id: string) {
    event.preventDefault();
    toast.remove(id);
  }

  render() {
    const ptContext = {
      props: this,
      state: { count: this.messages.length },
      instance: this,
    };
    const globalPT = config.get("pt", {});
    const sections = {
      root: splitPT(getPT("toast", "root", this.pt, ptContext, globalPT)),
      container: splitPT(
        getPT("toast", "container", this.pt, ptContext, globalPT)
      ),
      message: splitPT(
        getPT("toast", "message", this.pt, ptContext, globalPT)
      ),
      icon: splitPT(getPT("toast", "icon", this.pt, ptContext, globalPT)),
      content: splitPT(
        getPT("toast", "content", this.pt, ptContext, globalPT)
      ),
      summary: splitPT(
        getPT("toast", "summary", this.pt, ptContext, globalPT)
      ),
      detail: splitPT(
        getPT("toast", "detail", this.pt, ptContext, globalPT)
      ),
      closeButton: splitPT(
        getPT("toast", "closeButton", this.pt, ptContext, globalPT)
      ),
    };

    return (
      <Host
        {...sections.root.attrs}
        part={classNames("root", sections.root.part)}
        class={classNames(
          "any-toast-host",
          `any-toast-${this.position}`,
          this.isUnstyled && "any-unstyled",
          sections.root.class
        )}
        style={mergeStyles(
          { zIndex: String(this.baseZIndex) },
          this.anyStyle,
          sections.root.style
        )}
      >
        <div
          {...sections.container.attrs}
          part={classNames("container", sections.container.part)}
          class={classNames(
            "any-toast-container",
            `any-toast-container-${this.position}`,
            sections.container.class
          )}
          style={sections.container.style}
          role="region"
          aria-label={this.ariaLabel}
          aria-live="polite"
        >
          {this.messages.map((message) => {
            const severity = message.severity ?? "info";
            return (
              <div
                {...sections.message.attrs}
                part={classNames("message", sections.message.part)}
                class={classNames(
                  "any-toast-message",
                  `any-toast-${severity}`,
                  sections.message.class
                )}
                style={mergeStyles({ maxWidth: this.maxWidth }, sections.message.style)}
                data-severity={severity}
                role={severity === "error" ? "alert" : "status"}
              >
                <span
                  {...sections.icon.attrs}
                  part={classNames("icon", sections.icon.part)}
                  class={classNames(
                    "any-toast-icon",
                    `any-toast-icon-${severity}`,
                    sections.icon.class
                  )}
                  style={sections.icon.style}
                  aria-hidden="true"
                />
                <div
                  {...sections.content.attrs}
                  part={classNames("content", sections.content.part)}
                  class={classNames("any-toast-content", sections.content.class)}
                  style={sections.content.style}
                >
                  {message.summary && (
                    <div
                      {...sections.summary.attrs}
                      part={classNames("summary", sections.summary.part)}
                      class={classNames(
                        "any-toast-summary",
                        sections.summary.class
                      )}
                      style={sections.summary.style}
                    >
                      {message.summary}
                    </div>
                  )}
                  {message.detail && (
                    <div
                      {...sections.detail.attrs}
                      part={classNames("detail", sections.detail.part)}
                      class={classNames(
                        "any-toast-detail",
                        sections.detail.class
                      )}
                      style={sections.detail.style}
                    >
                      {message.detail}
                    </div>
                  )}
                </div>
                {message.closable !== false && (
                  <button
                    {...sections.closeButton.attrs}
                    part={classNames(
                      "closeButton",
                      sections.closeButton.part
                    )}
                    class={classNames(
                      "any-toast-close",
                      sections.closeButton.class
                    )}
                    style={sections.closeButton.style}
                    type="button"
                    aria-label="Close notification"
                    onClick={(event) => this.close(event, message.id ?? "")}
                  >
                    <span aria-hidden="true">×</span>
                  </button>
                )}
              </div>
            );
          })}
        </div>
      </Host>
    );
  }
}
