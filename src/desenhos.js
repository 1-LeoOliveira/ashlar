// Desenhos técnicos em linha, gerados por código. pathLength=1 permite traçá-los na animação
const L = (d, c = '') => `<path pathLength="1" ${c ? `class="${c}"` : ''} d="${d}"/>`
const O = (x, y, r, c = '') => `<circle pathLength="1" ${c ? `class="${c}"` : ''} cx="${x}" cy="${y}" r="${r}"/>`
const svg = (w, h, c, cls = 'desenho') => `<svg class="${cls}" viewBox="0 0 ${w} ${h}" aria-hidden="true">${c}</svg>`

// Faixa em meandro, o padrão que cruza o A do logotipo
export const meandro = () => {
  let d = 'M0 56', n = 34
  for (let i = 0; i < n; i++) { const x = i * 60; d += `H${x + 6}V8H${x + 50}V42H${x + 22}V24H${x + 36}V32H${x + 30}V24H${x + 22}V42H${x + 50}V56` }
  return `<svg class="meandro" viewBox="0 0 ${n * 60} 64" preserveAspectRatio="xMinYMid slice" aria-hidden="true">${L(d + `H${n * 60}`)}</svg>`
}

export const pilares = [
  // Precisão: junta entre blocos, com mira e cotas
  svg(280, 200, L('M10 60H270M10 120H270M10 180H270') + L('M96 60V120M206 60V120M52 120V180M150 120V180M240 120V180') + L('M10 24H96M10 16V32M96 16V32', 't') + L('M150 86V154M116 120H184', 't') + O(150, 120, 20, 't')),
  // Planejamento: malha de eixos e planta
  svg(280, 200, L('M50 30V186M120 30V186M190 30V186M260 30V186', 'f') + L('M30 56H272M30 112H272M30 168H272', 'f') + O(50, 18, 11, 't') + O(120, 18, 11, 't') + O(190, 18, 11, 't') + O(260, 18, 11, 't') + O(18, 56, 11, 't') + O(18, 112, 11, 't') + O(18, 168, 11, 't') + L('M50 56H260V168H156M126 168H50V56M120 56V96M120 124V168M190 112H260M190 112V136') + L('M126 168A30 30 0 0 1 156 138V168')),
  // Responsabilidade: o prumo que confere a parede
  svg(280, 200, L('M70 12V188M110 12V188M70 12H110') + L('M70 44H110M70 76H110M70 108H110M70 140H110M70 172H110M90 12V44M90 76V108M90 140V172') + L('M30 188H264') + L('M110 22H160V142', 't') + L('M150 142H170L166 162L160 176L154 162Z', 't') + L('M110 92H160M116 88L110 92L116 96M154 88L160 92L154 96', 'f')),
  // Solidez: sapata em corte, armadura e solo
  svg(280, 200, L('M20 66H116M164 66H260') + L('M116 10V104L70 132V164H210V132L164 104V10') + L('M126 10V154M154 10V154M82 154H198', 't') + L('M126 30H154M126 50H154M126 70H154M126 90H154M126 110H154M126 130H154', 't') + L('M30 66L18 80M52 66L40 80M74 66L62 80M96 66L84 80M184 66L172 80M206 66L194 80M228 66L216 80M250 66L238 80', 'f') + L('M56 164H224V176H56Z')),
]

// Fichas reservadas do portfólio: elevação, planta, perspectiva e corte
const elevacao = (() => {
  let c = L('M20 440H780')
  for (let f = 0; f < 7; f++) { const y = 440 - 52 * (f + 1); c += L(`M170 ${y}H640`); if (f) for (const [x, w] of [[190, 50], [262, 96], [380, 96], [500, 50], [572, 50]]) c += L(`M${x} ${y + 12}H${x + w}V${y + 46}H${x}Z`, f % 2 && w > 60 ? 't' : 'f') }
  return svg(800, 520, c + L('M170 440V76H640V440') + L('M200 76V56H470V76') + L('M120 440V76M112 440H128M112 76H128', 't') + L('M60 440V400M46 372A20 20 0 1 1 74 372A20 20 0 1 1 46 372M716 440V390M700 360A22 22 0 1 1 732 360A22 22 0 1 1 700 360', 'f'), 'reserva')
})()
const planta = svg(600, 760, L('M90 90H510V670H90Z') + L('M104 104H496V656H104Z') + L('M104 300H270M320 300H496M300 104V250M300 420V656M104 480H230M280 480H496M400 480V600') + L('M270 300A50 50 0 0 1 320 350V300M230 480A50 50 0 0 0 280 430V480', 't') + L('M90 50H510M90 40V60M510 40V60M50 90V670M40 90H60M40 670H60', 't') + L('M130 130H210V210H130ZM330 540H380V630H330ZM420 130H470V230H420Z', 'f') + L('M300 104V656M104 380H496', 'f') + O(300, 50, 0.1), 'reserva')
const perspectiva = (() => {
  let c = L('M40 470L330 500L640 452') + L('M330 500V80M90 474V190M600 458V168')
  for (let i = 0; i <= 6; i++) { const t = i / 6, a = 474 + (190 - 474) * t, b = 500 + (80 - 500) * t, d = 458 + (168 - 458) * t; c += L(`M90 ${a.toFixed(1)}L330 ${b.toFixed(1)}L600 ${d.toFixed(1)}`, i % 2 ? '' : 't') }
  for (const t of [.25, .5, .75]) c += L(`M${90 + 240 * t} ${474 + 26 * t}V${190 - 110 * t}M${330 + 270 * t} ${500 - 42 * t}V${80 + 88 * t}`, 'f')
  return svg(680, 560, c + L('M330 80L20 224M330 80L670 190', 'f'), 'reserva')
})()
const corte = svg(860, 520, L('M30 380H250M610 380H830') + L('M250 80H610V460H250Z') + L('M250 150H610M250 220H610M250 290H610M250 380H610') + L('M262 460V80M598 460V80M430 80V460', 'f') + L('M300 380L330 380L330 365L345 365L345 350L360 350L360 335L375 335L375 320L390 320L390 305L405 305L405 290', 't') + L('M250 460V490H300V460M405 460V490H455V460M560 460V490H610V460') + L('M50 380L36 396M90 380L76 396M130 380L116 396M170 380L156 396M210 380L196 396M650 380L636 396M690 380L676 396M730 380L716 396M770 380L756 396M810 380L796 396', 'f') + L('M680 80V380M672 80H688M672 150H688M672 220H688M672 290H688M672 380H688', 't'), 'reserva')
export const reservados = [elevacao, planta, perspectiva, corte]
