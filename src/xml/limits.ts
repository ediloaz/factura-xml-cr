export const MAX_FILE_BYTES = 5 * 1024 * 1024;

// A signed v4.4 voucher nests about a dozen levels deep (inside the XAdES signature); anything far deeper is not one.
export const MAX_DEPTH = 32;

// Generous for a thousand detail lines with their taxes, small enough to stop a pathological tree.
export const MAX_ELEMENTS = 200_000;
