/**
 * Electron main process - Desktop application wrapper for Certificate Management System.
 * In production mode, spawns the packaged server exe as a child process.
 * In development mode, connects to an already-running dev server.
 */
const { app, BrowserWindow, Menu, dialog, shell, ipcMain } = require('electron');
const path = require('path');
const fs = require('fs');
const { spawn } = require('child_process');
const http = require('http');

// --- Configuration ---
const isDev = process.argv.includes('--dev') || process.env.NODE_ENV === 'development';
const PORT = process.env.PORT || 3000;
const DEV_FRONTEND_URL = 'http://localhost:5173';
const PROD_SERVER_URL = `http://localhost:${PORT}`;

let mainWindow = null;
let serverProcess = null;

/**
 * Get the path to the production server executable.
 * When packaged by electron-builder, extraResources are copied to process.resourcesPath.
 * When running from source, looks in the dist/ directory.
 */
function getServerExePath() {
  if (isDev) return null;
  // Check for electron-builder packaged path first
  const ext = process.platform === 'win32' ? '.exe' : '';
  const packagedPath = path.join(process.resourcesPath, 'server', `certificate-server${ext}`);
  if (fs.existsSync(packagedPath)) return packagedPath;
  // Fallback to dist/ directory (source development)
  const distPath = path.join(__dirname, '..', 'dist', `certificate-server${ext}`);
  if (fs.existsSync(distPath)) return distPath;
  return null;
}

/**
 * Poll the health endpoint until the server is ready or timeout.
 */
function waitForServer(url, timeoutMs = 30000) {
  return new Promise((resolve, reject) => {
    const startTime = Date.now();
    const check = () => {
      if (Date.now() - startTime > timeoutMs) {
        reject(new Error('Server start timeout'));
        return;
      }
      http.get(`${url}/api/health`, (res) => {
        if (res.statusCode === 200) resolve();
        else setTimeout(check, 500);
      }).on('error', () => setTimeout(check, 500));
    };
    check();
  });
}

/**
 * Start the production server executable as a child process.
 */
function startServer() {
  return new Promise((resolve, reject) => {
    const exePath = getServerExePath();
    if (!exePath) {
      reject(new Error('Server exe path not available'));
      return;
    }

    // The server exe expects to find .env and data/ in its own directory.
    // We set cwd to the exe's parent directory so it can locate those files.
    const serverDir = path.dirname(exePath);
    console.log(`Starting server: ${exePath}`);

    serverProcess = spawn(exePath, [], {
      cwd: serverDir,
      stdio: ['pipe', 'pipe', 'pipe'],
      windowsHide: false,
    });

    serverProcess.stdout.on('data', (data) => {
      console.log(`[Server] ${data.toString().trim()}`);
    });

    serverProcess.stderr.on('data', (data) => {
      console.error(`[Server Error] ${data.toString().trim()}`);
    });

    serverProcess.on('error', (err) => {
      console.error('Failed to start server process:', err);
      reject(err);
    });

    serverProcess.on('exit', (code, signal) => {
      console.log(`Server exited (code: ${code}, signal: ${signal})`);
      serverProcess = null;
    });

    // Wait for server to become ready
    waitForServer(PROD_SERVER_URL)
      .then(resolve)
      .catch(reject);
  });
}

/**
 * Build the application menu template.
 */
function buildMenuTemplate() {
  return [
    {
      label: '文件',
      submenu: [
        {
          label: '打开DevTools',
          accelerator: 'F12',
          click: () => { if (mainWindow) mainWindow.webContents.toggleDevTools(); },
        },
        { type: 'separator' },
        { role: 'quit', label: '退出' },
      ],
    },
    {
      label: '视图',
      submenu: [
        { role: 'reload', label: '刷新' },
        { role: 'forceReload', label: '强制刷新' },
        { type: 'separator' },
        { role: 'zoomIn', label: '放大' },
        { role: 'zoomOut', label: '缩小' },
        { role: 'resetZoom', label: '重置缩放' },
      ],
    },
    {
      label: '帮助',
      submenu: [
        {
          label: '关于',
          click: () => {
            dialog.showMessageBox(mainWindow, {
              type: 'info',
              title: '关于',
              message: '农产品承诺达标合格证管理系统',
              detail: `版本: ${app.getVersion()}\n运行模式: ${isDev ? '开发' : '生产'}\n技术栈: Electron + Node.js + SQLite`,
            });
          },
        },
      ],
    },
  ];
}

/**
 * Create the main application window.
 */
function createWindow() {
  mainWindow = new BrowserWindow({
    width: 1280,
    height: 800,
    minWidth: 1024,
    minHeight: 700,
    title: '农产品承诺达标合格证管理系统',
    webPreferences: {
      preload: path.join(__dirname, 'preload.js'),
      nodeIntegration: false,
      contextIsolation: true,
    },
    show: false,
  });

  // Show window when ready to avoid visual flash
  mainWindow.once('ready-to-show', () => {
    mainWindow.show();
  });

  // Load the appropriate URL
  const url = isDev ? DEV_FRONTEND_URL : PROD_SERVER_URL;
  console.log(`Loading URL: ${url}`);
  mainWindow.loadURL(url);

  // Set application menu
  Menu.setApplicationMenu(Menu.buildFromTemplate(buildMenuTemplate()));

  // Open external links in the default browser
  mainWindow.webContents.setWindowOpenHandler(({ url }) => {
    shell.openExternal(url);
    return { action: 'deny' };
  });

  mainWindow.on('closed', () => {
    mainWindow = null;
  });
}

// --- IPC handlers ---

ipcMain.handle('get-version', () => app.getVersion());

ipcMain.handle('print', () => {
  if (mainWindow) mainWindow.webContents.print();
});

ipcMain.handle('open-external', (_event, url) => {
  shell.openExternal(url);
});

ipcMain.handle('show-save-dialog', async (_event, options) => {
  if (mainWindow) return dialog.showSaveDialog(mainWindow, options);
  return dialog.showSaveDialog(options);
});

// --- App lifecycle ---

app.whenReady().then(async () => {
  if (!isDev) {
    // Production mode: start the bundled server first
    try {
      await startServer();
      console.log('Server is ready');
    } catch (err) {
      console.error('Failed to start server:', err);
      dialog.showErrorBox('启动失败', `无法启动服务端: ${err.message}`);
      app.quit();
      return;
    }
  }

  createWindow();

  app.on('activate', () => {
    if (BrowserWindow.getAllWindows().length === 0) createWindow();
  });
});

app.on('window-all-closed', () => {
  // On macOS, keep the app in dock unless Cmd+Q
  if (process.platform !== 'darwin') {
    app.quit();
  }
});

app.on('before-quit', () => {
  // Clean up the server process
  if (serverProcess) {
    console.log('Stopping server...');
    if (process.platform === 'win32') {
      spawn('taskkill', ['/pid', String(serverProcess.pid), '/f', '/t']);
    } else {
      serverProcess.kill('SIGTERM');
    }
    serverProcess = null;
  }
});
