import { create } from 'zustand';
import { WorkerManager, SemanticStateEngine, type EmbeddingProvider } from 'semantic-state-estimator';
import { semanticMiddleware } from 'semantic-state-estimator/zustand';

// Initialize the engine with the local WebWorker for zero-latency tracking
const workerManager = new WorkerManager();

// WorkerManager returns null when the model is not yet ready; we filter it out
// here so SemanticStateEngine receives only valid embeddings.
const provider: EmbeddingProvider = {
  getEmbedding: async (text: string) => {
    const result = await workerManager.getEmbedding(text);
    if (result === null) return new Float32Array(0);
    return result;
  },
};
export const engine = new SemanticStateEngine({
  provider,
  alpha: 0.6,         // Fast reaction to errors
  driftThreshold: 0.75,
});

type CheckoutState = {
  plan: 'monthly' | 'yearly';
  paymentErrors: number;
  setPlan: (plan: 'monthly' | 'yearly') => void;
  triggerPaymentError: () => void;
};

// Wrap the store in semantic middleware
export const useCheckoutStore = create<CheckoutState>(
  semanticMiddleware(
    engine,
    (next, prev) => {
      // Map UI clicks to AI meaning
      if (next.plan !== prev.plan) return `User is exploring ${next.plan} pricing options.`;
      if (next.paymentErrors > prev.paymentErrors) return 'User attempted to pay but encountered a critical card decline error.';
      return null; // Ignore noise
    },
    (set) => ({
      plan: 'monthly',
      paymentErrors: 0,
      setPlan: (plan) => set({ plan }),
      triggerPaymentError: () => set((s) => ({ paymentErrors: s.paymentErrors + 1 })),
    })
  )
);
