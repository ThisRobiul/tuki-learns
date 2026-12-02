import { describe, expect, it } from 'vitest';
import { requestNavigation, type NavigationRequest } from './navigation';
import { createRouteHistory, type RouteHistoryPort } from './routeHistory';

function browserHistory(options: { nativePosition?: boolean; initial?: string[] } = {}) {
  const entries = (options.initial ?? ['/home']).map((path) => ({ path, state: null as unknown }));
  let cursor = entries.length - 1;
  let rendered = entries[cursor].path;
  let dirty = false;
  let serial = 0;
  const queued: number[] = [];
  const prompts: NavigationRequest[] = [];
  const commits: string[] = [];
  const target = new EventTarget();
  target.addEventListener('tuki:navigate', (event) => {
    if (!dirty) return;
    event.preventDefault();
    prompts.push((event as CustomEvent<NavigationRequest>).detail);
  });
  const port: RouteHistoryPort = {
    read: () => ({
      ...entries[cursor],
      length: entries.length,
      position: options.nativePosition ? cursor : undefined,
    }),
    push: (path, state) => {
      entries.splice(cursor + 1, entries.length, { path, state });
      cursor++;
    },
    replace: (path, state) => {
      entries[cursor] = { path, state };
    },
    go: (delta) => {
      queued.push(delta);
    },
  };
  const controller = createRouteHistory(
    port,
    (path, proceed) => requestNavigation(path, proceed, target),
    (path) => {
      rendered = path;
      commits.push(path);
    },
    () => `key-${serial++}`,
  );
  const observe = () => {
    controller.observe();
    controller.observe();
  };
  const traverse = (delta: number) => {
    const next = cursor + delta;
    if (next >= 0 && next < entries.length && next !== cursor) {
      cursor = next;
      observe();
    }
  };
  return {
    controller,
    port,
    prompts,
    commits,
    paths: () => entries.map((entry) => entry.path),
    cursor: () => cursor,
    rendered: () => rendered,
    dirty: (value = true) => {
      dirty = value;
    },
    traverse,
    flush: () => {
      let count = 0;
      while (queued.length) {
        if (++count > 30) throw new Error('History restoration did not settle');
        traverse(queued.shift()!);
      }
    },
    manual: (path: string, replace = false) => {
      if (replace) entries[cursor] = { path, state: null };
      else port.push(path, null);
      observe();
    },
  };
}

function openDrawing(browser: ReturnType<typeof browserHistory>) {
  browser.controller.navigate('/games');
  browser.controller.navigate('/drawing');
  browser.dirty();
}

