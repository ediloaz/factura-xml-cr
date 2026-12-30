/**
 * Reads an XML tree by explicit paths of direct children in one namespace. Nothing is searched by tag
 * name across the tree, so a signature, a foreign extension or a same-named element nested elsewhere
 * is never picked up by mistake.
 */
export interface NodeReader {
  readonly element: Element;
  /** First direct child at the end of the path, following the first match at each step. */
  at(...path: string[]): NodeReader | undefined;
  /** Every direct child named like the last step, under the first match of the previous steps. */
  all(...path: string[]): NodeReader[];
  /** Trimmed own text of the element at the path; `undefined` when the element is absent. */
  text(...path: string[]): string | undefined;
}

function directChildren(
  parent: Element,
  namespace: string | null,
  name: string,
): Element[] {
  const matches: Element[] = [];
  for (
    let child = parent.firstElementChild;
    child;
    child = child.nextElementSibling
  ) {
    if (child.localName === name && child.namespaceURI === namespace) {
      matches.push(child);
    }
  }
  return matches;
}

// Only the element's own text and CDATA: markup nested inside a leaf never leaks into its value.
function ownText(element: Element): string {
  let text = "";
  for (let node = element.firstChild; node; node = node.nextSibling) {
    if (
      node.nodeType === node.TEXT_NODE ||
      node.nodeType === node.CDATA_SECTION_NODE
    ) {
      text += node.nodeValue ?? "";
    }
  }
  return text.trim();
}

export function createReader(
  element: Element,
  namespace: string | null = element.namespaceURI,
): NodeReader {
  const wrap = (child: Element) => createReader(child, namespace);

  const at = (...path: string[]): NodeReader | undefined => {
    let current: Element | undefined = element;
    for (const name of path) {
      if (!current) return undefined;
      current = directChildren(current, namespace, name)[0];
    }
    return current ? wrap(current) : undefined;
  };

  return {
    element,
    at,
    all(...path) {
      const name = path.at(-1);
      const parent = at(...path.slice(0, -1));
      if (!name || !parent) return [];
      return directChildren(parent.element, namespace, name).map(wrap);
    },
    text(...path) {
      const target = at(...path);
      return target ? ownText(target.element) : undefined;
    },
  };
}
