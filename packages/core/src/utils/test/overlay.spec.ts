import { afterEach, describe, expect, it, vi } from "vitest";
import {
  OverlayController,
  computeOverlayPosition,
  getFocusableElements,
  overlayStack,
} from "../overlay";

const rect = (
  left: number,
  top: number,
  width: number,
  height: number
) => ({
  left,
  top,
  width,
  height,
  right: left + width,
  bottom: top + height,
});

const panelRect = (width = 200, height = 100) => rect(0, 0, width, height);

describe("computeOverlayPosition", () => {
  it("places a panel below the anchor with an offset", () => {
    const result = computeOverlayPosition(
      rect(100, 100, 100, 20),
      panelRect(),
      { width: 800, height: 600 },
      { placement: "bottom-start", offset: 8 }
    );

    expect(result).toEqual({ top: 128, left: 100, placement: "bottom-start" });
  });

  it("flips to the top when there is no room below", () => {
    const result = computeOverlayPosition(
      rect(100, 220, 100, 20),
      panelRect(),
      { width: 800, height: 300 },
      { placement: "bottom", offset: 8 }
    );

    expect(result.top).toBe(112);
    expect(result.placement).toBe("top");
  });

  it("shifts a panel back into the viewport", () => {
    const result = computeOverlayPosition(
      rect(750, 100, 40, 20),
      panelRect(),
      { width: 800, height: 600 },
      { placement: "bottom-start", offset: 8 }
    );

    expect(result.left).toBe(592);
  });

  it("flips to the left when there is no room on the right", () => {
    const result = computeOverlayPosition(
      rect(450, 100, 40, 20),
      panelRect(),
      { width: 500, height: 600 },
      { placement: "right-start", offset: 8 }
    );

    expect(result.left).toBe(242);
    expect(result.placement).toBe("left-start");
  });

  it("aligns the end edge and clamps oversized panels", () => {
    const aligned = computeOverlayPosition(
      rect(100, 100, 100, 20),
      panelRect(80, 40),
      { width: 800, height: 600 },
      { placement: "bottom-end" }
    );
    expect(aligned.left).toBe(120);

    const clamped = computeOverlayPosition(
      rect(100, 500, 100, 20),
      panelRect(200, 500),
      { width: 800, height: 300 },
      { placement: "top-start" }
    );
    expect(clamped.top).toBe(8);
  });
});

