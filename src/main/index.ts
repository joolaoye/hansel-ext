import { app, BrowserWindow, session } from 'electron'
import { join } from 'node:path'
import { parseCondition } from '../shared/study'

const condition = parseCondition(process.env.HANSEL_CONDITION)
const devURL = !app.isPackaged && process.env.ELECTRON_RENDERER_URL

function openWindow() {
  const window = new BrowserWindow({
    width: 1440, height: 1080, useContentSize: true,
    webPreferences: {
      preload: join(import.meta.dirname, '../preload/index.cjs'),
      sandbox: true, contextIsolation: true, nodeIntegration: false,
      additionalArguments: ['--hansel-condition=' + condition]
    }
  })
  // The minimum includes the title bar, and the app needs 560px below it.
  const titleBar = window.getSize()[1]! - window.getContentSize()[1]!
  window.setMinimumSize(0, 560 + titleBar)
  window.webContents.setWindowOpenHandler(() => ({ action: 'deny' }))
  window.webContents.on('will-navigate', event => event.preventDefault())
  if (devURL) void window.loadURL(devURL)
  else void window.loadFile(join(import.meta.dirname, '../renderer/index.html'))
}

app.whenReady().then(() => {
  const local = session.defaultSession
  // Copy writes plain text to the clipboard. Nothing else is allowed, including reading it.
  const allowed = (permission: string) => permission === 'clipboard-sanitized-write'
  local.setPermissionRequestHandler((_contents, permission, respond) => respond(allowed(permission)))
  local.setPermissionCheckHandler((_contents, permission) => allowed(permission))
  local.on('will-download', event => event.preventDefault())
  if (!devURL) {
    local.webRequest.onBeforeRequest({ urls: ['http://*/*', 'https://*/*', 'ws://*/*', 'wss://*/*'] },
      (_request, respond) => respond({ cancel: true }))
  }
  openWindow()
  app.on('activate', () => {
    if (BrowserWindow.getAllWindows().length === 0) openWindow()
  })
})
app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') app.quit()
})
