// (task WL1) Ask again for what a place is made of: one file that fails once (a dropped connection, a busy machine) must not cost
// the place it belongs to. `f` is called up to `tries` times, a little longer apart each time; the last failure is the caller's.
export async function again<T>(f: () => Promise<T>, tries = 4, wait = 350): Promise<T> {
  for (let i = 1; ; i++) { try { return await f(); } catch (e) { if (i >= tries) throw e; await new Promise(r => setTimeout(r, wait * i * i)); } }
}
