import { contextBridge } from 'electron'
import { parseCondition, tabsFor } from '../shared/study'

const prefix = '--hansel-condition='
const condition = process.argv.find(arg => arg.startsWith(prefix))?.slice(prefix.length)
contextBridge.exposeInMainWorld('hansel', { tabs: tabsFor(parseCondition(condition)) })
