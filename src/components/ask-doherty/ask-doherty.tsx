"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
  type ComponentProps,
  type ReactNode,
} from "react";
import { Mustache } from "../icons/mustache";
import { ChatPanel, PANEL_ID } from "./chat-panel";

type AskDohertyContext = { open: boolean; openPanel: () => void };

const Context = createContext<AskDohertyContext | null>(null);

function useAskDoherty() {
  const ctx = useContext(Context);
  if (!ctx) throw new Error("useAskDoherty must be used inside <AskDohertyProvider>");
  return ctx;
}

/** Owns the panel state and renders the floating button + chat panel once for the page. */
export function AskDohertyProvider({ children }: { children: ReactNode }) {
  const [open, setOpen] = useState(false);
  const returnFocus = useRef<HTMLElement | null>(null);

  const openPanel = useCallback(() => {
    returnFocus.current = document.activeElement as HTMLElement | null;
    setOpen(true);
  }, []);
  const closePanel = useCallback(() => setOpen(false), []);

  // Hand focus back to whatever opened the panel.
  useEffect(() => {
    if (!open && returnFocus.current) {
      returnFocus.current.focus({ preventScroll: true });
      returnFocus.current = null;
    }
  }, [open]);

  return (
    <Context.Provider value={{ open, openPanel }}>
      {children}
      <button
        type="button"
        onClick={openPanel}
        inert={open}
        aria-expanded={open}
        aria-controls={PANEL_ID}
        className={`fixed right-5 bottom-[max(1.25rem,env(safe-area-inset-bottom))] z-40 inline-flex items-center gap-2 rounded-full border border-cream/25 bg-burgundy py-3 pr-5 pl-4 text-sm font-medium text-cream transition duration-200 hover:-translate-y-0.5 hover:bg-burgundy-deep motion-reduce:transition-none ${
          open ? "pointer-events-none translate-y-2 opacity-0" : ""
        }`}
      >
        <Mustache aria-hidden className="size-5" strokeWidth={1.5} />
        Ask Doherty
      </button>
      <ChatPanel open={open} onClose={closePanel} />
    </Context.Provider>
  );
}

/** Any element that should open the panel (e.g. the nav link). */
export function AskDohertyTrigger({ onClick, ...props }: ComponentProps<"button">) {
  const { open, openPanel } = useAskDoherty();
  return (
    <button
      type="button"
      aria-expanded={open}
      aria-controls={PANEL_ID}
      onClick={(e) => {
        onClick?.(e);
        // Close the mobile <details> menu if the trigger lives inside it.
        e.currentTarget.closest("details")?.removeAttribute("open");
        openPanel();
      }}
      {...props}
    />
  );
}
