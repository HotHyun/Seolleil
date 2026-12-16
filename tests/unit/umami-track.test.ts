import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

type TrackFn = (eventName: string, eventData?: Record<string, unknown>) => void;

function setWindowUmami(track?: TrackFn) {
  (globalThis as unknown as { window: unknown }).window = track ? { umami: { track } } : {};
}

function clearWindow() {
  delete (globalThis as unknown as { window?: unknown }).window;
}

async function loadHelper() {
  vi.resetModules();
  return await import("@/lib/umami-track");
}

beforeEach(() => {
  vi.useFakeTimers();
  setWindowUmami();
});

afterEach(() => {
  vi.useRealTimers();
  clearWindow();
  vi.resetModules();
});

describe("trackUmami", () => {
  it("sends immediately when the Umami script is already loaded", async () => {
    const track = vi.fn();
    setWindowUmami(track);
    const { trackUmami } = await loadHelper();
    trackUmami("share_page_view", { permission: "view" });
    expect(track).toHaveBeenCalledTimes(1);
    expect(track).toHaveBeenCalledWith("share_page_view", { permission: "view" });
  });

  it("waits for the script and sends once when it appears (direct entry)", async () => {
    const track = vi.fn();
    const { trackUmami } = await loadHelper();
    trackUmami("share_page_view", { permission: "view" });
    expect(track).not.toHaveBeenCalled();
    setWindowUmami(track);
    vi.advanceTimersByTime(100);
    expect(track).toHaveBeenCalledTimes(1);
    expect(track).toHaveBeenCalledWith("share_page_view", { permission: "view" });
  });

  it("does not queue the same pending event twice", async () => {
    const track = vi.fn();
    const { trackUmami } = await loadHelper();
    trackUmami("share_page_view", { permission: "view" });
    trackUmami("share_page_view", { permission: "view" });
    setWindowUmami(track);
    vi.advanceTimersByTime(100);
    expect(track).toHaveBeenCalledTimes(1);
  });

  it("sends distinct pending events separately", async () => {
    const track = vi.fn();
    const { trackUmami } = await loadHelper();
    trackUmami("share_page_view", { permission: "view" });
    trackUmami("guide_view", { resortId: "vivaldi", topic: "rental-prices" });
    setWindowUmami(track);
    vi.advanceTimersByTime(100);
    expect(track).toHaveBeenCalledTimes(2);
  });

  it("drops queued events after the timeout instead of sending them late", async () => {
    const track = vi.fn();
    const { trackUmami } = await loadHelper();
    trackUmami("share_page_view", { permission: "view" });
    vi.advanceTimersByTime(11_000);
    setWindowUmami(track);
    vi.advanceTimersByTime(5_000);
    expect(track).not.toHaveBeenCalled();
  });

  it("never throws when track itself throws", async () => {
    const track = vi.fn(() => {
      throw new Error("umami down");
    });
    setWindowUmami(track);
    const { trackUmami } = await loadHelper();
    expect(() => trackUmami("trip_create_submit", { authenticated: true })).not.toThrow();
    expect(track).toHaveBeenCalledTimes(1);
  });
});
