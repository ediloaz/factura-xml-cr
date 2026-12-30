import { DEMO_URL } from "@/site";

/** Set on `<html>` while a link to the demo boots; the viewer removes it once the example shows. */
export const DEMO_BOOT_ATTRIBUTE = "data-demo-boot";

const DEMO_FRAGMENT = DEMO_URL.slice(DEMO_URL.indexOf("#"));

const SCRIPT = `if(location.hash===${JSON.stringify(DEMO_FRAGMENT)})document.documentElement.setAttribute(${JSON.stringify(DEMO_BOOT_ATTRIBUTE)},"")`;

/**
 * The demo only exists after the viewer reads the fragment in the browser. Before the viewer is
 * painted, this static script marks the page so the viewer keeps a screen of room, and the content
 * below it does not jump when the example appears.
 */
export function DemoBoot() {
  return <script dangerouslySetInnerHTML={{ __html: SCRIPT }} />;
}
