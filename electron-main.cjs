const { app, BrowserWindow } = require('electron');
const path = require('path');

// 修复部分环境下透明窗口的问题
if (process.platform === 'win32') {
  app.commandLine.appendSwitch('high-dpi-support', 'true');
  app.commandLine.appendSwitch('force-device-scale-factor', '1');
}

function createWindow() {
  const win = new BrowserWindow({
    width: 1200,
    height: 800,
    frame: true, // exe版本建议保留边框以便操作，或在前端自定义关闭按钮
    webPreferences: {
      nodeIntegration: true,
      contextIsolation: false,
    }
  });

  // 隐藏默认菜单栏
  win.setMenuBarVisibility(false);

  // 生产环境下加载打包好的文件
  const indexPath = path.join(__dirname, 'dist/index.html');
  win.loadFile(indexPath).catch(err => {
    console.error('Failed to load index.html:', err);
  });
}

app.whenReady().then(() => {
  createWindow();

  app.on('activate', () => {
    if (BrowserWindow.getAllWindows().length === 0) {
      createWindow();
    }
  });
});

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') {
    app.quit();
  }
});
