import type { Plugin } from 'vite'
import tokens from '../design-system/tokens.json'
import { tokenCSS } from './tokens'

const styles = 'virtual:hansel-tokens.css'

export function tokenStyles(): Plugin {
  return {
    name: 'hansel-tokens',
    resolveId: id => id === styles ? '\0' + styles : null,
    load: id => id === '\0' + styles ? tokenCSS(tokens) : null
  }
}
