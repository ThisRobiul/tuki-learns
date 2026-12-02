/** A single pointer owns a stroke; its settings cannot change underneath a second touch. */
export interface PointerInput {
  pointerId: number;
  button: number;
  isPrimary: boolean;
}
export class StrokeSession<T> {
  private current: { pointerId: number; settings: T } | null = null;
  begin(event: PointerInput, settings: T): boolean {
    if (this.current || !event.isPrimary || event.button !== 0) return false;
    this.current = { pointerId: event.pointerId, settings };
    return true;
  }
  get(pointerId?: number): Readonly<{ pointerId: number; settings: T }> | null {
    return this.current && (pointerId === undefined || pointerId === this.current.pointerId)
      ? this.current
      : null;
  }
  end(pointerId?: number) {
    const current = this.get(pointerId);
    if (current) this.current = null;
    return current;
  }
}
/** Invalidating an image decode prevents delayed callbacks from replacing newer work. */
export class ArtworkLoadIntent {
  private serial = 0;
  private open = false;
  begin() {
    this.open = true;
    return ++this.serial;
  }
  cancel() {
    this.open = false;
    this.serial++;
  }
  accepts(serial: number) {
    return this.open && this.serial === serial;
  }
  finish(serial: number) {
    if (!this.accepts(serial)) return false;
    this.open = false;
    return true;
  }
}
