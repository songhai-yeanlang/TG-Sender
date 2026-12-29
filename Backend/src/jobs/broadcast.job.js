const cron = require('node-cron');
const BroadcastModel = require('../features/broadcast/broadcast.model');
const {
    executeBroadcastProcess,
    isBroadcastRunning
} = require('../features/broadcast/broadcast.service');
const logger = require('../utils/logger.util');

let scheduledTask = null;

/**
 * Process due scheduled broadcasts one at a time.
 */
const processScheduledBroadcasts = async () => {
    if (isBroadcastRunning()) return;

    try {
        const pendingJobs = await BroadcastModel.getPendingBroadcastsBeforeNow();
        if (!pendingJobs || pendingJobs.length === 0) return;

        const job = pendingJobs[0];
        logger.info(`[Broadcast Cron] Starting scheduled broadcast job #${job.id}`);

        await BroadcastModel.updateBroadcastStatus(job.id, 'processing');

        let contactIds = null;
        let chatIds = null;

        if (job.target_ids) {
            try {
                const ids = typeof job.target_ids === 'string' ? JSON.parse(job.target_ids) : job.target_ids;
                if (Array.isArray(ids) && ids.length > 0 && typeof ids[0] === 'string') {
                    chatIds = ids;
                } else {
                    contactIds = ids;
                }
            } catch {
                contactIds = job.target_ids;
            }
        }

        try {
            await executeBroadcastProcess({
                messageText: job.message_text,
                contactIds,
                chatIds,
                imagePath: job.image_path
            });

            await BroadcastModel.updateBroadcastStatus(job.id, 'completed');
            logger.info(`[Broadcast Cron] Completed scheduled broadcast job #${job.id}`);
        } catch (jobError) {
            logger.error(`[Broadcast Cron] Job #${job.id} failed: ${jobError.message}`);
            await BroadcastModel.updateBroadcastStatus(job.id, 'failed');
        }
    } catch (error) {
        logger.error(`[Broadcast Cron] Error processing scheduled broadcasts: ${error.message}`);
    }
};

const startBroadcastJob = () => {
    if (scheduledTask) return scheduledTask;
    scheduledTask = cron.schedule('* * * * *', processScheduledBroadcasts);
    logger.info('[Broadcast Cron] Scheduled broadcast worker started (runs every minute).');
    return scheduledTask;
};

module.exports = {
    startBroadcastJob,
    processScheduledBroadcasts
};
