export interface BudgetService {
  initialize(): Promise<void>;
  health(): Promise<boolean>;
}

export async function createBudgetService(): Promise<BudgetService> {
  return {
    initialize: async () => {
      console.info('[Budget Service] Initializing...');
    },
    health: async () => {
      console.info('[Budget Service] Health check');
      return true;
    },
  };
}
