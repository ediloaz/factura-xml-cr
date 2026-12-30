const BASE =
  "inline-flex min-h-11 items-center justify-center gap-2 rounded-md px-4 font-medium transition-colors";

export const BUTTON_STYLES = {
  primary: `${BASE} bg-accent text-on-accent hover:bg-accent-hover`,
  secondary: `${BASE} border border-line-strong bg-paper text-ink hover:bg-sunken`,
  quiet: `${BASE} text-accent hover:bg-accent-soft`,
} as const;
