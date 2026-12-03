import React from 'react';
import { Info, Route, Sparkles } from 'lucide-react';
import { useCircuitVisualizer } from '../../hooks/useCircuitVisualizer';

const formatAnalysis = (analysis) => String(analysis || '')
  .replace(/^\s*(?:-{3,}|_{3,}|\*{3,})\s*$/gm, '')
  .replace(/^\s*\|(?:\s*:?-+:?\s*\|)+\s*$/gm, '')
  .replace(/^\s*\|/gm, '')
  .replace(/\|\s*$/gm, '')
  .replace(/\s*\|\s*/g, ' · ')
  .replace(/\*\*(.*?)\*\*/g, '$1')
  .replace(/\*([^*\n]+)\*/g, '$1')
  .replace(/^\s{0,3}#{1,6}\s*/gm, '')
  .replace(/^\s*>\s?/gm, '')
  .replace(/^\s*[-*]\s+/gm, '• ')
  .replace(/\n{3,}/g, '\n\n')
  .trim();

export const CircuitVisualizer = ({ circuit }) => {
  const { result, loading, error, generateVisualization } = useCircuitVisualizer(circuit);
  const hasCoordinates = Array.isArray(circuit.coordinates) && circuit.coordinates.length >= 3;
  const svgContent = result?.image?.content;
  const imageUrl = svgContent
    ? `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svgContent)}`
    : null;

  return (
    <section
      className="details-gallery-section circuit-visualizer"
      aria-labelledby="circuit-visualizer-title"
      aria-busy={loading}
    >
      <header className="circuit-visualizer-header">
        <div className="circuit-visualizer-heading">
          <span className="circuit-visualizer-icon" aria-hidden="true">
            <Route size={18} />
          </span>
          <div>
            <p className="circuit-detail-section-kicker">Experiencia interactiva</p>
            <h2 id="circuit-visualizer-title">Explora el circuito</h2>
            <p>Genera un esquema y un análisis a partir de los datos disponibles.</p>
          </div>
        </div>
        <button
          type="button"
          className="btn-primary"
          onClick={generateVisualization}
          disabled={loading}
        >
          <Sparkles size={16} aria-hidden="true" />
          {loading ? 'Analizando…' : 'Analizar circuito'}
        </button>
      </header>

      {!hasCoordinates && !result ? (
        <p className="circuit-visualizer-message" role="status">
          <Info size={17} aria-hidden="true" />
          <span>No hay coordenadas del trazado; el esquema será conceptual y no representará el recorrido real.</span>
        </p>
      ) : null}
      {error ? <p className="circuit-visualizer-error" role="alert">{error}</p> : null}
      {result ? (
        <div className="circuit-visualizer-content">
          {imageUrl ? (
            <figure className="circuit-visualizer-image">
              <img
                src={imageUrl}
                alt={`${result.image?.isIllustrative ? 'Esquema conceptual' : 'Trazado'} del circuito ${circuit.nombre}`}
              />
              <figcaption>
                {result.image?.isIllustrative
                  ? 'Esquema conceptual; no representa la geometría real del circuito.'
                  : 'Trazado generado a partir de las coordenadas del circuito.'}
              </figcaption>
            </figure>
          ) : null}
          {result.analysis ? (
            <section className="circuit-visualizer-analysis" aria-label="Análisis del circuito">
              <div className="circuit-visualizer-analysis-heading">
                <span className="circuit-detail-stat-icon"><Sparkles size={17} aria-hidden="true" /></span>
                <div>
                  <p className="circuit-detail-section-kicker">Análisis inteligente</p>
                  <h3>Información del circuito</h3>
                </div>
              </div>
              <p className="circuit-visualizer-analysis-copy">{formatAnalysis(result.analysis)}</p>
            </section>
          ) : null}
        </div>
      ) : null}
    </section>
  );
};
