const path = require('path');
const express = require('express');
const cors = require('cors');
const env = require('./config/env.config');
const { connectDB } = require('./config/db.config');
const { initClient } = require('./features/telegram/telegram.service');
const { startBroadcastJob } = require('./jobs/broadcast.job');
const logger = require('./utils/logger.util');
const errorHandler = require('./middlewares/errorHandler');

// Setup Routes
const contactsRoutes = require('./features/contacts/contacts.routes');
const broadcastRoutes = require('./features/broadcast/broadcast.routes');
const authRoutes = require('./features/auth/auth.routes');

const app = express();

app.use(cors());
app.use(express.json());

// Serve static uploaded files safely (prevent MIME sniffing & inline script execution)
app.use(
    '/uploads',
    express.static(path.join(__dirname, '../uploads'), {
        setHeaders: (res) => {
            res.setHeader('X-Content-Type-Options', 'nosniff');
            res.setHeader('Content-Security-Policy', "default-src 'none'; img-src 'self' data:; style-src 'unsafe-inline'; sandbox");
        }
    })
);

// Register Endpoints
app.use('/api/contacts', contactsRoutes);
app.use('/api/broadcast', broadcastRoutes);
app.use('/api/auth', authRoutes);

// Catch Errors
app.use(errorHandler);

const startServer = async () => {
    try {
        await connectDB();
        await initClient();
        startBroadcastJob();

        app.listen(env.port, () => {
            logger.info(`http://localhost:${env.port}`);
        });
    } catch (error) {
        logger.error('Failed to start server:', error);
        process.exit(1);
    }
};

if (require.main === module) {
    startServer();
}

module.exports = { app, startServer };
