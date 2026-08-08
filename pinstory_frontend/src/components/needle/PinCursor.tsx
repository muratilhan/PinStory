import type { Ref } from 'react'
import type { PinCursorState } from '../../types/pin'


type PinCursorProps = {
  cursorRef: Ref<HTMLDivElement>
  cursor: PinCursorState
}

export function PinCursor({ cursorRef, cursor }: PinCursorProps) {
  return (
    <div
      ref={cursorRef}
      className={`pin-cursor${cursor.blocked ? ' is-blocked' : ''}`}
      style={{ left: cursor.x, top: cursor.y }}
      aria-hidden="true"
    />
  )
}
