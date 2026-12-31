import { DOHERTY_HEAD } from "./drawings";

/** Doherty's face, for the dock and his chat. He blinks now and then (.doherty-face in globals.css). */
export function DohertyFace({ className = "" }: { className?: string }) {
  return <svg aria-hidden viewBox="-54 -292 108 124" className={`doherty-face shrink-0 ${className}`} dangerouslySetInnerHTML={{ __html: DOHERTY_HEAD }} />;
}
