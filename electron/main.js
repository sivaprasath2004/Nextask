const { app, BrowserWindow, ipcMain,Menu } = require('electron')
const path = require('path')
const fs = require('fs')

const isDev = process.env.NODE_ENV !== 'production' || !app.isPackaged

function createWindow() {
  const mainWindow = new BrowserWindow({
    width: 1400,
    height: 900,
    minWidth: 900,
    minHeight: 600,
    webPreferences: {
      nodeIntegration: true,
      contextIsolation: true,
      preload: path.join(__dirname, 'preload.js'),
    },
    titleBarStyle: 'hiddenInset',
    show: false,
    backgroundColor: '#fafafa',
  })
  Menu.setApplicationMenu(null)
  if (isDev) {
    mainWindow.loadURL('http://localhost:5173')
    mainWindow.webContents.openDevTools()
  } else {
    mainWindow.loadFile(path.join(__dirname, '../dist/index.html'))
  }

  mainWindow.once('ready-to-show', () => mainWindow.show())
}

app.whenReady().then(createWindow)

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') app.quit()
})

app.on('activate', () => {
  if (BrowserWindow.getAllWindows().length === 0) createWindow()
})

// IPC handlers for local storage
const getDataPath = () => {
  const userDataPath = app.getPath('userData')
  const dataDir = path.join(userDataPath, 'nextask-data')
  if (!fs.existsSync(dataDir)) fs.mkdirSync(dataDir, { recursive: true })
  return dataDir
}

ipcMain.handle('get-storage-path', () => getDataPath())
ipcMain.handle('get-custom-storage-path', () => {
  const configPath = path.join(app.getPath('userData'), 'config.json')
  if (fs.existsSync(configPath)) {
    try {
      const config = JSON.parse(fs.readFileSync(configPath, 'utf8'))
      return config.storagePath || getDataPath()
    } catch (e) { return getDataPath() }
  }
  return getDataPath()
})

ipcMain.handle('set-storage-path', (_, customPath) => {
  const configPath = path.join(app.getPath('userData'), 'config.json')
  let config = {}
  if (fs.existsSync(configPath)) {
    try { config = JSON.parse(fs.readFileSync(configPath, 'utf8')) } catch (e) {}
  }
  config.storagePath = customPath
  fs.mkdirSync(customPath, { recursive: true })
  fs.writeFileSync(configPath, JSON.stringify(config, null, 2))
  return true
})

ipcMain.handle('read-local-data', (_, filename) => {
  try {
    const basePath = path.join(app.getPath('userData'), 'config.json')
    let storagePath = getDataPath()
    if (fs.existsSync(basePath)) {
      const config = JSON.parse(fs.readFileSync(basePath, 'utf8'))
      if (config.storagePath) storagePath = config.storagePath
    }
    const filePath = path.join(storagePath, filename)
    if (!fs.existsSync(filePath)) return null
    return JSON.parse(fs.readFileSync(filePath, 'utf8'))
  } catch (e) { return null }
})

ipcMain.handle('write-local-data', (_, filename, data) => {
  try {
    const basePath = path.join(app.getPath('userData'), 'config.json')
    let storagePath = getDataPath()
    if (fs.existsSync(basePath)) {
      const config = JSON.parse(fs.readFileSync(basePath, 'utf8'))
      if (config.storagePath) storagePath = config.storagePath
    }
    const filePath = path.join(storagePath, filename)
    fs.writeFileSync(filePath, JSON.stringify(data, null, 2))
    return true
  } catch (e) { return false }
})
