const fs = require('fs');
const path = require('path');

const LOG_DIR = path.join(__dirname, '..', 'logs');
const APP_LOG_PATH = path.join(LOG_DIR, 'app.log');
const ERROR_LOG_PATH = path.join(LOG_DIR, 'error.log');

function ensureLogDir() {
    if (!fs.existsSync(LOG_DIR)) {
        fs.mkdirSync(LOG_DIR, { recursive: true });
    }
}

function toSerializableMeta(meta = {}) {
    const payload = { ...meta };

    if (payload.error instanceof Error) {
        payload.error = {
            name: payload.error.name,
            message: payload.error.message,
            stack: payload.error.stack
        };
    }

    return payload;
}

function writeLog(level, message, options = {}) {
    ensureLogDir();

    const entry = {
        timestamp: new Date().toISOString(),
        level,
        citation: options.citation || 'general',
        message,
        meta: toSerializableMeta(options.meta || {})
    };

    const line = `${JSON.stringify(entry)}\n`;
    fs.appendFileSync(APP_LOG_PATH, line);

    if (level === 'error') {
        fs.appendFileSync(ERROR_LOG_PATH, line);
    }

    const prefix = `[${entry.timestamp}] [${level.toUpperCase()}] [${entry.citation}]`;
    if (level === 'error') {
        // Keep console visibility while also saving logs.
        console.error(prefix, message, entry.meta);
        return;
    }
    console.log(prefix, message, entry.meta);
}

module.exports = {
    info: (message, options) => writeLog('info', message, options),
    warn: (message, options) => writeLog('warn', message, options),
    error: (message, options) => writeLog('error', message, options)
};
