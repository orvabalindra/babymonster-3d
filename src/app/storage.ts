// Storage can throw (private mode, blocked cookies), so every access is guarded.
export function readFlag(store: 'local' | 'session', key: string) {
  try {
    return (store === 'local' ? localStorage : sessionStorage).getItem(key) === '1'
  } catch {
    return false
  }
}

export function writeFlag(store: 'local' | 'session', key: string, value: boolean) {
  try {
    ;(store === 'local' ? localStorage : sessionStorage).setItem(key, value ? '1' : '0')
  } catch {
    /* preference is simply not remembered */
  }
}
