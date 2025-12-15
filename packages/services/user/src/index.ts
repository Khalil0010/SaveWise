export interface UserService {
  initialize(): Promise<void>;
  health(): Promise<boolean>;
}

export async function createUserService(): Promise<UserService> {
  return {
    initialize: async () => {
      console.info('[User Service] Initializing...');
    },
    health: async () => {
      console.info('[User Service] Health check');
      return true;
    },
  };
}
