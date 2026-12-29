const { TelegramClient } = require('telegram');
const { StringSession } = require('telegram/sessions');
const input = require('input');
const env = require('../../config/env.config');
const logger = require('../../utils/logger.util');

let client = null;

const initClient = async () => {
    const { apiId, apiHash, sessionString } = env.telegram;
    const stringSession = new StringSession(sessionString);

    client = new TelegramClient(stringSession, apiId, apiHash, {
        connectionRetries: 5
    });

    await client.start({
        phoneNumber: async () => await input.text('Please enter your phone number: '),
        password: async () => await input.text('Please enter your 2FA password: '),
        phoneCode: async () => await input.text('Please enter the code you received: '),
        onError: (err) => logger.error(`[Telegram] Connection error: ${err.message}`)
    });

    logger.info('[Telegram] You are now connected as a Personal Account!');

    // Only display SESSION_STRING on first-time interactive login when .env had none
    if (!sessionString) {
        logger.info(`[Telegram] Save this SESSION_STRING in your .env: ${client.session.save()}`);
    }

    return client;
};

const getClient = () => {
    if (!client) throw new Error('Client is not connected yet!');
    return client;
};

module.exports = { initClient, getClient };
