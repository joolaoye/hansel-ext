// Translate DTCG tokens at build time. Keep aliases live in CSS, including
// the distinct frame and composer roles that currently share a color.
const name = (path: string) => '--' + path.replace(/^space\./, '').replaceAll('.', '-')
const ref = (value: string) => 'var(' + name(value.slice(1, -1)) + ')'

type Length = { value: number; unit: string }
type Color = { hex: string; alpha?: number }
type Shadow = { offsetX: Length; offsetY: Length; blur: Length; spread: Length; color: string | Color }
type Typography = {
  fontWeight: string; fontSize: Length; lineHeight: number; fontFamily: string; letterSpacing: Length
}
type Transition = { duration: Length; delay: Length; timingFunction: string }

const dimension = (v: Length) => v.value + v.unit
function color(v: Color) {
  return v.hex + (v.alpha === undefined ? '' : Math.round(v.alpha * 255).toString(16).padStart(2, '0'))
}
function shadow(v: Shadow) {
  return [v.offsetX, v.offsetY, v.blur, v.spread].map(dimension).join(' ') + ' ' +
    (typeof v.color === 'string' ? ref(v.color) : color(v.color))
}

function format(type: string, value: unknown): string {
  if (typeof value === 'string' && value.startsWith('{')) return ref(value)
  switch (type) {
    case 'dimension':
    case 'duration': return dimension(value as Length)
    case 'color': return color(value as Color)
    case 'fontFamily': return (value as string[]).map(f => f.includes(' ') ? '"' + f + '"' : f).join(', ')
    case 'fontWeight': return String(value)
    case 'typography': {
      const v = value as Typography
      if (v.letterSpacing.value !== 0) throw new Error('Nonzero tracking needs a separate CSS property')
      return [ref(v.fontWeight), dimension(v.fontSize) + '/' + v.lineHeight, ref(v.fontFamily)].join(' ')
    }
    case 'shadow': return (Array.isArray(value) ? value : [value]).map(shadow).join(', ')
    case 'cubicBezier': return 'cubic-bezier(' + (value as number[]).join(', ') + ')'
    case 'transition': {
      const v = value as Transition
      return [dimension(v.duration), ref(v.timingFunction), dimension(v.delay)].join(' ')
    }
    default: throw new Error('Unsupported token type ' + type)
  }
}

export function tokenCSS(tokens: object) {
  const declarations = new Map<string, string>()
  function visit(group: object, path: string[], inherited: string) {
    const type = '$type' in group ? String(group.$type) : inherited
    if ('$value' in group) {
      declarations.set(name(path.join('.')), format(type, group.$value))
      return
    }
    for (const [key, child] of Object.entries(group)) {
      if (!key.startsWith('$')) visit(child, [...path, key], type)
    }
  }
  visit(tokens, [], '')
  const checked = new Set<string>()
  function check(key: string, stack: string[]) {
    if (checked.has(key)) return
    const css = declarations.get(key)
    if (!css || stack.includes(key)) throw new Error('Invalid token reference ' + [...stack, key].join(' → '))
    for (const match of css.matchAll(/var\((--[^)]+)\)/g)) check(match[1]!, [...stack, key])
    checked.add(key)
  }
  for (const key of declarations.keys()) check(key, [])
  return ':root {\n' + Array.from(declarations, ([key, css]) => '  ' + key + ': ' + css + ';').join('\n') + '\n}'
}
