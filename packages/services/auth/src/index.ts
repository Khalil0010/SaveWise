export interface AuthService {
  initialize(): Promise<void>;
  health(): Promise<boolean>;
}

export async function createAuthService(): Promise<AuthService> {
  return {
    initialize: async () => {
      console.info('[Auth Service] Initializing...');
    },
    health: async () => {
      console.info('[Auth Service] Health check');
      return true;
    },
  };
}
