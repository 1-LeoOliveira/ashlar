// Desenhos técnicos em linha, gerados por código. pathLength=1 permite traçá-los na animação
const L = (d, c = '') => `<path pathLength="1" ${c ? `class="${c}"` : ''} d="${d}"/>`
const O = (x, y, r, c = '') => `<circle pathLength="1" ${c ? `class="${c}"` : ''} cx="${x}" cy="${y}" r="${r}"/>`
const svg = (w, h, c, cls = 'desenho') => `<svg class="${cls}" viewBox="0 0 ${w} ${h}" aria-hidden="true">${c}</svg>`

// Linhas de prancha ao fundo do significado: mira e planta em perspectiva plana
export const prancha = () => svg(520, 640, L('M306 236V404M268 320H344', 'm') + L('M372 20V620M404 0V640M440 60V580M500 0V640M372 80H520M360 140H490M386 200H520M360 260H520M372 330H520M360 400H500M386 470H520M360 540H520') + L('M404 80H500V260H440V200H404ZM372 330H440V470H372ZM440 400H500V540H440Z', 'f') + L('M404 140L440 200M440 260L500 330M372 470L440 540', 'f'), 'prancha')

export const pilares = [
  // Precisão: mira; planejamento: calendário; responsabilidade: escudo; solidez: edifícios
  svg(48, 48, O(24, 24, 15) + O(24, 24, 7) + L('M24 3V17M24 31V45M3 24H17M31 24H45') + O(24, 24, .8)),
  svg(48, 48, L('M6 10H42V42H6ZM6 19H42M15 5V14M33 5V14') + L('M14 26H17M22.500 26H25.500M31 26H34M14 34H17M22.500 34H25.500')),
  svg(48, 48, L('M24 4L40 10V23C40 33 33 40.500 24 44C15 40.500 8 33 8 23V10Z') + L('M16.500 24L22 29.500L32 18.500')),
  svg(48, 48, L('M3 43H45M7 43V27H15V43M15 43V13L24 7V43M24 17L33 21V43M33 28H41V43') + L('M19.500 17V20M19.500 25V28M19.500 33V36M28.500 26V29M28.500 34V37')),
]

// Fichas reservadas do portfólio: elevação, planta, perspectiva e corte
const elevacao = (() => {
  let c = L('M20 440H780')
  for (let f = 0; f < 7; f++) { const y = 440 - 52 * (f + 1); c += L(`M170 ${y}H640`); if (f) for (const [x, w] of [[190, 50], [262, 96], [380, 96], [500, 50], [572, 50]]) c += L(`M${x} ${y + 12}H${x + w}V${y + 46}H${x}Z`, f % 2 && w > 60 ? 't' : 'f') }
  return svg(800, 520, c + L('M170 440V76H640V440') + L('M200 76V56H470V76') + L('M120 440V76M112 440H128M112 76H128', 't') + L('M60 440V400M46 372A20 20 0 1 1 74 372A20 20 0 1 1 46 372M716 440V390M700 360A22 22 0 1 1 732 360A22 22 0 1 1 700 360', 'f'), 'reserva')
})()
const perspectiva = (() => {
  let c = L('M40 470L330 500L640 452') + L('M330 500V80M90 474V190M600 458V168')
  for (let i = 0; i <= 6; i++) { const t = i / 6, a = 474 + (190 - 474) * t, b = 500 + (80 - 500) * t, d = 458 + (168 - 458) * t; c += L(`M90 ${a.toFixed(1)}L330 ${b.toFixed(1)}L600 ${d.toFixed(1)}`, i % 2 ? '' : 't') }
  for (const t of [.25, .5, .75]) c += L(`M${90 + 240 * t} ${474 + 26 * t}V${190 - 110 * t}M${330 + 270 * t} ${500 - 42 * t}V${80 + 88 * t}`, 'f')
  return svg(680, 560, c + L('M330 80L20 224M330 80L670 190', 'f'), 'reserva')
})()
const corte = svg(860, 520, L('M30 380H250M610 380H830') + L('M250 80H610V460H250Z') + L('M250 150H610M250 220H610M250 290H610M250 380H610') + L('M262 460V80M598 460V80M430 80V460', 'f') + L('M300 380L330 380L330 365L345 365L345 350L360 350L360 335L375 335L375 320L390 320L390 305L405 305L405 290', 't') + L('M250 460V490H300V460M405 460V490H455V460M560 460V490H610V460') + L('M50 380L36 396M90 380L76 396M130 380L116 396M170 380L156 396M210 380L196 396M650 380L636 396M690 380L676 396M730 380L716 396M770 380L756 396M810 380L796 396', 'f') + L('M680 80V380M672 80H688M672 150H688M672 220H688M672 290H688M672 380H688', 't'), 'reserva')
export const reservados = [elevacao, perspectiva, corte]
