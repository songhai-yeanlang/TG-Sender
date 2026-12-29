const fs = require('fs');
const path = require('path');
const { TelegramClient } = require('telegram');
const { StringSession } = require('telegram/sessions');
const input = require('input');
const env = require('../config/env.config');

const { apiId, apiHash } = env.telegram;
const envPath = path.resolve(__dirname, '../../.env');

if (!apiId || !apiHash) {
    console.error('Error: API_ID or API_HASH is missing in .env!');
    process.exit(1);
}

(async () => {
    console.log('\n==============================================');
    console.log('   Telegram Account Login / Change Number     ');
    console.log('==============================================\n');

    const stringSession = new StringSession('');
    const client = new TelegramClient(stringSession, apiId, apiHash, {
        connectionRetries: 5
    });

    try {
        await client.start({
            phoneNumber: async () => await input.text('1. Please enter new phone number (with country code, e.g. +855...): '),
            password: async () => await input.text('2. Please enter your 2FA password (leave blank if none): '),
            phoneCode: async () => await input.text('3. Please enter the OTP code you received in Telegram: '),
            onError: (err) => console.error('Connection error:', err.message)
        });

        const newSessionString = client.session.save();
        console.log('\nConnected successfully as new Telegram account!');

        if (fs.existsSync(envPath)) {
            let envContent = fs.readFileSync(envPath, 'utf8');
            if (/SESSION_STRING=.*/.test(envContent)) {
                envContent = envContent.replace(/SESSION_STRING=.*/g, `SESSION_STRING=${newSessionString}`);
            } else {
                envContent += `\nSESSION_STRING=${newSessionString}\n`;
            }
            fs.writeFileSync(envPath, envContent, 'utf8');
            console.log('Successfully updated SESSION_STRING in your .env file!');
        } else {
            console.log('\nPlease save this SESSION_STRING in your .env manually:');
            console.log(newSessionString);
        }

        console.log('\nFinished! Now you can run: npm run dev\n');
    } catch (error) {
        console.error('\nLogin failed:', error.message);
    } finally {
        try {
            await client.disconnect();
        } catch {
            // Ignore disconnect errors
        }
        process.exit(0);
    }
})();
