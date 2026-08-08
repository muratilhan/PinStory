import type { PinColor } from '../types/pin'

export function applyPinColor(el: HTMLElement, color: PinColor) {
  el.style.setProperty('--pin', color.mid)
  el.style.setProperty('--pin-light', color.light)
  el.style.setProperty('--pin-deep', color.deep)
  el.style.setProperty('--pin-shadow', color.shadow)
}

export function createThumbtackElement(color: PinColor) {
  const root = document.createElement('div')
  root.className = 'thumbtack'
  applyPinColor(root, color)
  root.innerHTML = `
    <div class="thumbtack-scaler">
      <div class="thumbtack-shadow"></div>
      <div class="thumbtack-glow" aria-hidden="true"></div>
      <div class="thumbtack-figure">
        <div class="thumbtack-needle"></div>
        <div class="thumbtack-base">
          <span class="thumbtack-base-edge"></span>
          <span class="thumbtack-base-face"></span>
          <span class="thumbtack-base-gloss"></span>
        </div>
        <div class="thumbtack-stem">
          <span class="thumbtack-stem-shine"></span>
        </div>
        <div class="thumbtack-head">
          <span class="thumbtack-head-edge"></span>
          <span class="thumbtack-head-face"></span>
          <span class="thumbtack-head-gloss"></span>
        </div>
      </div>
    </div>
  `
  return root
}
