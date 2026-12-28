import type { Dispatch } from 'react'
import type { ViewerAction, ViewerState } from '../../shared/replay'
import type { RunRecord } from '../../shared/run'
import type { PageView } from '../contracts'
import { SidePanel } from '../foundation/SidePanel'
import { viewedPage } from './view'
import { ViewerBar } from './ViewerBar'

/** The run card's page, moved beside the chat. The card keeps the steps. */
export function RunPanel({ run, state, dispatch, PageView, onHide }: {
  run: RunRecord; state: ViewerState; dispatch: Dispatch<ViewerAction>; PageView: PageView; onHide: () => void
}) {
  const viewed = state.open && state.panel ? viewedPage(run, state) : null
  return (
    <SidePanel label="Recorded page" onHide={onHide} view={viewed && {
      siteName: viewed.siteName, address: viewed.address,
      page: <PageView frame={viewed.frame} highlights={viewed.highlights} cursor={viewed.cursor}
        controls={state.exploration} onControl={(control, value) => dispatch({ type: 'explore', control, value })} />,
      footer: <ViewerBar step={viewed.step} state={state} dispatch={dispatch} />
    }} />
  )
}
