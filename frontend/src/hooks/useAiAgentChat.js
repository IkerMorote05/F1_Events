import { useCallback, useRef, useState } from 'react';
import { askAiAgent } from '../services/aiAgentService';
import { normalizeApiError } from '../utils/errorHandler';

export const useAiAgentChat = (agent) => {
  const [messages, setMessages] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const requestInFlight = useRef(false);

  const sendMessage = useCallback(async (message, context) => {
    const prompt = String(message || '').trim();
    if (!prompt || requestInFlight.current) return null;

    requestInFlight.current = true;
    setMessages((currentMessages) => [...currentMessages, { role: 'user', content: prompt }]);
    setLoading(true);
    setError(null);

    try {
      const response = await askAiAgent(prompt, context, messages, agent);
      setMessages((currentMessages) => [...currentMessages, { role: 'assistant', content: response }]);
      return response;
    } catch (requestError) {
      setError(normalizeApiError(requestError).message);
      return null;
    } finally {
      requestInFlight.current = false;
      setLoading(false);
    }
  }, [agent, messages]);

  return { messages, loading, error, sendMessage };
};
