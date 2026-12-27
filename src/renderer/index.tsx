import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import 'virtual:hansel-tokens.css'
import './foundation/base.css'
import { eighthPaper } from '../fixtures/eighth-paper'
import { scriptedRun } from '../runner/scripted'
import { App } from './App'

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App source={scriptedRun(eighthPaper)} tabs={window.hansel.tabs} />
  </StrictMode>
)
