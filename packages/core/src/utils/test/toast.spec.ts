import { afterEach, describe, expect, it, vi } from "vitest";
import { ToastManager } from "../toast";

describe("ToastManager", () => {
  afterEach(() => {
    vi.useRealTimers();
  });

  it("publishes messages and removes them", () => {
    const manager = new ToastManager();
    const snapshots: any[] = [];
    manager.subscribe((messages) => snapshots.push(messages));

    const id = manager.show({
      summary: "Saved",
      detail: "Everything is up to date",
      severity: "success",
      life: 0,
    });

    expect(manager.snapshot).toHaveLength(1);
    expect(manager.snapshot[0]).toMatchObject({
      id,
      severity: "success",
      summary: "Saved",
    });
    expect(snapshots).toHaveLength(2);

    manager.remove(id);
    expect(manager.snapshot).toHaveLength(0);
  });

  it("auto-dismisses after the configured life", () => {
    vi.useFakeTimers();
    const manager = new ToastManager();
    manager.show({ summary: "Temporary", life: 500 });

    expect(manager.snapshot).toHaveLength(1);
    vi.advanceTimersByTime(500);
    expect(manager.snapshot).toHaveLength(0);
  });

  it("clears all messages and timers", () => {
    vi.useFakeTimers();
    const manager = new ToastManager();
    manager.show({ summary: "One", life: 1000 });
    manager.show({ summary: "Two", life: 2000 });
    expect(manager.snapshot).toHaveLength(2);

    manager.clear();
    expect(manager.snapshot).toHaveLength(0);
    vi.advanceTimersByTime(3000);
    expect(manager.snapshot).toHaveLength(0);
  });
});
