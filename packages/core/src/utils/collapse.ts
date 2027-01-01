/**
 * Follows the height animation of collapsible content (Panel, Fieldset): the
 * wrapper animates `grid-template-rows` between `0fr` and `1fr` and clips its
 * content while it moves. Once expanded content has finished growing the
 * owner marks it settled, so overflowing children (popups, focus rings) show.
 *
 * Without a transition (reduced motion, an `unstyled` override) no
 * `transitionend` comes, so after an expand it checks the duration in the next
 * frame and settles at once.
 */
export class CollapseController {
  private frame: number | null = null;

  constructor(
    private readonly wrapper: () => HTMLElement | undefined,
    private readonly collapsed: () => boolean,
    private readonly setSettled: (settled: boolean) => void,
  ) {}

  /** Call when the collapsed state changed. */
  changed() {
    this.cancel();
    this.setSettled(false);
    if (this.collapsed() || typeof window === "undefined" || typeof window.requestAnimationFrame !== "function") {
      return;
    }
    this.frame = window.requestAnimationFrame(() => {
      this.frame = null;
      const wrapper = this.wrapper();
      // a list, one value per transitioned property: any running transition ends in `transitionend`
      const duration = wrapper
        ? Math.max(0, ...getComputedStyle(wrapper).transitionDuration.split(",").map((value) => parseFloat(value) || 0))
        : 0;
      if (!duration && !this.collapsed()) this.setSettled(true);
    });
  }

  readonly onTransitionEnd = (event: TransitionEvent) => {
    if (event.target === this.wrapper() && event.propertyName === "grid-template-rows") {
      this.setSettled(!this.collapsed());
    }
  };

  /** Drops a pending check (the owner disconnected). */
  cancel() {
    if (this.frame !== null && typeof window !== "undefined") window.cancelAnimationFrame(this.frame);
    this.frame = null;
  }
}
