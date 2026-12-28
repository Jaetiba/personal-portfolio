/** The moustache from the favicon as a solid shape, in the current text colour. The box has room around it so no edge is cut off. */
export const MARK_PATH =
  "M63.5 50C60.5 50 59 45.5 54.5 45.5C50 45.5 50 48.5 50 48.5C50 48.5 50 45.5 45.5 45.5C41 45.5 39.5 50 36.5 50C35 50 33.5 48.5 33.5 48.5C33.5 48.5 35 56 41 56C48.5 56 50 51.5 50 51.5C50 51.5 51.5 56 59 56C65 56 66.5 48.5 66.5 48.5C66.5 48.5 65 50 63.5 50Z";

export function LogoMark({ className = "" }: { className?: string }) {
  return (
    <svg aria-hidden viewBox="33 45 34 11.5" className={`overflow-visible ${className}`} fill="currentColor">
      <path d={MARK_PATH} />
    </svg>
  );
}
