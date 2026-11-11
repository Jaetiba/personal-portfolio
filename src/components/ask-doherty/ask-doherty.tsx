"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
  useSyncExternalStore,
  type ComponentProps,
  type ReactNode,
} from "react";
import { ChatPanel, PANEL_ID, type Prefill } from "./chat-panel";
import { DohertyButton } from "./doherty-button";

type AskDohertyContext = { open: boolean; openPanel: () => void; askAbout: (text: string, selectedText?: string) => void };

const Context = createContext<AskDohertyContext | null>(null);

export function useAskDoherty() {
  const ctx = useContext(Context);
  if (!ctx) throw new Error("useAskDoherty must be used inside <AskDohertyProvider>");
  return ctx;
}

// Below the `sm` breakpoint the panel covers the whole screen, so it behaves as a modal there.
const NARROW = "(max-width: 639px)";
const subscribeNarrow = (onChange: () => void) => {
  const mq = window.matchMedia(NARROW);
  mq.addEventListener("change", onChange);
  return () => mq.removeEventListener("change", onChange);
};
const isNarrow = () => window.matchMedia(NARROW).matches;

/** Owns the panel state and renders the chat panel once for the page. Opened from in-page triggers (case studies) and the floating button. */
export function AskDohertyProvider({ children }: { children: ReactNode }) {
  const [open, setOpen] = useState(false);
  const returnFocus = useRef<HTMLElement | null>(null);
  const [prefill, setPrefill] = useState<Prefill | null>(null);
  const prefillId = useRef(0);
  const modal = useSyncExternalStore(subscribeNarrow, isNarrow, () => false) && open;

  const openPanel = useCallback(() => {
    const active = document.activeElement as HTMLElement | null;
    // A trigger inside the mobile menu is hidden once the menu closes, so
    // focus should go back to the menu button instead.
    returnFocus.current =
      active?.closest("[data-mobile-menu]")?.querySelector<HTMLElement>("[data-mobile-menu-toggle]") ?? active;
    setOpen(true);
  }, []);
  const closePanel = useCallback(() => setOpen(false), []);
  /** Opens the panel with a prompt: sent at once, or appended to an unsent message. */
  const askAbout = useCallback(
    (text: string, selectedText?: string) => {
      setPrefill({ id: ++prefillId.current, text, selectedText });
      openPanel();
    },
    [openPanel],
  );

  // Hand focus back to whatever opened the panel.
  useEffect(() => {
    if (!open && returnFocus.current) {
      returnFocus.current.focus({ preventScroll: true });
      returnFocus.current = null;
    }
  }, [open]);

  return (
    <Context.Provider value={{ open, openPanel, askAbout }}>
      {/* inert while the full-screen panel is open, so focus can't wander behind it */}
      <div inert={modal}>
        {children}
        <DohertyButton open={open} />
      </div>
      <ChatPanel open={open} modal={modal} onClose={closePanel} prefill={prefill} />
    </Context.Provider>
  );
}

/** Any element that should open the panel (e.g. the "Ask Doherty" band on a case study). */
export function AskDohertyTrigger({ onClick, ...props }: ComponentProps<"button">) {
  const { open, openPanel } = useAskDoherty();
  return (
    <button
      type="button"
      aria-expanded={open}
      aria-controls={PANEL_ID}
      onClick={(e) => {
        onClick?.(e);
        openPanel();
      }}
      {...props}
    />
  );
}
