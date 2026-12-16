type Snapshot = Map<string, unknown>
const clone = <T,>(value: T): T => structuredClone(value)
export const historyKey = (value: unknown): string => JSON.stringify(value, (_key, item) =>
  item instanceof Map ? { $map: Array.from(item) } : item instanceof Set ? { $set: Array.from(item) } : item)

/** Document data only: no DOM nodes, network effects or regenerated random tasks. */
export class WorksheetHistory {
  private present: Snapshot = new Map()
  private initial: Snapshot = new Map()
  private past: Snapshot[] = []
  private future: Snapshot[] = []
  private pending: Snapshot | null = null
  private restorers = new Map<string, (value: never) => void>()
  restoring = false
  onChange = () => {}
  constructor(private limit = 50) {}
  get canUndo() { return !!this.pending || this.past.length > 0 }
  get canRedo() { return !this.pending && this.future.length > 0 }
  get undoCount() { return this.past.length + (this.pending ? 1 : 0) }
  attach<T>(key: string, value: T, restore: (value: T) => void) {
    if (!this.initial.has(key)) this.initial.set(key, clone(value))
    this.restorers.set(key, restore as (value: never) => void)
    if (this.present.has(key)) {
      if (historyKey(value) !== historyKey(this.present.get(key))) restore(clone(this.present.get(key)) as T)
    } else {
      this.present.set(key, clone(value))
      // A later-mounted preview still has a well-defined blank baseline.
      for (const snapshot of [...this.past, ...this.future, ...(this.pending ? [this.pending] : [])]) snapshot.set(key, clone(value))
    }
    return () => { this.restorers.delete(key) }
  }
  observe<T>(key: string, value: T) {
    if (this.restoring || historyKey(this.present.get(key)) === historyKey(value)) return false
    if (!this.present.has(key)) return false
    if (!this.pending) this.pending = clone(this.present)
    this.present.set(key, clone(value))
    this.future = []
    this.onChange()
    return true
  }
  commit() {
    if (!this.pending) return
    if (historyKey(this.pending) !== historyKey(this.present)) this.past.push(this.pending)
    this.pending = null
    this.past = this.past.slice(-this.limit)
    this.onChange()
  }
  private restore(snapshot: Snapshot) {
    this.restoring = true
    this.present = clone(snapshot)
    this.restorers.forEach((restore, key) => { if (snapshot.has(key)) restore(clone(snapshot.get(key)) as never) })
    this.onChange()
  }
  snapshot(): Snapshot { return clone(this.present) }
  load(snapshot: Snapshot) {
    this.pending = null; this.past = []; this.future = []
    this.restore(new Map([...Array.from(clone(this.initial)), ...Array.from(clone(snapshot))]))
  }
  reset() { this.load(this.initial) }
  finishRestore() { this.restoring = false }
  undo() {
    this.commit()
    const previous = this.past.pop()
    if (!previous) return false
    this.future.push(clone(this.present))
    this.restore(previous)
    return true
  }
  redo() {
    if (this.pending) return false
    const next = this.future.pop()
    if (!next) return false
    this.past.push(clone(this.present))
    this.restore(next)
    return true
  }
}
