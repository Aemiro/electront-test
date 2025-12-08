const { app, BrowserWindow, ipcMain } = require('electron/main')
const path = require('node:path')
const { autoUpdater, AppUpdater } = require('electron-updater');
const log = require("electron-log");
autoUpdater.autoDownload = false;
autoUpdater.autoInstallOnAppQuit = true;
autoUpdater.logger = log;
log.transports.file.level = "info";
const createWindow = () => {
    const win = new BrowserWindow({
        width: 800,
        height: 600,
        webPreferences: {
            preload: path.join(__dirname, 'preload.js')
        }
    })

    win.loadFile('index.html')
}
ipcMain.handle('get-app-version', () => {
    console.log('IPC Main: Getting app version')
    const version = app.getVersion();
    console.log(`IPC Main: App version is ${version}`);
    return version;
});
app.whenReady().then(() => {
    createWindow()

    app.on('activate', () => {
        if (BrowserWindow.getAllWindows().length === 0) {
            createWindow()
        }
    })
    setTimeout(() => {
        autoUpdater.checkForUpdatesAndNotify();
    }, 2000);
})
// auto updater events
autoUpdater.on('update-available', () => {
    autoUpdater.downloadUpdate();
    console.log('Update available. Downloading...');
})

autoUpdater.on('update-downloaded', () => {
    console.log('Update downloaded. It will be installed on quit.');
})
autoUpdater.on('update-not-available', () => {
    console.log('No updates available.');
});
autoUpdater.on('error', (err) => {
    console.error('Error in auto-updater:', err);
});
app.on('window-all-closed', () => {
    if (process.platform !== 'darwin') {
        app.quit()
    }
})