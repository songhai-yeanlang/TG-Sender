const logger = require('../utils/logger.util');

const errorHandler = (err, req, res, next) => {
    if (err.code === 'LIMIT_FILE_SIZE') {
        return res.status(400).json({
            success: false,
            message: 'File size exceeds the allowed limit.'
        });
    }

    const statusCode = err.statusCode || 500;
    if (statusCode >= 500) {
        logger.error('System Error', err.stack || err.message);
    } else {
        logger.warn(`[HTTP ${statusCode}] ${err.message}`);
    }

    res.status(statusCode).json({
        success: false,
        message: err.message || 'Internal Server Error'
    });
};

module.exports = errorHandler;
