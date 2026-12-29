const info = (message) => console.log(`[INFO] ${new Date().toLocaleString()}: ${message}`);
const warn = (message) => console.warn(`[WARN] ${new Date().toLocaleString()}: ${message}`);
const error = (message, err) => {
    if (err !== undefined) {
        console.error(`[ERROR] ${new Date().toLocaleString()}: ${message}`, err);
    } else {
        console.error(`[ERROR] ${new Date().toLocaleString()}: ${message}`);
    }
};

module.exports = { info, warn, error };
