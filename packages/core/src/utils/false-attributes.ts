import { Build } from "@stencil/core";

/** `showToggleAll` → `show-toggle-all`: the attribute Stencil gives a prop. */
const attributeName = (prop: string) => prop.replace(/[A-Z]/g, (letter) => `-${letter.toLowerCase()}`);

/**
 * Lets the attribute value `"false"` turn off a boolean prop that defaults to `true` on a
 * form-associated component (#446).
 *
 * Stencil reads the boolean attributes of a form-associated element as HTML does for a native
 * field: any string, `"false"` too, is `true` (`disabled="false"` disables an `<input>`). A prop
 * that is already on by default could therefore not be turned off from HTML: `use-grouping="false"`
 * kept the grouping. For the props listed here the attribute `"false"` sets the prop to `false`,
 * when the component connects (in the browser and in the server render) and whenever the attribute
 * changes later, which a `MutationObserver` reports: a change from no attribute to `"false"` does
 * not change Stencil's parsed value, so no watcher would run. A property set from JavaScript or by a
 * framework binding changes no attribute and keeps its value.
 *
 * The props must be `mutable`, since the component sets them itself. `npm run audit:api` checks that
 * every form-associated component lists its default-true boolean props.
 */
export class FalseAttributes {
  private observer?: MutationObserver;

  constructor(
    private readonly host: () => HTMLElement | undefined,
    private readonly instance: Record<string, any>,
    private readonly props: readonly string[],
  ) {}

  /** Applies the current attributes and watches later changes (browser). Call from `connectedCallback`. */
  connect() {
    const host = this.host();
    if (!host || typeof host.getAttribute !== "function") return;
    for (const prop of this.props) this.apply(host, prop);
    if (!Build.isBrowser || typeof MutationObserver === "undefined" || this.observer) return;
    const names = new Map(this.props.map((prop) => [attributeName(prop), prop]));
    this.observer = new MutationObserver((records) => {
      for (const record of records) {
        const prop = names.get(record.attributeName ?? "");
        if (prop) this.apply(host, prop);
      }
    });
    this.observer.observe(host, { attributes: true, attributeFilter: [...names.keys()] });
  }

  /** Stops watching. Call from `disconnectedCallback`. */
  disconnect() {
    this.observer?.disconnect();
    this.observer = undefined;
  }

  private apply(host: HTMLElement, prop: string) {
    if (host.getAttribute(attributeName(prop)) === "false" && this.instance[prop] !== false) this.instance[prop] = false;
  }
}
