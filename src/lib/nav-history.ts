/**
 * A tiny record of the pages visited in this tab, kept in sessionStorage (so it survives a refresh and is
 * empty in a new tab or after an external link). It tells the Back button whether there is an in-site page
 * to go back to. The browser's own history does the actual going back.
 */
const KEY = "nav-history";
const MAX = 50;

type Entry = { path: string };

function read(): Entry[] {
  try {
    const raw = sessionStorage.getItem(KEY);
    return raw ? (JSON.parse(raw) as Entry[]) : [];
  } catch {
    return [];
  }
}

function write(stack: Entry[]) {
  try {
    sessionStorage.setItem(KEY, JSON.stringify(stack.slice(-MAX)));
  } catch {
    // storage blocked: Back falls back to the home page
  }
}

/** A page was opened (a link, or the first load of this tab). */
export function visit(path: string) {
  const stack = read();
  if (stack.at(-1)?.path === path) return;
  stack.push({ path });
  write(stack);
}

/**
 * The browser moved through its history. Going back to the page before the current one pops it; anything else
 * (the forward button) is recorded as a visit. Returns true when it was a step back.
 */
export function traverse(destination: string): boolean {
  const stack = read();
  if (stack.length >= 2 && stack.at(-2)?.path === destination) {
    stack.pop();
    write(stack);
    return true;
  }
  if (stack.at(-1)?.path !== destination) {
    stack.push({ path: destination });
    write(stack);
  }
  return false;
}

/** Whether `destination` is the page just before the current one (so a traversal to it is a step back). */
export function isStepBack(destination: string) {
  const stack = read();
  return stack.length >= 2 && stack.at(-2)?.path === destination;
}

/** The in-site page before `current`, or undefined when this tab arrived directly. */
export function previousPage(current: string): string | undefined {
  const stack = read();
  const i = stack.at(-1)?.path === current ? stack.length - 2 : stack.length - 1;
  return i >= 0 ? stack[i].path : undefined;
}
