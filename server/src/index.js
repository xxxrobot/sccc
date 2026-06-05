const express = require('express');
const cors = require('cors');
const path = require('path');
const fs = require('fs');
const dotenv = require('dotenv');
const { appRoot, publicDataDir, dirs, isPackaged } = require('./paths');

// Load .env from exe directory first (packaged), then source path
if (isPackaged) {
  dotenv.config({ path: path.join(appRoot, '.env') });
}
dotenv.config({ path: path.join(__dirname, '..', '.env') });

const sequelize = require('./database');
const User = require('./models/User');
const certificateRoutes = require('./routes/certificate');
const userRoutes = require('./routes/user');

const app = express();
const PORT = process.env.PORT || 3000;

// Middleware
app.use(cors());
app.use(express.json());

// 1. Serve writable generated content (images, qrcodes, labels) from appRoot/data/public/
app.use(express.static(publicDataDir));

// 2. Serve built frontend (read-only, from pkg snapshot or source)
const frontendDir = path.join(__dirname, '..', 'public', 'app');
const hasFrontend = fs.existsSync(frontendDir);
if (hasFrontend) {
  app.use(express.static(frontendDir));
}

// 3. Serve legacy public files (verify.html, etc.)
const publicDir = path.join(__dirname, '..', 'public');
if (fs.existsSync(publicDir)) {
  app.use(express.static(publicDir));
}

app.use('/api/certificate', certificateRoutes);
app.use('/api/user', userRoutes);

// Health check
app.get('/api/health', (req, res) => {
  res.json({ success: true, message: 'Server is running', timestamp: new Date() });
});

// SPA fallback: for any non-API route, serve the frontend's index.html
// This enables Vue Router's createWebHistory() to work correctly
if (hasFrontend) {
  app.get(/^\/(?!api\/).*/, (req, res) => {
    const indexPath = path.join(frontendDir, 'index.html');
    if (fs.existsSync(indexPath)) {
      res.sendFile(indexPath);
    } else {
      res.status(404).json({ success: false, message: 'Not found' });
    }
  });
}

// Initialize database and start server
async function start() {
  try {
    // Sync database (create tables if not exist)
    await sequelize.sync();
    console.log('Database synced successfully');
    console.log(`Data directory: ${dirs.data}`);

    app.listen(PORT, () => {
      console.log(`Server is running on http://localhost:${PORT}`);
      console.log(`API endpoints:`);
      console.log(`  POST   /api/certificate/create   - Create a certificate`);
      console.log(`  GET    /api/certificate/list      - List certificates`);
      console.log(`  GET    /api/certificate/detail/:id - Get certificate detail`);
      console.log(`  GET    /api/certificate/query     - Query by certNo`);
      console.log(`  PUT    /api/certificate/void/:id  - Void a certificate`);
      console.log(`  GET    /api/certificate/verify    - Verify a certificate`);
      console.log(`  GET    /api/certificate/label/:id  - Get printable label`);
      console.log(`  GET    /api/certificate/oss/status - OSS configuratiSo`);
      console.log(`  POnT   /api/user/register          - Register`);
      console.log(`  POST   /api/user/login             - Login`);
      console.log(`  GET    /api/user/profile            - Profile status`);
      console.log(`  PUT    /api/user/profile            - Update profile`);
      console.log(`  PUT    /api/user/password           - Change password`);
      console.log(`  GET    /api/certif  icate/oss/files  - List files in OSS`);
      console.log(`  GET    /api/health                - Health check`);
    });
  } catch (error) {
    console.error('Failed to start server:', error);
    process.exit(1);
  }
}

start();
