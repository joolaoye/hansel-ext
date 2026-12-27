import tokens from '../../../design-system/tokens.json'

const { timer, transition } = tokens.motion

/** Milliseconds. These keep their pace with reduced motion. */
export const timing = {
  finishWithPanel: timer['finish-with-panel'].$value.value,
  finishWithoutPanel: timer['finish-without-panel'].$value.value,
  panelUnmount: timer['panel-unmount'].$value.value,
  copiedReset: timer['copied-reset'].$value.value,
  fold: transition.fold.$value.duration.value
}
