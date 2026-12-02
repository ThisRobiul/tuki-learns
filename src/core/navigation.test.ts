import { describe, expect, it, vi } from 'vitest';
import { requestNavigation, type NavigationRequest } from './navigation';

describe('unsaved-work navigation boundary', () => {
  it('leaves the activity mounted until a studio explicitly continues', () => {
    const target = new EventTarget();
    const commit = vi.fn();
    let pending: NavigationRequest | undefined;
    target.addEventListener('tuki:navigate', (event) => {
      event.preventDefault();
      pending = (event as CustomEvent<NavigationRequest>).detail;
    });
    expect(requestNavigation('/home', commit, target)).toBe(false);
    expect(commit).not.toHaveBeenCalled();
    expect(pending?.path).toBe('/home');
    pending?.proceed();
    pending?.proceed();
    expect(commit).toHaveBeenCalledOnce();
  });
  it('navigates once when no dirty activity needs a decision', () => {
    const commit = vi.fn();
    expect(requestNavigation('/games', commit, new EventTarget())).toBe(true);
    expect(commit).toHaveBeenCalledOnce();
  });
});
