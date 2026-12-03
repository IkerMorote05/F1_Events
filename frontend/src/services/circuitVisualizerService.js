import { aiApi } from './aiApi';

export const visualizeCircuit = async (circuitIdentifier) => {
  const response = await aiApi.post(
    `/circuits/${encodeURIComponent(circuitIdentifier)}/visualize`,
    {}
  );

  if (!response.data?.success) {
    throw new Error(response.data?.error || 'No se pudo visualizar el circuito.');
  }

  return response.data;
};
