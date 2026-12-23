/**
 * Framework-agnostic toast/message store.
 *
 * Include one `<any-toast>` in the app and call `toast.show(...)` from any
 * framework (or plain JavaScript).
 */
import { shared } from "./shared";

export type ToastSeverity = "success" | "info" | "warning" | "error" | "secondary";

export interface ToastMessage {
  /** Unique id; generated when omitted. */
  id?: string;
  severity?: ToastSeverity;
  summary?: string;
  detail?: string;
  /** Auto-dismiss delay in milliseconds. `0` keeps the toast until closed. */
  life?: number;
  /** Shows the close button and, in mobile mode, lets a sideways swipe dismiss the toast. */
  closable?: boolean;
  /**
   * Renderer group: only an `any-toast` with the same `group` shows the
   * message. Messages without a group go to the renderers without one.
   */
  group?: string;
}

export type ToastListener = (messages: ToastMessage[]) => void;

export class ToastManager {
  private nextId = 0;
  private messages: ToastMessage[] = [];
  private listeners = new Set<ToastListener>();
  private timers = new Map<string, number>();
  /** When each running auto-dismiss timer fires (`Date.now()` based). */
  private deadlines = new Map<string, number>();
  /** Time left of a paused auto-dismiss timer. */
  private paused = new Map<string, number>();

  /** Current immutable snapshot. */
  get snapshot(): ToastMessage[] {
    return this.messages.map((message) => ({ ...message }));
  }

  show(message: ToastMessage): string {
    const id = message.id ?? `any-toast-${++this.nextId}`;
    const entry: ToastMessage = {
      severity: "info",
      life: 3000,
      closable: true,
      ...message,
      id,
    };
    this.messages = [...this.messages, entry];
    this.notify();
    if (entry.life && entry.life > 0) {
      this.startTimer(id, entry.life);
    }
    return id;
  }

  /**
   * Stops the auto-dismiss timer of a message, for example while a finger
   * holds or drags it; `resume()` restarts it with the time that was left.
   */
  pause(id: string): void {
    const deadline = this.deadlines.get(id);
    if (deadline === undefined) return;
    this.stopTimer(id);
    this.paused.set(id, Math.max(0, deadline - Date.now()));
  }

  /** Restarts a timer stopped by `pause()`. */
  resume(id: string): void {
    const remaining = this.paused.get(id);
    if (remaining === undefined) return;
    this.paused.delete(id);
    this.startTimer(id, remaining);
  }

  remove(id: string): void {
    this.stopTimer(id);
    this.paused.delete(id);
    const next = this.messages.filter((message) => message.id !== id);
    if (next.length === this.messages.length) return;
    this.messages = next;
    this.notify();
  }

  clear(): void {
    for (const id of [...this.timers.keys()]) {
      this.stopTimer(id);
    }
    this.paused.clear();
    if (!this.messages.length) return;
    this.messages = [];
    this.notify();
  }

  subscribe(listener: ToastListener): () => void {
    this.listeners.add(listener);
    listener(this.snapshot);
    return () => this.listeners.delete(listener);
  }

  private startTimer(id: string, delay: number) {
    if (typeof window === "undefined") return;
    this.timers.set(id, window.setTimeout(() => this.remove(id), delay));
    this.deadlines.set(id, Date.now() + delay);
  }

  private stopTimer(id: string) {
    const timer = this.timers.get(id);
    if (timer !== undefined && typeof window !== "undefined") {
      window.clearTimeout(timer);
    }
    this.timers.delete(id);
    this.deadlines.delete(id);
  }

  private notify() {
    const snapshot = this.snapshot;
    for (const listener of this.listeners) {
      listener(snapshot);
    }
  }
}

/**
 * Shared toast store used by `any-toast`: one per page, whichever AnywhereUI
 * build (`@anywhere-ui/core` or a framework binding) it is imported from.
 */
export const toast: ToastManager = /*@__PURE__*/ shared("toast", () => new ToastManager());
