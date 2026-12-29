const fs = require('fs');
const { Api } = require('telegram');
const telegramService = require('../telegram/telegram.service');
const ContactsModel = require('../contacts/contacts.model');
const BroadcastModel = require('./broadcast.model');
const { randomDelay } = require('../../utils/delay.util');
const logger = require('../../utils/logger.util');
const AppError = require('../../utils/appError.util');

let isBroadcasting = false;

/**
 * Execute the internal broadcast loop in the background.
 * Returns false if another broadcast is already running (race condition guard).
 */
const executeBroadcastProcess = async ({ messageText, contactIds, chatIds, imagePath }) => {
    if (isBroadcasting) {
        logger.warn('[Broadcast] executeBroadcastProcess called while already broadcasting. Skipping.');
        return false;
    }
    isBroadcasting = true;

    try {
        const client = telegramService.getClient();
        let targetContacts = [];

        if (contactIds && Array.isArray(contactIds) && contactIds.length > 0) {
            targetContacts = await ContactsModel.getContactsByIds(contactIds);
        } else if (chatIds && Array.isArray(chatIds) && chatIds.length > 0) {
            targetContacts = await ContactsModel.getContactsByChatIds(chatIds);
        }

        if (targetContacts.length === 0) {
            logger.warn('[Broadcast] No contacts found for the selected IDs.');
            return;
        }

        const hasImage = Boolean(imagePath && fs.existsSync(imagePath));
        logger.info(`[Broadcast] Starting broadcast to ${targetContacts.length} contacts (${hasImage ? 'with image' : 'text only'})...`);

        for (let i = 0; i < targetContacts.length; i++) {
            const contact = targetContacts[i];
            const chatId = contact.chat_id;

            try {
                let targetPeer = chatId;

                if (chatId.startsWith('+')) {
                    logger.info(`[Broadcast] [${i + 1}/${targetContacts.length}] Importing contact ${chatId}...`);
                    const importResult = await client.invoke(
                        new Api.contacts.ImportContacts({
                            contacts: [
                                new Api.InputPhoneContact({
                                    clientId: BigInt(Math.floor(Math.random() * 10000000)),
                                    phone: chatId,
                                    firstName: (contact.name && contact.name !== 'none') ? contact.name : chatId,
                                    lastName: ''
                                })
                            ]
                        })
                    );

                    if (!importResult.users || importResult.users.length === 0) {
                        throw new Error('This phone number does not have a Telegram account or privacy settings prevent contact');
                    }

                    const importedUser = importResult.users[0];
                    targetPeer = importedUser.id || importedUser;
                }

                if (hasImage) {
                    await client.sendFile(targetPeer, {
                        file: imagePath,
                        caption: messageText || '',
                        parseMode: 'html'
                    });
                } else {
                    await client.sendMessage(targetPeer, {
                        message: messageText || '',
                        parseMode: 'html'
                    });
                }

                logger.info(`[Broadcast] [${i + 1}/${targetContacts.length}] Sent ${chatId}`);
                await ContactsModel.updateStatus(chatId, 'sent', null);

                if (chatId.startsWith('+')) {
                    try {
                        await client.invoke(new Api.contacts.DeleteContacts({ id: [targetPeer] }));
                    } catch {
                        // Non-critical cleanup
                    }
                }

                await randomDelay(10, 25);
            } catch (error) {
                const errMsg = error.message || 'Cannot contact this account...';
                logger.error(`[Broadcast] [${i + 1}/${targetContacts.length}] Failed ${chatId}: ${errMsg}`);
                await ContactsModel.updateStatus(chatId, 'failed', 'Cannot contact this account...');

                if (errMsg.includes('PEER_FLOOD')) {
                    logger.error('[Broadcast] Telegram PEER_FLOOD restriction detected! Halting broadcast to protect your Telegram account.');
                    break;
                }

                if (error.seconds) {
                    logger.warn(`[Broadcast] Telegram requested FLOOD_WAIT: sleeping for ${error.seconds}s...`);
                    await randomDelay(error.seconds, error.seconds + 3);
                } else {
                    await randomDelay(5, 8);
                }
            }
        }

        logger.info('[Broadcast] Broadcast process completed successfully!');
    } catch (error) {
        logger.error('[Broadcast] Error during broadcast execution:', error);
        throw error;
    } finally {
        isBroadcasting = false;
    }
};

