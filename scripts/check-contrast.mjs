// Verifica el contraste (WCAG 2.2) de los tokens de color en CADA tema.
// Uso: npm run contrast
//
// Lee los colores directamente de src/styles/index.css: si cambias un token,
// esta revisión usa el valor nuevo sin tocar nada aquí.
// Termina con error (código 1) si alguna combinación no cumple, igual que un test.

import { readFile } from 'node:fs/promises'

const css = await readFile('src/styles/index.css', 'utf8')

/** Extrae { nombre: '#hex' } de los "--color-x: #hex" dentro de un bloque de CSS. */
function readTokens(block) {
  const tokens = {}
  for (const [, name, hex] of block.matchAll(/--color-([\w-]+):\s*(#[0-9a-f]{6})/gi)) {
    tokens[name] = hex
  }
  return tokens
}

// Bloque @theme (modo claro) y bloque [data-theme='dark'] (modo oscuro).
// Se corta cada bloque en su primera "}" de cierre al inicio de línea.
const blockAfter = (marker) => {
  const start = css.indexOf(marker)
  if (start === -1) throw new Error(`No se encontró "${marker}" en index.css`)
  return css.slice(start, css.indexOf('\n}', start))
}
const light = readTokens(blockAfter('@theme {'))
const dark = readTokens(blockAfter("[data-theme='dark'] {"))
const foro = readTokens(blockAfter("[data-brand='foro'] {"))
const foroDark = readTokens(blockAfter("[data-brand='foro'][data-theme='dark'] {"))

// Igual que la cascada de CSS: cada bloque posterior sobrescribe al anterior
const themes = {
  'cafetería claro': light,
  'cafetería oscuro': { ...light, ...dark },
  'Foro claro': { ...light, ...foro },
  'Foro oscuro': { ...light, ...dark, ...foro, ...foroDark },
}

// ---------- Fórmulas de WCAG ----------
const toRgb = (hex) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16))

function luminance(hex) {
  const [r, g, b] = toRgb(hex).map((value) => {
    const c = value / 255
    return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4
  })
  return 0.2126 * r + 0.7152 * g + 0.0722 * b
}

function contrast(a, b) {
  const [light, dark] = [luminance(a), luminance(b)].sort((x, y) => y - x)
  return (light + 0.05) / (dark + 0.05)
}

/** Color resultante de poner `top` con cierta opacidad sobre `bottom` (p. ej. bg-page-alt/60). */
function blend(top, bottom, alpha) {
  const [t, b] = [toRgb(top), toRgb(bottom)]
  return '#' + t.map((v, i) => Math.round(v * alpha + b[i] * (1 - alpha)).toString(16).padStart(2, '0')).join('')
}

// ---------- Combinaciones que existen en la página ----------
// 4.5 = texto normal (WCAG AA). 3 = componentes de interfaz y anillo de foco.
const TEXT = 4.5
const UI = 3

function pairsFor(t) {
  const band = blend(t['page-alt'], t.page, 0.6) // las secciones usan bg-page-alt/60
  const backgrounds = { page: t.page, banda: band, surface: t.surface, 'surface-raised': t['surface-raised'] }

  const pairs = []
  for (const [bgName, bg] of Object.entries(backgrounds)) {
    pairs.push([`ink sobre ${bgName}`, t.ink, bg, TEXT])
    pairs.push([`heading sobre ${bgName}`, t.heading, bg, TEXT])
    pairs.push([`accent sobre ${bgName}`, t.accent, bg, TEXT])
  }
  pairs.push(
    ['ink sobre muted', t.ink, t.muted, TEXT],
    ['on-action sobre action', t['on-action'], t.action, TEXT],
    ['on-action sobre action-hover', t['on-action'], t['action-hover'], TEXT],
    ['on-strong sobre strong', t['on-strong'], t.strong, TEXT],
    ['on-inverse sobre inverse', t['on-inverse'], t.inverse, TEXT],
    ['on-inverse-soft sobre inverse', t['on-inverse-soft'], t.inverse, TEXT],
    ['on-inverse-muted sobre inverse', t['on-inverse-muted'], t.inverse, TEXT],
    ['on-inverse-soft sobre inverse-deep', t['on-inverse-soft'], t['inverse-deep'], TEXT],
    ['heading sobre muted (botones del panel)', t.heading, t.muted, TEXT],
    ['on-inverse-soft sobre marca de agua (8 %)', t['on-inverse-soft'], blend(t['on-inverse'], t.inverse, 0.08), TEXT],
    ['on-inverse sobre inverse-deep', t['on-inverse'], t['inverse-deep'], TEXT],
    ['borde de campo (heading/70) sobre surface', blend(t.heading, t.surface, 0.7), t.surface, UI],
    ['ícono en botón (accent) sobre muted', t.accent, t.muted, UI],
    ['anillo de foco (accent) sobre page', t.accent, t.page, UI],
    ['punto "abierto" (success) sobre surface', t.success, t.surface, UI],
    ['borde de botón secundario (heading) sobre page', t.heading, t.page, UI],
    // Interruptor de casas: ficha con el color de cada marca, y la casa NO elegida sobre surface
    ['interruptor: crema sobre ficha borgoña', t['brand-cafe-ink'], t['brand-cafe'], TEXT],
    ['interruptor: blanco papel sobre ficha negra', t['brand-foro-ink'], t['brand-foro'], TEXT],
  )
  return pairs
}

// ---------- Reporte ----------
let failures = 0
for (const [themeName, tokens] of Object.entries(themes)) {
  console.log(`\nTema ${themeName}`)
  for (const [label, fg, bg, minimum] of pairsFor(tokens)) {
    const ratio = contrast(fg, bg)
    const ok = ratio >= minimum
    if (!ok) failures++
    console.log(`  ${ok ? '✓' : '✗'} ${label.padEnd(48)} ${ratio.toFixed(2).padStart(5)}:1  (mín. ${minimum})`)
  }
}

if (failures > 0) {
  console.error(`\n${failures} combinación(es) no cumplen el contraste mínimo.`)
  process.exit(1)
}
console.log('\nTodas las combinaciones cumplen WCAG AA.')
