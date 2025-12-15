export interface TransactionService {
  initialize(): Promise<void>;
  health(): Promise<boolean>;
}

export async function createTransactionService(): Promise<TransactionService> {
  return {
    initialize: async () => {
      console.info('[Transaction Service] Initializing...');
    },
    health: async () => {
      console.info('[Transaction Service] Health check');
      return true;
    },
  };
}
