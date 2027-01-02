/**
 * Keeps the clicks of a disabled button away from the page (#458). A native `<button disabled>`
 * dispatches no `click`, but inside a shadow root the browser retargets the click to the host, where
 * the listeners of the page and the frameworks (`onClick`, `(click)`, `@click`) hear it.
 *
 * The listener captures, so it runs before the listeners on the host and its ancestors' bubbling
 * ones whatever their order, and it also stops `host.click()` and a click on slotted content.
 *
 * Call `connect()` in `connectedCallback` and `disconnect()` in `disconnectedCallback`.
 */
export class DisabledClickGuard {
  constructor(
    private readonly host: () => HTMLElement,
    private readonly isDisabled: () => boolean
  ) {}

  connect() {
    this.host().addEventListener("click", this.block, true);
  }

  disconnect() {
    this.host().removeEventListener("click", this.block, true);
  }

  private block = (event: Event) => {
    if (!this.isDisabled()) return;
    // a link around the button must not open either
    event.preventDefault();
    event.stopImmediatePropagation();
  };
}
