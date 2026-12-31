"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useLayoutEffect,
  useMemo,
  useRef,
  type KeyboardEvent,
  type MouseEvent,
  type ReactNode,
} from "react";
import { usePathname, useRouter } from "next/navigation";
import { beginTransition, endTransition, notifySwipe, settleAnimations } from "@/lib/page-ready";

import { MOTION } from "@/lib/motion";
import { isStepBack, previousPage, traverse, visit } from "@/lib/nav-history";

/** The swipe durations in milliseconds, read from the one constants file (src/lib/motion.ts). */
export const TRANSITION_MS = { forward: MOTION.forward, back: MOTION.back };
/** Safety net only: never leave the screen frozen if a route fails to load. */
const ROUTE_TIMEOUT_MS = 3000;
/** Where Back goes when this tab has no in-site page to return to. */
export const HOME_WORK = "/#selected-works";

type ViewTransitionDocument = Document & { startViewTransition?: (update: () => Promise<void> | void) => { finished: Promise<void> } };

const supported = () => typeof document !== "undefined" && typeof (document as ViewTransitionDocument).startViewTransition === "function";
const reduced = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;
const canTransition = () => supported() && !reduced();

type Ctx = {
  navigate: (href: string, card?: HTMLElement | null, direction?: "forward" | "back") => void;
  /** Back to the in-site page before this one (router.back), or to the home page work section when there is none. With
   *  `to`, Back always ends on that page: at the place it was left if that is where the visitor came from. */
  goBack: (to?: string) => void;
};
const TransitionContext = createContext<Ctx | null>(null);

export function useTransition() {
  const ctx = useContext(TransitionContext);
  if (!ctx) throw new Error("useTransition must be used inside TransitionProvider");
  return ctx;
}

/**
 * Page transitions with the View Transitions API (no overlay, no fades, transform only).
 * Forward (a case study card): the new page slides in from the left over the old page, which
 * stays still, once the route has rendered. Back (the browser's back button): the old page
 * slides off to the right and reveals the page underneath. The two directions use different
 * keyframes, chosen by data-vt on <html> (see globals.css). Browsers without the API, and
 * reduced motion, navigate instantly.
 */
