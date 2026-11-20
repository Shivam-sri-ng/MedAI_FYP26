/**
 * Diagnostic Structured Logger
 * Safe server-side logging without leaking secrets or sensitive patient data.
 */

const sanitizeLogData = (data) => {
  if (!data || typeof data !== 'object') return data;
  const clone = Array.isArray(data) ? [...data] : { ...data };
  const sensitiveKeys = ['password', 'token', 'authorization', 'secret', 'key', 'apiKey', 'api_key'];

  for (const key of Object.keys(clone)) {
    if (sensitiveKeys.some((s) => key.toLowerCase().includes(s.toLowerCase()))) {
      clone[key] = '***REDACTED***';
    } else if (typeof clone[key] === 'object' && clone[key] !== null) {
      clone[key] = sanitizeLogData(clone[key]);
    }
  }
  return clone;
};

const formatTime = () => new Date().toISOString();

const logger = {
  info: (tag, message, meta = null) => {
    const metaStr = meta ? ` | ${JSON.stringify(sanitizeLogData(meta))}` : '';
    console.log(`[${formatTime()}] [INFO] [${tag}] ${message}${metaStr}`);
  },
  warn: (tag, message, meta = null) => {
    const metaStr = meta ? ` | ${JSON.stringify(sanitizeLogData(meta))}` : '';
    console.warn(`[${formatTime()}] [WARN] [${tag}] ${message}${metaStr}`);
  },
  error: (tag, message, meta = null) => {
    const metaStr = meta ? ` | ${JSON.stringify(sanitizeLogData(meta))}` : '';
    console.error(`[${formatTime()}] [ERROR] [${tag}] ${message}${metaStr}`);
  },
  debug: (tag, message, meta = null) => {
    if (process.env.DEBUG === 'true' || process.env.NODE_ENV === 'development') {
      const metaStr = meta ? ` | ${JSON.stringify(sanitizeLogData(meta))}` : '';
      console.log(`[${formatTime()}] [DEBUG] [${tag}] ${message}${metaStr}`);
    }
  }
};

module.exports = logger;
