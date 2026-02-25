import { useState, useEffect, useRef } from 'react';
import { type Snapshot } from 'semantic-state-estimator';
import { engine } from './store';
import OpenAI from 'openai';

const apiKey = import.meta.env.VITE_OPENAI_API_KEY as string | undefined;

// Custom hook that subscribes to the engine without triggering infinite renders.
// useSyncExternalStore would loop because getSnapshot() returns a new object each call.
function useSemanticSnapshot(): Snapshot {
  const [snapshot, setSnapshot] = useState<Snapshot>(() => engine.getSnapshot());
  const prevSummaryRef = useRef(snapshot.semanticSummary);

  useEffect(() => {
    const unsubscribe = engine.subscribe(() => {
      const next = engine.getSnapshot();
      if (next.semanticSummary !== prevSummaryRef.current) {
        prevSummaryRef.current = next.semanticSummary;
        setSnapshot(next);
      }
    });
    return unsubscribe;
  }, []);

  return snapshot;
}

export function ProactiveCopilot() {
  const [chatMessage, setChatMessage] = useState<string | null>(null);

  // Hook into the mathematical semantic state
  const snapshot = useSemanticSnapshot();

  useEffect(() => {
    // If the user's vibe becomes volatile (e.g., getting errors), wake up the AI
    if (snapshot.semanticSummary === 'volatile' && !chatMessage) {
      generateProactiveHelp();
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [snapshot.semanticSummary]);

  const generateProactiveHelp = async () => {
    if (!apiKey) {
      setChatMessage(
        "I noticed your card keeps getting declined. Sometimes this happens with international banks. Would you like to switch to PayPal or another payment method?"
      );
      return;
    }

    setChatMessage('Typing...');

    const openai = new OpenAI({ apiKey, dangerouslyAllowBrowser: true });

    const prompt = `You are a helpful customer support AI.
The user is currently on the checkout page.
Their current semantic state is "volatile/frustrated" due to payment errors.
Write a friendly, empathetic 2-sentence message offering alternative payment methods.`;

    try {
      const response = await openai.chat.completions.create({
        model: 'gpt-4o-mini',
        messages: [{ role: 'system', content: prompt }],
      });
      setChatMessage(response.choices[0].message.content);
    } catch {
      setChatMessage(
        "I noticed your card keeps getting declined. Sometimes this happens with international banks. Would you like to switch to PayPal or another payment method?"
      );
    }
  };

  if (!chatMessage) return null;

  return (
    <div className="copilot-bubble">
      <div className="copilot-header">🤖 <strong>AI Copilot</strong></div>
      <p className="copilot-message">{chatMessage}</p>
      <div className="copilot-debug">
        Semantic Health: {(snapshot.healthScore * 100).toFixed(0)}% &nbsp;|&nbsp; State: <em>{snapshot.semanticSummary}</em>
      </div>
      <button className="copilot-dismiss" onClick={() => setChatMessage(null)}>Dismiss</button>
    </div>
  );
}
