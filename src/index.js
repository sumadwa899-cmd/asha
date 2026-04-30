const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const dotenv = require('dotenv');
const knexLib = require('knex');

dotenv.config();

const app = express();
const PORT = process.env.PORT || 5000;
const NODE_ENV = process.env.NODE_ENV || 'development';

// Middleware
app.use(helmet({ contentSecurityPolicy: false }));
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Database
const knexConfig = require('../knexfile');
const knex = knexLib(knexConfig[NODE_ENV]);

// Routes
const authRoute = require('./routes/auth');
const patientsRoute = require('./routes/patients');
const visitsRoute = require('./routes/visits');
const syncRoute = require('./routes/sync');
const alertsRoute = require('./routes/alerts');
const reportsRoute = require('./routes/reports');
const voiceRoute = require('./routes/voice');
const authMiddleware = require('./middleware/auth');

// Public Route
app.use('/api/auth', authRoute);

// Protected Routes
app.use('/api/patients', authMiddleware, patientsRoute);
app.use('/api/visits', authMiddleware, visitsRoute);
app.use('/api/sync', authMiddleware, syncRoute);
app.use('/api/alerts', authMiddleware, alertsRoute);
app.use('/api/reports', authMiddleware, reportsRoute);
app.use('/api/voice', authMiddleware, voiceRoute);

const path = require('path');

// Root route for dashboard
app.get('/', (req, res) => {
  res.set('Cache-Control', 'no-store, no-cache, must-revalidate, private');
  res.set('Expires', '-1');
  res.set('Pragma', 'no-cache');
  res.sendFile(path.join(__dirname, '../dashboard.html'));
});

// Health Route
app.get('/health', async (req, res) => {
  try {
    await knex.raw('SELECT 1');
    res.json({
      status: 'ok',
      db: 'connected',
      timestamp: new Date().toISOString()
    });
  } catch (error) {
    res.status(500).json({
      status: 'error',
      db: 'disconnected',
      message: error.message
    });
  }
});

// Start Server
const startServer = async () => {
  try {
    if (NODE_ENV === 'development') {
      console.log('Running database migrations...');
      await knex.migrate.latest();
      console.log('Database migrated successfully');
      console.log('Running database seeds...');
      await knex.seed.run();
      console.log('Database seeded successfully');
    }

    app.listen(PORT, () => {
      console.log(`Server is running on port ${PORT}`);
    });

  } catch (err) {
    console.error('Startup error:', err);
    process.exit(1);
  }
};

startServer();