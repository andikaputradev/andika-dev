import pino, { type DestinationStream, type Logger } from 'pino';

export type AppLogger = Logger;

const redactPaths = [
  'req.headers.authorization',
  'req.headers.cookie',
  'headers.authorization',
  'headers.cookie',
  '*.password',
  '*.token',
  '*.secret',
  '*.apiKey',
  '*.authorization',
  '*.cookie',
  '*.email',
  '*.whatsapp',
  '*.phone',
  '*.totp',
  '*.code',
  'password',
  'token',
  'secret',
  'email',
  'whatsapp',
];

export interface LoggerOptions {
  level: string;
  service?: string;
  environment?: string;
  release?: string | undefined;
}

export function createLogger(options: LoggerOptions, destination?: DestinationStream): AppLogger {
  return pino(
    {
      level: options.level,
      base: {
        service: options.service ?? 'andikadev-web',
        env: options.environment ?? 'development',
        release: options.release ?? 'local',
      },
      redact: { paths: redactPaths, censor: '[REDACTED]' },
      timestamp: pino.stdTimeFunctions.isoTime,
      formatters: { level: (label) => ({ level: label }) },
    },
    destination,
  );
}
