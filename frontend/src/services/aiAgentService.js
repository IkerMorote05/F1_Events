import { aiApi } from './aiApi';

export const askAiAgent = async (message, context, history, agent) => {
  const { data } = await aiApi.post('/chat', {
    message,
    history: history.slice(-10),
    agent,
    context
  });

  if (!data?.success || typeof data.response !== 'string') {
    throw new Error(data?.error || 'No se pudo obtener una respuesta del asistente.');
  }

  return data.response;
};
