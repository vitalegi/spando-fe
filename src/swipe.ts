/** Spostamento minimo, in pixel, perche' un movimento orizzontale valga come swipe. */
export const SWIPE_MIN_DISTANCE = 50
/** Quanto il movimento deve essere piu' orizzontale che verticale (altrimenti e' uno scorrimento della pagina). */
export const SWIPE_DOMINANCE = 1.5

/**
 * Esito di un tocco trascinato di (dx, dy) pixel: swipe verso sinistra = `next`, verso destra = `previous`,
 * altrimenti `null` (movimento corto o piu' verticale che orizzontale).
 */
export function swipeDirection(dx: number, dy: number): 'next' | 'previous' | null {
  if (Math.abs(dx) < SWIPE_MIN_DISTANCE) return null
  if (Math.abs(dx) < Math.abs(dy) * SWIPE_DOMINANCE) return null
  return dx < 0 ? 'next' : 'previous'
}