export function TransitionProvider({ children }: { children: ReactNode }) {
  const router = useRouter();
  const pathname = usePathname();
  const lastPath = useRef(pathname);
  // Callbacks waiting for the next route commit.
  const waiting = useRef<(() => void)[]>([]);
  /** Back was pressed: steps within the same page (a skip link's #address) are passed over. */
  const leaving = useRef(false);

  // The route has committed: let any waiting transition take its new snapshot.
  useLayoutEffect(() => {
    lastPath.current = pathname;
    const callbacks = waiting.current;
    waiting.current = [];
    callbacks.forEach((fn) => fn());
  }, [pathname]);

  /** Runs `start` inside a view transition that ends when the next route has committed. */
  const run = useCallback((direction: "forward" | "back", start: () => void, settle: () => void) => {
    const root = document.documentElement;
    // The page that is about to move holds no mid-animation text: finish any running reveal first.
    settleAnimations();
    root.dataset.vt = direction;
    beginTransition();
    const transition = (document as ViewTransitionDocument).startViewTransition!(
      () =>
        new Promise<void>((resolve) => {
          const done = () => {
            window.clearTimeout(timer);
            settle();
            // Not requestAnimationFrame: frames are paused while the transition waits for this promise.
            // A zero timeout lets the commit's scroll restore finish before the new snapshot.
            window.setTimeout(resolve, 0);
          };
          const timer = window.setTimeout(done, ROUTE_TIMEOUT_MS);
          start();
          // The back button can commit its route before this callback runs: then there is nothing to wait for.
          if (direction === "back" && lastPath.current === location.pathname) done();
          else waiting.current.push(done);
        }),
    );
    // As soon as the swipe starts, tell the reveals exactly when it will end.
    transition.ready
      .then(async () => {
        const anim = document.getAnimations().find((a) => {
          const pseudo = (a.effect as KeyframeEffect | null)?.pseudoElement ?? "";
          return pseudo.startsWith("::view-transition-new");
        });
        if (!anim) return;
        // The animation has its start time once it is ready (the frame after the swipe begins).
        await anim.ready;
        const end = Number(anim.startTime) + Number(anim.effect?.getComputedTiming().endTime ?? 0);
        if (Number.isFinite(end)) notifySwipe(end);
      })
      .catch(() => {});
    transition.finished.finally(() => {
      delete root.dataset.vt;
      document.querySelectorAll("[data-leaving]").forEach((el) => el.removeAttribute("data-leaving"));
      // The swipe is over: the page is ready (reveals, the count-up and the slider hint start now).
      performance.mark("swipe-end");
      endTransition();
    });
  }, []);

  const navigate = useCallback(
    (href: string, card?: HTMLElement | null, direction: "forward" | "back" = "forward") => {
      if (!canTransition()) {
        router.push(href);
        return;
      }
      // The arrow stays pointing right through the navigation.
      card?.setAttribute("data-leaving", "");
      run(
        direction,
        () => router.push(href),
        // A new page opens at the top, instantly; a link with a hash opens at that section.
        () => {
          const hash = href.split("#")[1];
          const target = hash ? document.getElementById(hash) : null;
          if (target) target.scrollIntoView({ behavior: "instant", block: "start" });
          else window.scrollTo({ top: 0, left: 0, behavior: "instant" });
        },
      );
    },
    [router, run],
  );

  const goBack = useCallback((to?: string) => {
    // router.back() is the browser's own back: popstate sets the direction, the scroll position is restored.
    const previous = previousPage(location.pathname);
    if (to ? previous === to : previous) {
      leaving.current = true;
      router.back();
    } else navigate(to ?? HOME_WORK, null, "back");
  }, [router, navigate]);

  // Keep the visited-pages record: every page opened is recorded once.
  useEffect(() => {
    visit(pathname);
  }, [pathname]);

  // The browser's back (and forward) button: a case study is pushed aside, anything else
  // arriving from the right-hand page takes the other direction.
  useEffect(() => {
    const onPopState = () => {
      const destination = location.pathname;
      if (leaving.current && destination === lastPath.current) {
        history.back();
        return;
      }
      leaving.current = false;
      // Decided before the transition starts: a step back to the previous page takes the back swipe,
      // whether it came from the Back button, the browser's button or a back gesture.
      const back = isStepBack(destination);
      traverse(destination);
      if (!canTransition() || destination === lastPath.current) return;
      run(back ? "back" : "forward", () => {}, () => {});
    };
    window.addEventListener("popstate", onPopState);
    return () => window.removeEventListener("popstate", onPopState);
  }, [run]);

  // Every internal link takes the same forward swipe, so each page needs no code of its own. A link opts out with
  // data-vt-own (the Back links, which choose their own direction). New tabs, downloads, files such as the resume
  // PDF, other sites and links to the same page are left alone.
  useEffect(() => {
    const target = (e: Event) => {
      const a = (e.target as Element | null)?.closest?.("a[href]") as HTMLAnchorElement | null;
      if (!a || (a.target && a.target !== "_self") || a.hasAttribute("download") || a.hasAttribute("data-vt-own")) return null;
      const url = new URL(a.href, location.href);
      if (url.origin !== location.origin || /\.[a-z0-9]+$/i.test(url.pathname)) return null;
      return { a, url };
    };
    const onClick = (event: Event) => {
      const e = event as globalThis.MouseEvent;
      if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || !canTransition()) return;
      const hit = target(e);
      if (!hit || hit.url.pathname === location.pathname) return;
      e.preventDefault();
      e.stopImmediatePropagation();
      navigate(hit.url.pathname + hit.url.search + hit.url.hash, hit.a.closest<HTMLElement>("[data-card], [data-next]"));
    };
    const seen = new Set<string>();
    const onOver = (e: Event) => {
      const hit = target(e);
      if (!hit || hit.url.pathname === location.pathname || seen.has(hit.url.pathname)) return;
      seen.add(hit.url.pathname);
      router.prefetch(hit.url.pathname);
    };
    document.addEventListener("click", onClick, true);
    document.addEventListener("pointerover", onOver, true);
    document.addEventListener("focusin", onOver, true);
    return () => {
      document.removeEventListener("click", onClick, true);
      document.removeEventListener("pointerover", onOver, true);
      document.removeEventListener("focusin", onOver, true);
    };
  }, [navigate, router]);

  const value = useMemo(() => ({ navigate, goBack }), [navigate, goBack]);
  return <TransitionContext.Provider value={value}>{children}</TransitionContext.Provider>;
}

/**
 * Click and keyboard handlers for a real <a>. Modified and middle clicks fall
 * through to the browser, and Space activates the link like Enter does. The route is
 * prefetched on hover and keyboard focus, so the page is ready before the swipe starts.
 */
export function useTransitionLink(href: string) {
  const { navigate } = useTransition();
  const router = useRouter();
  const go = (el: HTMLElement) => navigate(href, el.closest<HTMLElement>("[data-card], [data-next]"));
  const prefetch = () => router.prefetch(href);
  return {
    onPointerEnter: prefetch,
    onFocus: prefetch,
    onClick(e: MouseEvent<HTMLAnchorElement>) {
      if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      const target = e.currentTarget.target;
      if (target && target !== "_self") return;
      // Without View Transitions, or with reduced motion, the link just navigates.
      if (!canTransition()) return;
      e.preventDefault();
      go(e.currentTarget);
    },
    onKeyDown(e: KeyboardEvent<HTMLAnchorElement>) {
      if (e.key !== " " || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || !canTransition()) return;
      e.preventDefault();
      go(e.currentTarget);
    },
  };
}
