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
  closable?: boolean;
}

export type ToastListener = (messages: ToastMessage[]) => void;

export class ToastManager {
  private nextId = 0;
  private messages: ToastMessage[] = [];
  private listeners = new Set<ToastListener>();
  private timers = new Map<string, number>();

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
    if (entry.life && entry.life > 0 && typeof window !== "undefined") {
      const timer = window.setTimeout(() => this.remove(id), entry.life);
      this.timers.set(id, timer);
    }
    return id;
  }

  remove(id: string): void {
    const timer = this.timers.get(id);
    if (timer && typeof window !== "undefined") {
      window.clearTimeout(timer);
    }
    this.timers.delete(id);
    const next = this.messages.filter((message) => message.id !== id);
    if (next.length === this.messages.length) return;
    this.messages = next;
    this.notify();
  }

  clear(): void {
    for (const timer of this.timers.values()) {
      if (typeof window !== "undefined") {
        window.clearTimeout(timer);
      }
    }
    this.timers.clear();
    if (!this.messages.length) return;
    this.messages = [];
    this.notify();
  }

  subscribe(listener: ToastListener): () => void {
    this.listeners.add(listener);
    listener(this.snapshot);
    return () => this.listeners.delete(listener);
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
