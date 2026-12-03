import { useCallback, useEffect, useRef, useState } from 'react';
import { normalizeApiError } from '../utils/errorHandler';
import { visualizeCircuit } from '../services/circuitVisualizerService';

export const useCircuitVisualizer = (circuit) => {
  const circuitIdentifier = circuit?.slug || circuit?._id;
  const requestIdRef = useRef(0);
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  useEffect(() => {
    requestIdRef.current += 1;
    setResult(null);
    setLoading(false);
    setError(null);
  }, [circuitIdentifier]);

  useEffect(() => () => {
    requestIdRef.current += 1;
  }, []);

  const generateVisualization = useCallback(async () => {
    if (!circuitIdentifier) {
      setError('No se pudo identificar el circuito.');
      return;
    }

    const requestId = ++requestIdRef.current;
    setLoading(true);
    setError(null);

    try {
      const visualization = await visualizeCircuit(circuitIdentifier);
      if (requestIdRef.current === requestId) setResult(visualization);
    } catch (requestError) {
      if (requestIdRef.current === requestId) {
        setResult(null);
        setError(normalizeApiError(requestError).message);
      }
    } finally {
      if (requestIdRef.current === requestId) setLoading(false);
    }
  }, [circuitIdentifier]);

  return { result, loading, error, generateVisualization };
};
