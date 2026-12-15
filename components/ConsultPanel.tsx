"use client";

import { useEffect, useRef, useState } from "react";
import { Turnstile } from "@marsidev/react-turnstile";
import { getConsent } from "./CookieConsentBanner";
import { company } from "@/lib/content";
import type { EnquiryType } from "@/lib/enquiry-types";

// /hotels only: floating "Book a free consultation" panel.
// Desktop (≥768px): fixed card, bottom right. Mobile: fixed bottom bar that
// opens the same form as a bottom sheet (never full screen, no overlay).
// Posts to the existing /api/contact (Turnstile, accounts@, confirmation email)
// tagged source = "hotels-floating-panel". Hidden while the page's own
// #contact form or the footer is on screen, and while the cookie banner is up.

const SOURCE = "hotels-floating-panel";
const CLOSED_KEY = "mk-hotels-consult-closed";
const SITE_KEY = process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY ?? "1x00000000000000000000AA";
const MESSAGE = "Please contact me to book a free consultation for my hotel.";

const focusRing =
  "focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ht-green";
const input =
  "block w-full rounded-[3px] border border-ht-stone bg-white px-3 py-2.5 text-[16px] leading-snug text-ht-char placeholder:text-ht-muted focus:border-ht-green focus:outline focus:outline-2 focus:outline-offset-0 focus:outline-ht-green";
const label = "mb-1 block text-[14px] font-semibold text-ht-char";

function readClosed() {
  try {
    return sessionStorage.getItem(CLOSED_KEY) === "1";
  } catch {
    return false;
  }
}
function saveClosed() {
  try {
    sessionStorage.setItem(CLOSED_KEY, "1");
  } catch {
    /* storage blocked: panel just closes for this page view */
  }
}

function CloseIcon() {
  return (
    <svg aria-hidden viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round">
      <path d="M6 6l12 12M18 6L6 18" />
    </svg>
  );
}
function ArrowIcon({ up = false }: { up?: boolean }) {
  return (
    <svg aria-hidden viewBox="0 0 20 20" className="h-[18px] w-[18px] shrink-0" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round">
      {up ? <path d="M5 12.5l5-5 5 5" /> : <path d="M4 10h12M11 5l5 5-5 5" />}
    </svg>
  );
}

type FormState = "idle" | "loading" | "success" | "error";
type Fields = { name: string; email: string; hotel: string };