describe('route history with deferred studio navigation', () => {
  it('lets a same-page click close navigation UI without asking to discard the drawing', () => {
    const browser = browserHistory();
    openDrawing(browser);
    browser.controller.navigate('/drawing');
    expect(browser.commits.at(-1)).toBe('/drawing');
    expect(browser.commits).toHaveLength(3);
    expect(browser.prompts).toHaveLength(0);
    expect(browser.paths()).toEqual(['/home', '/games', '/drawing']);
    browser.traverse(-1);
    expect(browser.prompts).toHaveLength(1);
    browser.flush();
    expect(browser.rendered()).toBe('/drawing');
  });

  it('keeps normal navigation and Back/Forward on the existing entries', () => {
    const browser = browserHistory();
    browser.controller.navigate('/games');
    browser.controller.navigate('/drawing');
    browser.traverse(-1);
    expect(browser.rendered()).toBe('/games');
    browser.traverse(1);
    expect(browser.rendered()).toBe('/drawing');
    expect(browser.paths()).toEqual(['/home', '/games', '/drawing']);
    expect(browser.commits).toEqual(['/games', '/drawing', '/games', '/drawing']);
  });

  it('preserves the full stack after repeated canceled Back actions', () => {
    const browser = browserHistory();
    openDrawing(browser);
    for (let attempt = 0; attempt < 3; attempt++) {
      browser.traverse(-1);
      expect(browser.rendered()).toBe('/drawing');
      browser.flush();
      expect(browser.cursor()).toBe(2);
      expect(browser.paths()).toEqual(['/home', '/games', '/drawing']);
    }
    expect(browser.prompts).toHaveLength(3);
  });

  it.each([false, true])(
    'replays a confirmed Back exactly once (restored first: %s)',
    (restoredFirst) => {
      const browser = browserHistory();
      openDrawing(browser);
      browser.traverse(-1);
      if (restoredFirst) browser.flush();
      browser.dirty(false);
      browser.prompts[0].proceed();
      browser.prompts[0].proceed();
      browser.flush();
      expect(browser.rendered()).toBe('/games');
      expect(browser.cursor()).toBe(1);
      expect(browser.paths()).toEqual(['/home', '/games', '/drawing']);
      expect(browser.commits).toEqual(['/games', '/drawing', '/games']);
      browser.traverse(1);
      expect(browser.rendered()).toBe('/drawing');
    },
  );

  it('keeps the visible prompt usable when Forward returns to the drawing during restoration', () => {
    const browser = browserHistory();
    openDrawing(browser);
    browser.traverse(-1);
    browser.traverse(1);
    browser.flush();
    expect(browser.prompts).toHaveLength(1);
    browser.dirty(false);
    browser.prompts[0].proceed();
    browser.flush();
    expect(browser.rendered()).toBe('/games');
  });

  it('restores a canceled Forward and later traverses to the confirmed forward entry', () => {
    const browser = browserHistory();
    browser.controller.navigate('/games');
    browser.controller.navigate('/drawing');
    browser.controller.navigate('/about');
    browser.traverse(-1);
    browser.dirty();
    browser.traverse(1);
    browser.flush();
    expect(browser.cursor()).toBe(2);
    expect(browser.rendered()).toBe('/drawing');
    expect(browser.paths()).toEqual(['/home', '/games', '/drawing', '/about']);
    browser.dirty(false);
    browser.prompts[0].proceed();
    browser.flush();
    expect(browser.cursor()).toBe(3);
    expect(browser.rendered()).toBe('/about');
  });

  it('restores a multi-entry Back without rewriting any skipped pages', () => {
    const browser = browserHistory();
    openDrawing(browser);
    browser.traverse(-2);
    browser.flush();
    expect(browser.cursor()).toBe(2);
    expect(browser.paths()).toEqual(['/home', '/games', '/drawing']);
    browser.dirty(false);
    browser.prompts[0].proceed();
    browser.flush();
    expect(browser.rendered()).toBe('/home');
    expect(browser.cursor()).toBe(0);
  });

  it('supersedes an older prompt and pushes a confirmed in-app destination once', () => {
    const browser = browserHistory();
    openDrawing(browser);
    browser.traverse(-1);
    browser.controller.navigate('/about');
    browser.prompts[0].proceed();
    browser.flush();
    expect(browser.rendered()).toBe('/drawing');
    browser.dirty(false);
    browser.prompts[1].proceed();
    browser.prompts[1].proceed();
    expect(browser.rendered()).toBe('/about');
    expect(browser.paths()).toEqual(['/home', '/games', '/drawing', '/about']);
  });

  it('handles a manually appended hash without overwriting the current drawing entry', () => {
    const browser = browserHistory();
    openDrawing(browser);
    browser.manual('/stories');
    browser.flush();
    expect(browser.cursor()).toBe(2);
    expect(browser.rendered()).toBe('/drawing');
    expect(browser.paths()).toEqual(['/home', '/games', '/drawing', '/stories']);
    browser.dirty(false);
    browser.prompts[0].proceed();
    browser.flush();
    expect(browser.rendered()).toBe('/stories');
    expect(browser.cursor()).toBe(3);
  });

  it('uses an available native position for manual hashes that replace forward history', () => {
    const browser = browserHistory({ nativePosition: true });
    browser.controller.navigate('/games');
    browser.controller.navigate('/drawing');
    browser.controller.navigate('/about');
    browser.traverse(-1);
    browser.dirty();
    browser.manual('/stories');
    browser.flush();
    expect(browser.cursor()).toBe(2);
    expect(browser.paths()).toEqual(['/home', '/games', '/drawing', '/stories']);
    browser.dirty(false);
    browser.prompts[0].proceed();
    browser.flush();
    expect(browser.rendered()).toBe('/stories');
  });

  it('opens a safe branch for an older unindexed entry instead of rewriting its URL', () => {
    const browser = browserHistory({ initial: ['/home', '/games', '/drawing'] });
    browser.dirty();
    browser.traverse(-1);
    browser.flush();
    expect(browser.rendered()).toBe('/drawing');
    expect(browser.paths()).toEqual(['/home', '/games', '/drawing']);
    browser.dirty(false);
    browser.prompts[0].proceed();
    browser.flush();
    expect(browser.rendered()).toBe('/games');
    expect(browser.paths()[0]).toBe('/home');
  });

  it('never reloads when a manual hash replacement removes the entry at the same index', () => {
    const browser = browserHistory({ nativePosition: true });
    openDrawing(browser);
    browser.manual('/stories', true);
    browser.flush();
    expect(browser.rendered()).toBe('/drawing');
    browser.dirty(false);
    browser.prompts[0].proceed();
    browser.flush();
    expect(browser.rendered()).toBe('/stories');
    expect(browser.cursor()).toBe(2);
  });
});
