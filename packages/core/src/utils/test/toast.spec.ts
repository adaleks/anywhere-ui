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

  it("pauses and resumes the auto-dismiss timer with the time that was left", () => {
    vi.useFakeTimers();
    const manager = new ToastManager();
    const id = manager.show({ summary: "Held", life: 1000 });
    vi.advanceTimersByTime(600);
    manager.pause(id);
    vi.advanceTimersByTime(5000);
    expect(manager.snapshot).toHaveLength(1);

    manager.resume(id);
    vi.advanceTimersByTime(399);
    expect(manager.snapshot).toHaveLength(1);
    vi.advanceTimersByTime(1);
    expect(manager.snapshot).toHaveLength(0);
  });

  it("ignores pause and resume for sticky or removed messages", () => {
    vi.useFakeTimers();
    const manager = new ToastManager();
    const sticky = manager.show({ summary: "Sticky", life: 0 });
    manager.pause(sticky);
    manager.resume(sticky);
    vi.advanceTimersByTime(10000);
    expect(manager.snapshot).toHaveLength(1);

    const gone = manager.show({ summary: "Gone", life: 500 });
    manager.pause(gone);
    manager.remove(gone);
    manager.resume(gone);
    vi.advanceTimersByTime(1000);
    expect(manager.snapshot.map((message) => message.summary)).toEqual(["Sticky"]);
  });

  it("keeps the renderer group of a message", () => {
    const manager = new ToastManager();
    manager.show({ summary: "Default", life: 0 });
    manager.show({ summary: "Side", group: "side", life: 0 });
    expect(manager.snapshot.map((message) => message.group)).toEqual([undefined, "side"]);
  });
});
