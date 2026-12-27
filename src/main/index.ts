import { app, BrowserWindow, session } from 'electron'
import { join } from 'node:path'
import { parseCondition } from '../shared/study'

const condition = parseCondition(process.env.HANSEL_CONDITION)
const devURL = !app.isPackaged && process.env.ELECTRON_RENDERER_URL

function openWindow() {
  const window = new BrowserWindow({
    width: 1440, height: 1080, minHeight: 560, useContentSize: true,
    webPreferences: {
      preload: join(import.meta.dirname, '../preload/index.cjs'),
      sandbox: true, contextIsolation: true, nodeIntegration: false,
      additionalArguments: ['--hansel-condition=' + condition]
    }
  })
  window.webContents.setWindowOpenHandler(() => ({ action: 'deny' }))
  window.webContents.on('will-navigate', event => event.preventDefault())
  if (devURL) void window.loadURL(devURL)
  else void window.loadFile(join(import.meta.dirname, '../renderer/index.html'))
}

app.whenReady().then(() => {
  const local = session.defaultSession
  local.setPermissionRequestHandler((_contents, _permission, respond) => respond(false))
  local.setPermissionCheckHandler(() => false)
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