const startBroadcastService = async (param1, param2 = {}) => {
    let messageText = '';
    let contactIds = null;
    let chatIds = null;
    let imagePath = null;

    if (typeof param1 === 'object' && param1 !== null && !Array.isArray(param1)) {
        messageText = param1.message || param1.messageText || '';
        contactIds = param1.contactIds;
        chatIds = param1.chatIds;
        imagePath = param1.imagePath;
    } else {
        messageText = param1 || '';
        contactIds = param2.contactIds;
        chatIds = param2.chatIds;
        imagePath = param2.imagePath;
    }

    if (isBroadcasting) {
        throw new AppError('A broadcast is already in progress. Please wait until it finishes.', 409);
    }

    const hasImage = Boolean(imagePath && fs.existsSync(imagePath));
    if (!hasImage && (!messageText || !messageText.trim())) {
        throw new AppError('Please provide either a message text or an image to broadcast.', 400);
    }

    const hasContacts = (contactIds && contactIds.length > 0) || (chatIds && chatIds.length > 0);
    if (!hasContacts) {
        throw new AppError('Please select at least one contact to send.', 400);
    }

    executeBroadcastProcess({
        messageText,
        contactIds,
        chatIds,
        imagePath
    }).catch((err) => {
        logger.error('[Broadcast] Background broadcast execution error:', err);
    });

    return {
        message: hasImage
            ? 'Broadcast process with image started for selected contacts!'
            : 'Broadcast process started for selected contacts!'
    };
};

const isBroadcastRunning = () => isBroadcasting;

const getBroadcastStatusService = () => ({
    isBroadcasting
});

const scheduleBroadcastService = async (param1, param2 = {}) => {
    let messageText = '';
    let contactIds = null;
    let chatIds = null;
    let imagePath = null;
    let scheduledAt = null;

    if (typeof param1 === 'object' && param1 !== null && !Array.isArray(param1)) {
        messageText = param1.message || param1.messageText || '';
        contactIds = param1.contactIds;
        chatIds = param1.chatIds;
        imagePath = param1.imagePath;
        scheduledAt = param1.scheduledAt;
    } else {
        messageText = param1 || '';
        contactIds = param2.contactIds;
        chatIds = param2.chatIds;
        imagePath = param2.imagePath;
        scheduledAt = param2.scheduledAt;
    }

    const hasImage = Boolean(imagePath && fs.existsSync(imagePath));
    if (!hasImage && (!messageText || !messageText.trim())) {
        throw new AppError('Please provide either a message text or an image to broadcast.', 400);
    }

    if (!scheduledAt) {
        throw new AppError('Please provide a scheduled time (scheduledAt).', 400);
    }

    const scheduledDate = new Date(scheduledAt);
    if (isNaN(scheduledDate.getTime())) {
        throw new AppError('Invalid scheduled date/time format.', 400);
    }

    if (scheduledDate.getTime() <= Date.now()) {
        throw new AppError('Scheduled time must be in the future.', 400);
    }

    const targetIds = (contactIds && contactIds.length > 0) ? contactIds : chatIds;
    if (!targetIds || targetIds.length === 0) {
        throw new AppError('Please select at least one contact for scheduled broadcast.', 400);
    }

    await BroadcastModel.addScheduledBroadcast({
        messageText: messageText || '',
        imagePath: imagePath || null,
        targetType: 'selected',
        targetIds,
        scheduledAt: scheduledDate
    });

    return {
        message: 'Broadcast scheduled successfully!'
    };
};

const getScheduledBroadcastsService = async () => {
    const jobs = await BroadcastModel.getScheduledBroadcasts();
    return jobs.map((job) => {
        let parsedTargetIds = [];
        try {
            parsedTargetIds = typeof job.target_ids === 'string' ? JSON.parse(job.target_ids) : (job.target_ids || []);
        } catch {
            parsedTargetIds = [];
        }
        return {
            ...job,
            target_ids: parsedTargetIds,
            total_recipients: Array.isArray(parsedTargetIds) ? parsedTargetIds.length : 0
        };
    });
};

const deleteScheduledBroadcastService = async (id) => {
    const numericId = Number(id);
    if (!Number.isInteger(numericId) || numericId <= 0) {
        throw new AppError('Invalid scheduled broadcast ID.', 400);
    }

    const job = await BroadcastModel.getScheduledBroadcastById(numericId);
    if (!job) {
        throw new AppError('Scheduled broadcast not found.', 404);
    }

    if (job.status === 'processing') {
        throw new AppError('Cannot delete a scheduled broadcast that is currently processing.', 400);
    }

    await BroadcastModel.deleteScheduledBroadcast(numericId);

    if (job.image_path && fs.existsSync(job.image_path)) {
        try {
            fs.unlinkSync(job.image_path);
        } catch (e) {
            logger.warn(`[Broadcast] Could not delete image file: ${e.message}`);
        }
    }

    return {
        message: 'Scheduled broadcast deleted successfully!'
    };
};

module.exports = {
    executeBroadcastProcess,
    startBroadcastService,
    isBroadcastRunning,
    getBroadcastStatusService,
    scheduleBroadcastService,
    getScheduledBroadcastsService,
    deleteScheduledBroadcastService
};
