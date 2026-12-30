const BASE =
  "inline-flex min-h-11 items-center justify-center gap-2 rounded-md px-4 font-medium transition-colors";

export const BUTTON_STYLES = {
  primary: `${BASE} bg-accent text-on-accent hover:bg-accent-hover`,
  secondary: `${BASE} border border-line-strong bg-paper text-ink hover:bg-sunken`,
  quiet: `${BASE} text-accent hover:bg-accent-soft`,
} as const;

/** The viewer's toolbar: 44 px targets on touch screens, a compact row with a mouse on a wide screen. */
export const TOOLBAR_BUTTON =
  "sm:pointer-fine:min-h-9 sm:pointer-fine:px-3 sm:pointer-fine:text-sm";
