import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import 'virtual:hansel-tokens.css'
import './foundation/base.css'
import { FoundationPreview } from './foundation/FoundationPreview'
import { eighthPaper } from '../fixtures/eighth-paper'

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <FoundationPreview run={eighthPaper} />
  </StrictMode>
)
