import { Box } from '@mui/material'
import type { PinColor } from '../../types/pin'


type ThumbtackIconProps = {
  color: PinColor
  size?: number
  ghost?: boolean
}

/** Toolbar / picker için CSS thumbtack (harita marker DOM’undan bağımsız) */
export function ThumbtackIcon({
  color,
  size = 44,
  ghost = false,
}: ThumbtackIconProps) {
  const scale = size / 48

  return (
    <Box
      aria-hidden
      className={ghost ? 'thumbtack thumbtack--ui thumbtack--ghost' : 'thumbtack thumbtack--ui'}
      sx={{
        width: size,
        height: size,
        position: 'relative',
        overflow: 'visible',
        pointerEvents: 'none',
        ['--pin' as string]: color.mid,
        ['--pin-light' as string]: color.light,
        ['--pin-deep' as string]: color.deep,
        ['--pin-shadow' as string]: color.shadow,
        ['--pin-scale' as string]: String(scale),
      }}
    >
      <div className="thumbtack-scaler">
        <div className="thumbtack-shadow" />
        <div className="thumbtack-glow" />
        <div className="thumbtack-figure">
          <div className="thumbtack-needle" />
          <div className="thumbtack-base">
            <span className="thumbtack-base-edge" />
            <span className="thumbtack-base-face" />
            <span className="thumbtack-base-gloss" />
          </div>
          <div className="thumbtack-stem">
            <span className="thumbtack-stem-shine" />
          </div>
          <div className="thumbtack-head">
            <span className="thumbtack-head-edge" />
            <span className="thumbtack-head-face" />
            <span className="thumbtack-head-gloss" />
          </div>
        </div>
      </div>
    </Box>
  )
}
