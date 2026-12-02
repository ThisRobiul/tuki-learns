interface Position {
  session: string;
  index: number;
  key: string;
  path: string;
}

export interface RouteLocation {
  path: string;
  state: unknown;
  length: number;
  /** The Navigation API can identify entries created by manual hash changes too. */
  position?: number;
}

export interface RouteHistoryPort {
  read(): RouteLocation;
  push(path: string, state: unknown): void;
  replace(path: string, state: unknown): void;
  go(delta: number): void;
}

type Request = (path: string, proceed: () => void) => boolean;
type Intent = { target?: Position; path: string; allowed: boolean };
const stateKey = '__tukiRouteHistory';

function positionFrom(state: unknown, path: string): Position | undefined {
  if (!state || typeof state !== 'object') return;
  const value = (state as Record<string, unknown>)[stateKey];
  if (!value || typeof value !== 'object') return;
  const position = value as Partial<Position>;
  if (
    typeof position.session === 'string' &&
    typeof position.key === 'string' &&
    typeof position.index === 'number' &&
    Number.isSafeInteger(position.index) &&
    position.index >= 0 &&
    position.path === path
  )
    return position as Position;
}

function stateWith(state: unknown, position: Position) {
  return {
    ...(state && typeof state === 'object' ? state : {}),
    [stateKey]: position,
  };
}

function sameEntry(a: Position, b: Position) {
  return a.session === b.session && a.key === b.key && a.path === b.path;
}

/** The DOM adapter supplies history effects; all route/confirmation decisions live here. */
export function createRouteHistory(
  port: RouteHistoryPort,
  request: Request,
  commit: (path: string) => void,
  newKey: () => string = () => crypto.randomUUID(),
) {
  const initial = port.read();
  const existing = positionFrom(initial.state, initial.path);
  let active: Position = {
    session: existing?.session ?? newKey(),
    index: initial.position ?? existing?.index ?? 0,
    key: existing?.key ?? newKey(),
    path: initial.path,
  };
  port.replace(active.path, stateWith(initial.state, active));
  let observed = active;
  let lastLength = initial.length;
  let latest: Intent | undefined;
  let restoring = false;
  let replay: { intent: Intent; target: Position } | undefined;
  let disposed = false;

  function readPosition() {
    const location = port.read();
    const saved = positionFrom(location.state, location.path);
    let next = saved;
    if (!saved || saved.session !== active.session) {
      // An increased length identifies a newly appended manual hash in browsers
      // without the Navigation API. An older unindexed entry is a new boundary.
      const knownIndex =
        location.position ?? (location.length > lastLength ? active.index + 1 : undefined);
      next = {
        session: knownIndex === undefined ? newKey() : active.session,
        index: knownIndex ?? 0,
        key: newKey(),
        path: location.path,
      };
      port.replace(next.path, stateWith(location.state, next));
    }
    lastLength = location.length;
    return next!;
  }

  function finish(next: Position) {
    active = next;
    observed = next;
    latest = undefined;
    restoring = false;
    replay = undefined;
    commit(next.path);
  }

  function push(path: string) {
    const next = { session: active.session, index: active.index + 1, key: newKey(), path };
    port.push(path, stateWith(null, next));
    lastLength = port.read().length;
    return next;
  }

  function run(intent: Intent) {
    if (disposed || latest !== intent || !intent.allowed || restoring || replay) return;
    if (!intent.target) {
      finish(push(intent.path));
      return;
    }
    if (sameEntry(observed, intent.target)) {
      finish(intent.target);
      return;
    }
    const delta = intent.target.index - observed.index;
    if (delta === 0) {
      // A manual replace can remove the old entry at this index. Never reload
      // the page with go(0); the confirmed destination becomes a new entry.
      finish(push(intent.path));
      return;
    }
    replay = { intent, target: intent.target };
    port.go(delta);
  }

  function ask(path: string, target?: Position) {
    const intent: Intent = { path, target, allowed: false };
    latest = intent;
    let dispatching = true;
    let used = false;
    request(path, () => {
      if (disposed || used || latest !== intent) return;
      used = true;
      intent.allowed = true;
      if (!dispatching) run(intent);
    });
    dispatching = false;
    return intent;
  }

  function restore(from: Position) {
    if (from.session !== active.session || from.index === active.index) {
      // Classic History cannot locate an older unindexed entry. Preserve its URL
      // and the mounted work by opening a fresh branch, never rewriting that URL.
      const previousPath = active.path;
      active = from;
      active = push(previousPath);
      observed = active;
      restoring = false;
      return;
    }
    restoring = true;
    port.go(active.index - from.index);
  }

  return {
    navigate(path: string) {
      if (disposed) return;
      if (path === active.path) {
        // Close navigation UI without dispatching a leave/discard request or
        // replacing the mounted activity and its unsaved work.
        commit(path);
        return;
      }
      const intent = ask(path);
      run(intent);
    },
    observe() {
      if (disposed) return;
      const next = readPosition();
      // A traversal commonly emits both popstate and hashchange.
      if (sameEntry(next, observed)) return;
      observed = next;
      if (restoring && sameEntry(next, active)) {
        restoring = false;
        if (latest) run(latest);
        return;
      }
      if (replay && sameEntry(next, replay.target)) {
        const completed = replay;
        replay = undefined;
        if (latest === completed.intent) finish(next);
        else if (latest?.allowed) {
          active = next;
          run(latest);
        } else restore(next);
        return;
      }
      if (sameEntry(next, active)) return;
      if (next.path === active.path && !restoring && !replay) {
        active = next;
        return;
      }
      const intent = ask(next.path, next);
      if (intent.allowed && !restoring && !replay) finish(next);
      else restore(next);
    },
    dispose() {
      disposed = true;
      latest = undefined;
    },
  };
}
