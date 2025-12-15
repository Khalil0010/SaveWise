export interface NotificationService {
  initialize(): Promise<void>;
  health(): Promise<boolean>;
}

export async function createNotificationService(): Promise<NotificationService> {
  return {
    initialize: async () => {
      console.info('[Notification Service] Initializing...');
    },
    health: async () => {
      console.info('[Notification Service] Health check');
      return true;
    },
  };
}
