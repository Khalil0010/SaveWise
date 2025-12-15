export interface AppConfig {
  nodeEnv: string;
  logLevel: string;
  appPort: number;
}

export function loadAppConfig(): AppConfig {
  return {
    nodeEnv: process.env.NODE_ENV || 'development',
    logLevel: process.env.LOG_LEVEL || 'info',
    appPort: parseInt(process.env.APP_PORT || '3000', 10),
  };
}
