"use client";

import { useEffect, useRef } from "react";

const renewalIntervalMs = 30_000;

export function AdminSessionControls({ remainingMs }: { remainingMs: number }) {
  const confirmation = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    let deadline = performance.now() + remainingMs;
    let renewedAt = -Infinity;
    let checking = false;
    let stopped = false;
    let expiryTimer: number;
    let activityTimer: number | undefined;
    const controller = new AbortController();

    function scheduleCheck() {
      window.clearTimeout(expiryTimer);
      expiryTimer = window.setTimeout(() => void checkSession(), Math.max(0, deadline - performance.now()));
    }

    async function checkSession(renew = false) {
      if (checking || stopped) return;
      checking = true;
      try {
        const response = await fetch("/api/admin/activity", {
          method: renew ? "POST" : "GET",
          cache: "no-store",
          signal: AbortSignal.any([controller.signal, AbortSignal.timeout(5000)]),
        });
        if (stopped) return;
        if (response.status === 401) {
          stopped = true;
          window.location.replace("/cwcadmin?status=expired");
          return;
        }
        if (!response.ok) throw new Error("Unable to check the session.");
        const result = await response.json();
        if (typeof result.remainingMs !== "number" || !Number.isFinite(result.remainingMs) || result.remainingMs <= 0) {
          throw new Error("Invalid session expiry.");
        }
        deadline = performance.now() + result.remainingMs;
        scheduleCheck();
      } catch {
        // Leave the current deadline in place when the network is unavailable.
      } finally {
        checking = false;
        if (!stopped && performance.now() >= deadline) window.location.replace("/cwcadmin?status=expired");
      }
    }

    function onActivity(event: Event) {
      if (!event.isTrusted || document.visibilityState !== "visible" || activityTimer !== undefined) return;
      activityTimer = window.setTimeout(() => {
        activityTimer = undefined;
        if (document.visibilityState !== "visible") return;
        renewedAt = performance.now();
        void checkSession(renewedAt < deadline);
      }, Math.max(0, renewedAt + renewalIntervalMs - performance.now()));
    }

    function onReturn() {
      if (document.visibilityState === "visible") void checkSession();
    }

    scheduleCheck();
    const events = ["pointerdown", "keydown", "scroll"] as const;
    for (const event of events) window.addEventListener(event, onActivity, { passive: true, capture: true });
    document.addEventListener("visibilitychange", onReturn);
    window.addEventListener("pageshow", onReturn);
    return () => {
      stopped = true;
      controller.abort();
      window.clearTimeout(expiryTimer);
      window.clearTimeout(activityTimer);
      for (const event of events) window.removeEventListener(event, onActivity, true);
      document.removeEventListener("visibilitychange", onReturn);
      window.removeEventListener("pageshow", onReturn);
    };
  }, [remainingMs]);

  return (
    <div className="admin-session-controls">
      <button type="button" className="button button-secondary" onClick={() => confirmation.current?.showModal()}>Sign out</button>
      <dialog className="admin-sign-out-dialog" ref={confirmation} aria-labelledby="admin-sign-out-title" aria-describedby="admin-sign-out-description">
        <h2 id="admin-sign-out-title">Sign out of RescueNet?</h2>
        <p id="admin-sign-out-description">You’ll need to sign in again to open the admin dashboard.</p>
        <form className="admin-sign-out-actions" action="/api/admin/logout" method="post">
          <button type="button" className="button button-secondary" onClick={() => confirmation.current?.close()}>Cancel</button>
          <button className="button button-primary">Sign out</button>
        </form>
      </dialog>
    </div>
  );
}
