const PATHS = {
  search: "M11 4a7 7 0 1 1 0 14 7 7 0 0 1 0-14Zm5 12 4.500 4.500",
  cart: "M3 4h2.500l2 11h10l2-8H6.300M9 20h.01M16.500 20h.01",
  compare: "M8 4v16M16 4v16M4 8l4-4 4 4M12 16l4 4 4-4",
  user: "M12 4a4 4 0 1 1 0 8 4 4 0 0 1 0-8ZM4.500 20a7.500 7.500 0 0 1 15 0",
  menu: "M4 7h16M4 12h16M4 17h16",
  pin: "M12 21s7-6.300 7-11.500a7 7 0 1 0-14 0C5 14.700 12 21 12 21Zm0-9a2.500 2.500 0 1 0 0-5 2.500 2.500 0 0 0 0 5Z",
  check: "m5 12.500 4.500 4.500L19 7.500",
  close: "M6 6l12 12M18 6 6 18",
  plus: "M12 5v14M5 12h14",
  down: "m6 9 6 6 6-6",
  screen: "M7 3h10a1.500 1.500 0 0 1 1.500 1.500v15A1.500 1.500 0 0 1 17 21H7a1.500 1.500 0 0 1-1.500-1.500v-15A1.500 1.500 0 0 1 7 3Zm4 15h2",
  battery: "M4 8h13a1 1 0 0 1 1 1v6a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1V9a1 1 0 0 1 1-1Zm17 3v2M6 11v2M9.500 11v2",
  camera: "M4 8h3l2-3h6l2 3h3v11H4V8Zm8 2.500a3 3 0 1 1 0 6 3 3 0 0 1 0-6Z",
} as const;
export function Icon({ name, className = "size-5" }: { name: keyof typeof PATHS; className?: string }) {
  return <svg aria-hidden viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.900} strokeLinecap="round" strokeLinejoin="round" className={`shrink-0 ${className}`}><path d={PATHS[name]} /></svg>;
}
export const Sparkle = ({ className = "size-5" }: { className?: string }) =>
  <svg aria-hidden viewBox="0 0 24 24" fill="currentColor" className={`shrink-0 ${className}`}><path d="M10 3l1.900 5.600a3 3 0 0 0 1.900 1.900L19 12l-5.200 1.800a3 3 0 0 0-1.900 1.900L10 21l-1.900-5.300a3 3 0 0 0-1.900-1.900L1 12l5.200-1.500a3 3 0 0 0 1.900-1.900L10 3Zm9-1 .8 2.200L22 5l-2.200.8L19 8l-.8-2.200L16 5l2.200-.8L19 2Z" /></svg>;
export const Spinner = ({ className = "size-5" }: { className?: string }) =>
  <svg aria-hidden viewBox="0 0 24 24" fill="none" className={`shrink-0 animate-spin ${className}`}><circle cx="12" cy="12" r="9" stroke="currentColor" strokeOpacity=".25" strokeWidth="3" /><path d="M21 12a9 9 0 0 0-9-9" stroke="currentColor" strokeWidth="3" strokeLinecap="round" /></svg>;
/** Stars filled to the nearest half, with the number read out to screen readers. */
export const Stars = ({ rating, className = "text-base" }: { rating: number; className?: string }) =>
  <span role="img" aria-label={`${rating} out of 5 stars`} className={`relative inline-block leading-none whitespace-nowrap ${className}`}><span aria-hidden className="text-edge">★★★★★</span><span aria-hidden className="absolute inset-y-0 left-0 overflow-hidden text-[#f59e0b]" style={{ width: `${Math.round(rating * 2) * 10}%` }}>★★★★★</span></span>;