describe("OverlayController", () => {
  let controller: OverlayController | null = null;

  afterEach(() => {
    controller?.destroy();
    controller = null;
    document.body.innerHTML = "";
    document.body.style.overflow = "";
    document.body.style.paddingRight = "";
    vi.restoreAllMocks();
  });

  const setup = (options: Partial<ConstructorParameters<typeof OverlayController>[0]> = {}) => {
    const host = document.createElement("div");
    host.innerHTML = `
      <button id="trigger">Open</button>
      <div id="panel">
        <button id="first">First</button>
        <button id="last">Last</button>
      </div>
    `;
    document.body.appendChild(host);
    const trigger = host.querySelector<HTMLElement>("#trigger")!;
    const panel = host.querySelector<HTMLElement>("#panel")!;
    const first = host.querySelector<HTMLElement>("#first")!;
    const last = host.querySelector<HTMLElement>("#last")!;

    vi.spyOn(panel, "getBoundingClientRect").mockReturnValue({
      ...panelRect(160, 80),
      x: 0,
      y: 0,
      toJSON: () => ({}),
    } as DOMRect);
    vi.spyOn(trigger, "getBoundingClientRect").mockReturnValue({
      ...rect(40, 40, 120, 24),
      x: 40,
      y: 40,
      toJSON: () => ({}),
    } as DOMRect);
    for (const element of [first, last]) {
      vi.spyOn(element, "getClientRects").mockReturnValue([
        { width: 20, height: 20 } as DOMRect,
      ]);
    }

    controller = new OverlayController({
      panel,
      anchor: trigger,
      appendTo: document.body,
      autoFocus: true,
      focusTrap: true,
      dismissOnEscape: true,
      dismissOnOutsideClick: true,
      ...options,
    });
    return { host, trigger, panel, first, last };
  };

  it("portals, focuses and closes on Escape with focus restore", () => {
    const { host, trigger, panel, first } = setup();
    trigger.focus();
    controller!.open();

    expect(panel.parentElement).toBe(document.body);
    expect(panel.getAttribute("data-any-overlay-state")).toBe("open");
    expect(document.activeElement).toBe(first);

    document.dispatchEvent(
      new window.KeyboardEvent("keydown", { key: "Escape", bubbles: true })
    );

    expect(controller!.isOpen).toBe(false);
    expect(panel.hidden).toBe(true);
    expect(document.activeElement).toBe(trigger);
    expect(panel.parentElement).toBe(host);
  });

  it("keeps the focus an owner moved right after opening (the retry does not steal it)", () => {
    const frames: FrameRequestCallback[] = [];
    vi.spyOn(window, "requestAnimationFrame").mockImplementation((callback) => {
      frames.push(callback);
      return frames.length;
    });
    const { trigger, first, last } = setup();
    trigger.focus();
    controller!.open();
    expect(document.activeElement).toBe(first);

    // the owner focuses its own element before the next frame (DatePicker's day)
    last.focus();
    frames.splice(0).forEach((callback) => callback(0));

    expect(document.activeElement).toBe(last);
  });

  it("retries the initial focus on the next frame when the panel was not focusable yet", () => {
    const frames: FrameRequestCallback[] = [];
    vi.spyOn(window, "requestAnimationFrame").mockImplementation((callback) => {
      frames.push(callback);
      return frames.length;
    });
    const { trigger, first } = setup();
    trigger.focus();
    // the first attempt does not land (the panel is still hidden by its CSS)
    const focusSpy = vi.spyOn(first, "focus").mockImplementationOnce(() => {});
    controller!.open();
    expect(document.activeElement).toBe(trigger);

    frames.splice(0).forEach((callback) => callback(0));

    expect(focusSpy).toHaveBeenCalledTimes(2);
    expect(document.activeElement).toBe(first);
  });

  it("closes on an outside pointer event but ignores the panel and anchor", () => {
    const { trigger, panel } = setup();
    controller!.open();
    const pointerDown = (target: EventTarget) => {
      const event = document.createEvent("Event");
      event.initEvent("pointerdown", true, true);
      target.dispatchEvent(event);
    };

    pointerDown(trigger);
    expect(controller!.isOpen).toBe(true);

    pointerDown(panel);
    expect(controller!.isOpen).toBe(true);

    pointerDown(document.body);
    expect(controller!.isOpen).toBe(false);
  });

  it("asks the owner to close when onRequestClose is set", () => {
    const reasons: string[] = [];
    setup({ onRequestClose: (reason) => reasons.push(reason) });
    controller!.open();

    document.dispatchEvent(
      new window.KeyboardEvent("keydown", { key: "Escape", bubbles: true })
    );
    const event = document.createEvent("Event");
    event.initEvent("pointerdown", true, true);
    document.body.dispatchEvent(event);

    expect(reasons).toEqual(["escape", "outside"]);
    expect(controller!.isOpen).toBe(true);
  });

  it("gives a portaled panel the owner's device mode and removes it on close", () => {
    const { panel } = setup({ deviceMode: () => "mobile" });
    controller!.open();
    expect(panel.getAttribute("data-any-device-mode")).toBe("mobile");

    controller!.close();
    expect(panel.hasAttribute("data-any-device-mode")).toBe(false);
  });

  it("finds focusable elements inside shadow roots and slots", () => {
    const host = document.createElement("div");
    document.body.appendChild(host);
    const inner = document.createElement("div");
    const shadow = inner.attachShadow({ mode: "open" });
    shadow.innerHTML = `<button id="shadow-button">Inner</button><slot></slot>`;
    const slotted = document.createElement("button");
    slotted.id = "slotted";
    inner.appendChild(slotted);
    host.appendChild(inner);
    for (const element of [shadow.querySelector("button")!, slotted]) {
      vi.spyOn(element, "getClientRects").mockReturnValue([{ width: 20, height: 20 } as DOMRect] as any);
    }

    expect(getFocusableElements(host).map((element) => element.id)).toEqual([
      "shadow-button",
      "slotted",
    ]);
  });

  it("locks and restores body scroll", () => {
    setup({ scrollLock: true, autoFocus: false, focusTrap: false });
    controller!.open();
    expect(document.body.style.overflow).toBe("hidden");

    controller!.close();
    expect(document.body.style.overflow).toBe("");
  });

  it("cycles focus with Tab and Shift+Tab", () => {
    const { first, last } = setup();
    controller!.open();
    expect(document.activeElement).toBe(first);

    last.focus();
    document.dispatchEvent(
      new window.KeyboardEvent("keydown", { key: "Tab", bubbles: true })
    );
    expect(document.activeElement).toBe(first);

    first.focus();
    document.dispatchEvent(
      new window.KeyboardEvent("keydown", {
        key: "Tab",
        shiftKey: true,
        bubbles: true,
      })
    );
    expect(document.activeElement).toBe(last);
  });

  it("assigns a higher z-index to the top layer and closes only the top", () => {
    const first = setup({ autoFocus: false, focusTrap: false });
    controller!.open();
    const firstPanel = first.panel;
    const firstZ = Number(firstPanel.style.zIndex);

    const secondHost = document.createElement("div");
    secondHost.innerHTML = `<button id="trigger2">Open</button><div id="panel2">Second</div>`;
    document.body.appendChild(secondHost);
    const secondPanel = secondHost.querySelector<HTMLElement>("#panel2")!;
    vi.spyOn(secondPanel, "getBoundingClientRect").mockReturnValue({
      ...panelRect(120, 60),
      x: 0,
      y: 0,
      toJSON: () => ({}),
    } as DOMRect);

    const second = new OverlayController({
      panel: secondPanel,
      anchor: secondHost.querySelector<HTMLElement>("#trigger2"),
      autoFocus: false,
      focusTrap: false,
    });
    second.open();

    expect(Number(secondPanel.style.zIndex)).toBeGreaterThan(firstZ);
    expect(overlayStack.size).toBe(2);

    document.dispatchEvent(
      new window.KeyboardEvent("keydown", { key: "Escape", bubbles: true })
    );
    expect(second.isOpen).toBe(false);
    expect(controller!.isOpen).toBe(true);

    second.destroy();
  });
});