export default function ConsultPanel() {
  const [mounted, setMounted] = useState(false); // client + not closed this session
  const [shown, setShown] = useState(false); // drives the fade-in
  const [closed, setClosed] = useState(false);
  const [offscreenReasons, setOffscreenReasons] = useState(0); // #contact / footer in view
  const [cookieBanner, setCookieBanner] = useState(false);
  const [expanded, setExpanded] = useState(false); // mobile bottom sheet
  const [desktop, setDesktop] = useState(false);

  const [fields, setFields] = useState<Fields>({ name: "", email: "", hotel: "" });
  const [errors, setErrors] = useState<Partial<Fields>>({});
  const [state, setState] = useState<FormState>("idle");
  const [apiError, setApiError] = useState("");
  const [token, setToken] = useState("");
  const nameRef = useRef<HTMLInputElement>(null);

  // Mount: respect "closed this session", wait for the cookie choice.
  useEffect(() => {
    if (readClosed()) return;
    setMounted(true);
    setCookieBanner(getConsent() === null);
    const consentDone = () => setCookieBanner(false);
    const consentOpen = () => setCookieBanner(true);
    window.addEventListener("cookie-consent-changed", consentDone);
    window.addEventListener("open-cookie-settings", consentOpen);
    const mq = window.matchMedia("(min-width: 768px)");
    const onMq = () => setDesktop(mq.matches);
    onMq();
    mq.addEventListener("change", onMq);
    const raf = requestAnimationFrame(() => setShown(true));
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("cookie-consent-changed", consentDone);
      window.removeEventListener("open-cookie-settings", consentOpen);
      mq.removeEventListener("change", onMq);
    };
  }, []);

  // Hide while the bottom contact form (or the footer below it) is on screen.
  useEffect(() => {
    if (!mounted) return;
    const targets = [document.getElementById("contact"), document.querySelector("footer")].filter(
      (el): el is HTMLElement => !!el
    );
    if (!targets.length || !("IntersectionObserver" in window)) return;
    const inView = new Set<Element>();
    const io = new IntersectionObserver((entries) => {
      entries.forEach((e) => (e.isIntersecting ? inView.add(e.target) : inView.delete(e.target)));
      setOffscreenReasons(inView.size);
    });
    targets.forEach((t) => io.observe(t));
    return () => io.disconnect();
  }, [mounted]);

  const visible = mounted && !closed && shown && !cookieBanner && offscreenReasons === 0;

  function close() {
    saveClosed();
    setClosed(true);
    setExpanded(false);
  }

  // Esc closes the panel.
  useEffect(() => {
    if (!visible) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") close();
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [visible]);

  // Vercel's preview toolbar (<vercel-live-feedback>, preview deploys only) floats a
  // round button on the screen edge. Hide it while the card/sheet is open; while only
  // the 64px mobile bar shows, lift it so it sits ≥12px above the bar. No-op in production.
  useEffect(() => {
    const mode = !visible ? "none" : desktop || expanded ? "hide" : "bar";
    let host: HTMLElement | null = null;
    let origPos = "";
    let lift = 0;
    const reset = () => {
      if (!host) return;
      lift = 0;
      host.style.visibility = "";
      host.style.transform = "";
      host.style.position = origPos;
    };
    // Closed shadow root, and the toolbar draws (and can be dragged) on its own schedule:
    // hit-test the bar zone and only ever lift further, so there is no flicker.
    const liftClear = () => {
      if (!host?.isConnected) return;
      const zoneTop = window.innerHeight - 64 - 12;
      let lowest = -1;
      for (let y = zoneTop; y < window.innerHeight; y += 4)
        for (let x = 0; x < window.innerWidth; x += 4) if (document.elementFromPoint(x, y) === host) lowest = y;
      if (lowest < 0) return;
      lift += lowest + 4 - zoneTop;
      host.style.position = "fixed"; // keep the button viewport-anchored once transformed
      host.style.transform = `translateY(-${lift}px)`;
    };
    const apply = () => {
      const el = document.querySelector<HTMLElement>("vercel-live-feedback");
      if (!el) return;
      if (el !== host) {
        host = el;
        origPos = el.style.position;
      }
      reset();
      if (mode === "hide") el.style.visibility = "hidden";
      if (mode === "bar") liftClear();
    };
    apply();
    const mo = new MutationObserver(() => {
      if (!host || !host.isConnected) apply();
    });
    mo.observe(document.body, { childList: true });
    window.addEventListener("resize", apply);
    const timer = mode === "bar" ? window.setInterval(liftClear, 1000) : 0;
    return () => {
      clearInterval(timer);
      mo.disconnect();
      window.removeEventListener("resize", apply);
      reset();
    };
  }, [visible, desktop, expanded]);

  // Opening the mobile sheet moves focus to the first field.
  useEffect(() => {
    if (expanded) nameRef.current?.focus();
  }, [expanded]);

  if (!mounted || closed) return null;

  function set(key: keyof Fields) {
    return (e: React.ChangeEvent<HTMLInputElement>) => {
      setFields((f) => ({ ...f, [key]: e.target.value }));
      setErrors((x) => ({ ...x, [key]: undefined }));
    };
  }

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    const errs: Partial<Fields> = {};
    if (!fields.name.trim()) errs.name = "Please enter your name.";
    if (!fields.email.trim()) errs.email = "Please enter your email.";
    else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(fields.email)) errs.email = "Please enter a valid email address.";
    if (!fields.hotel.trim()) errs.hotel = "Please enter your hotel name.";
    setErrors(errs);
    if (Object.keys(errs).length) return;
    if (!token) {
      setApiError("Please wait for the security check to finish, then try again.");
      return;
    }
    setState("loading");
    setApiError("");
    try {
      const res = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: fields.name,
          email: fields.email,
          company: fields.hotel,
          message: MESSAGE,
          source: SOURCE,
          type: "hotel-consultation" satisfies EnquiryType,
          page: window.location.href,
          turnstileToken: token,
        }),
      });
      const data = (await res.json()) as { error?: string };
      if (res.ok) {
        setState("success");
        saveClosed(); // done: don't offer it again this session
      } else {
        setApiError(data.error ?? "Something went wrong. Please try again.");
        setState("error");
      }
    } catch {
      setApiError(`Something went wrong. Please try again or email us at ${company.salesEmail}.`);
      setState("error");
    }
  }

  const loading = state === "loading";
  const closeBtn = (extra: string) => (
    <button
      type="button"
      onClick={close}
      aria-label="Close"
      className={`inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-[3px] transition-colors ${focusRing} ${extra}`}
    >
      <CloseIcon />
    </button>
  );
  const err = (id: string, msg?: string) =>
    msg ? (
      <p id={id} className="mt-1 text-[13px] text-[#A3261B]">
        {msg}
      </p>
    ) : null;

  return (
    <aside
      aria-label="Book a free consultation"
      className={`fixed inset-x-0 bottom-0 z-40 font-hsans text-ht-char transition-opacity duration-200 ease-out md:inset-x-auto md:bottom-6 md:right-6 md:w-[340px] ${
        visible ? "opacity-100" : "invisible opacity-0"
      }`}
    >
      {/* Mobile bar (max 72px) */}
      <div className={`${expanded ? "hidden" : "flex"} h-16 items-center gap-2 bg-ht-green pl-4 pr-1 text-white md:hidden`}>
        <p className="min-w-0 flex-1 text-[16px] font-semibold leading-tight">Book a free consultation</p>
        <button
          type="button"
          onClick={() => setExpanded(true)}
          aria-expanded={expanded}
          aria-controls="consult-panel-body"
          className={`inline-flex min-h-[44px] items-center justify-center gap-1.5 rounded-[3px] bg-white px-4 text-[15px] font-semibold leading-none text-ht-green transition-colors hover:bg-ht-lime focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white`}
        >
          <span>Book now</span>
          <ArrowIcon up />
        </button>
        {closeBtn("text-white hover:bg-ht-green-dark focus-visible:outline-white")}
      </div>

      {/* Card (desktop) / bottom sheet (mobile) */}
      <div
        id="consult-panel-body"
        className={`${expanded ? "block" : "hidden"} max-h-[80dvh] overflow-y-auto border-t-4 border-ht-green bg-white px-4 pb-4 pt-3 md:block md:max-h-[calc(100vh-8rem)] md:rounded-[3px] md:border md:border-t-4 md:border-ht-stone md:border-t-ht-green`}
      >
        <div className="flex items-start justify-between gap-2">
          <h2 className="pt-2.5 font-hserif text-[20px] leading-[1.3]">Book a free consultation</h2>
          {closeBtn("-mr-2 text-ht-char hover:bg-ht-lime")}
        </div>

        {state === "success" ? (
          <p role="status" className="mt-2 text-[16px] leading-[1.55]">
            Thank you. We have received your request and will be in touch to arrange your consultation. A confirmation
            has been sent to your email.
          </p>
        ) : (
          <>
            <p className="mt-1 text-[15px] leading-[1.5] text-ht-muted">
              A no-obligation conversation about your hotel&rsquo;s check-in and which Trevo kiosk might suit it.
            </p>
            <form onSubmit={submit} noValidate className="mt-4 space-y-3">
              <input type="hidden" name="source" value={SOURCE} />
              <div>
                <label htmlFor="cp-name" className={label}>
                  Name
                </label>
                <input
                  ref={nameRef}
                  id="cp-name"
                  name="name"
                  type="text"
                  autoComplete="name"
                  value={fields.name}
                  onChange={set("name")}
                  disabled={loading}
                  aria-invalid={!!errors.name}
                  aria-describedby={errors.name ? "cp-name-err" : undefined}
                  className={input}
                />
                {err("cp-name-err", errors.name)}
              </div>
              <div>
                <label htmlFor="cp-email" className={label}>
                  Email
                </label>
                <input
                  id="cp-email"
                  name="email"
                  type="email"
                  autoComplete="email"
                  value={fields.email}
                  onChange={set("email")}
                  disabled={loading}
                  aria-invalid={!!errors.email}
                  aria-describedby={errors.email ? "cp-email-err" : undefined}
                  className={input}
                />
                {err("cp-email-err", errors.email)}
              </div>
              <div>
                <label htmlFor="cp-hotel" className={label}>
                  Hotel name
                </label>
                <input
                  id="cp-hotel"
                  name="hotel"
                  type="text"
                  autoComplete="organization"
                  value={fields.hotel}
                  onChange={set("hotel")}
                  disabled={loading}
                  aria-invalid={!!errors.hotel}
                  aria-describedby={errors.hotel ? "cp-hotel-err" : undefined}
                  className={input}
                />
                {err("cp-hotel-err", errors.hotel)}
              </div>

              {/* Rendered only once the form is actually on screen. */}
              {(desktop || expanded) && (
                <Turnstile
                  siteKey={SITE_KEY}
                  onSuccess={setToken}
                  onError={() => setToken("")}
                  onExpire={() => setToken("")}
                  options={{ theme: "light", size: "flexible", appearance: "interaction-only" }}
                />
              )}

              {apiError && (
                <p role="alert" className="text-[14px] text-[#A3261B]">
                  {apiError}
                </p>
              )}

              <button
                type="submit"
                disabled={loading}
                className={`flex min-h-[48px] w-full items-center justify-center gap-2 rounded-[3px] bg-ht-green px-4 py-3 text-[16px] font-semibold leading-none text-white transition-colors hover:bg-ht-green-dark disabled:cursor-not-allowed disabled:opacity-60 ${focusRing}`}
              >
                <span>{loading ? "Sending…" : "Book my free consultation"}</span>
                {!loading && <ArrowIcon />}
              </button>
              <p className="text-[13px] leading-[1.5] text-ht-muted">
                We use your details only to reply.{" "}
                <a href="/privacy" className={`underline underline-offset-2 hover:text-ht-char ${focusRing}`}>
                  Privacy notice
                </a>
              </p>
            </form>
          </>
        )}
      </div>
    </aside>
  );
}
