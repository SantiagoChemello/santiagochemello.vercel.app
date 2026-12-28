export type Season = 'normal' | 'halloween' | 'christmas'

const SEASONS: Season[] = ['normal', 'halloween', 'christmas']

/**
 * Halloween week, and Christmas from December 8 until Three Kings, as in Uruguay.
 * Add ?season=halloween (or christmas, or normal) to the address to preview one.
 */
export function currentSeason(date = new Date()): Season {
  const asked = new URLSearchParams(window.location.search).get('season')
  const match = SEASONS.find((s) => s === asked)
  if (match) return match
  const day = (date.getMonth() + 1) * 100 + date.getDate()
  if (day >= 1024 && day <= 1031) return 'halloween'
  return day >= 1208 || day <= 106 ? 'christmas' : 'normal'
}
