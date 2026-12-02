export interface NavigationRequest {
  path: string;
  proceed: () => void;
}

/** Studios may defer a route change while the child saves their current work. */
export function requestNavigation(path: string, action: () => void, target: EventTarget = window) {
  let completed = false;
  const proceed = () => {
    if (!completed) {
      completed = true;
      action();
    }
  };
  const accepted = target.dispatchEvent(
    new CustomEvent<NavigationRequest>('tuki:navigate', {
      cancelable: true,
      detail: { path, proceed },
    }),
  );
  if (accepted) proceed();
  return accepted;
}
