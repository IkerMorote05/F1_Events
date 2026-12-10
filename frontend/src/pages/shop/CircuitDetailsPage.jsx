import React, { useCallback } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, CalendarDays, Flag, Gauge, MapPin, Route, Timer, Trophy } from 'lucide-react';
import { DataTable } from '../../components/DataTable';
import { PilotoError } from '../../components/PilotoError';
import { PilotoSkeleton } from '../../components/PilotoSkeleton';
import { EntityGallery } from '../../features/shop/DetailShared';
import { CircuitVisualizer } from '../../features/shop/CircuitVisualizer';
import { AgentChatPanel } from '../../features/shop/AgentChatPanel';
import { TicketDurationSelector } from '../../features/shop/TicketDurationSelector';
import { useAsyncResource } from '../../hooks/useAsyncResource';
import { getCircuitoById } from '../../services/circuitoService';
import { getShopCatalog } from '../../services/shopService';
import { formatDate } from '../../utils/formatters';
import { getCountryPalette } from '../../utils/countryPalette';

export const CircuitDetailsPage = () => {
  const { slug } = useParams();

  const fetchCircuit = useCallback(() => getCircuitoById(slug), [slug]);
  const { data: circuit, loading, error, reload } = useAsyncResource({
    fetcher: fetchCircuit,
    initialData: null,
    enabled: Boolean(slug),
    errorMessage: 'No se pudo cargar el detalle del circuito.'
  });

  const circuitIdentifier = circuit?.slug || circuit?._id;
  const fetchRaces = useCallback(
    () => getShopCatalog({ type: 'race', circuit: circuitIdentifier, limit: 20 }),
    [circuitIdentifier]
  );
  const { data: racesCatalog } = useAsyncResource({
    fetcher: fetchRaces,
    initialData: { items: [] },
    enabled: Boolean(circuitIdentifier),
    errorMessage: 'No se pudieron cargar las carreras del circuito.'
  });

  const fetchTickets = useCallback(
    () => getShopCatalog({ type: 'ticket', circuit: circuitIdentifier, limit: 50 }),
    [circuitIdentifier]
  );
  const { data: ticketsCatalog } = useAsyncResource({
    fetcher: fetchTickets,
    initialData: { items: [] },
    enabled: Boolean(circuitIdentifier),
    errorMessage: 'No se pudieron cargar las entradas del circuito.'
  });

  if (loading) return <PilotoSkeleton resourceName="detalle del circuito" />;
  if (error) return <PilotoError resourceName="detalle del circuito" message={error} onRetry={reload} />;
  if (!circuit) return null;

  const races = racesCatalog?.items || [];
  const tickets = ticketsCatalog?.items || [];
  const circuitLocation = [circuit.location?.ciudad, circuit.location?.pais]
    .filter(Boolean)
    .join(', ');
  const countryPalette = getCountryPalette(circuit.location?.pais);

  const raceColumns = [
    {
      key: 'nombre',
      label: 'Carrera',
      render: (item) => (
        <Link to={`/shop/race/${encodeURIComponent(item.slug || item._id)}`} className="details-inline-link">
          {item.nombre}
        </Link>
      )
    },
    { key: 'fecha', label: 'Fecha', render: (item) => formatDate(item.fecha) },
    { key: 'capacidad', label: 'Capacidad', render: (item) => Number(item.capacidad || 0).toLocaleString('es-ES') },
    { key: 'estado', label: 'Estado', render: (item) => <span className="home-meta-badge">{item.estado || 'En vigor'}</span> }
  ];

  return (
    <section className="page-container home-page details-page circuit-details-page">
      <header
        className="page-header home-hero circuit-detail-hero"
        style={{
          '--circuit-country-color-1': countryPalette[0],
          '--circuit-country-color-2': countryPalette[1],
          '--circuit-country-color-3': countryPalette[2]
        }}
      >
        <div className="circuit-detail-hero-copy">
          <p className="piloto-eyebrow circuit-detail-kicker">
            <span className="circuit-detail-category">
              <Flag size={14} aria-hidden="true" />
              {circuit.categoria?.competicion || 'Fórmula 1'}
            </span>
            <span>Ficha del circuito</span>
          </p>
          <h1>{circuit.nombre}</h1>
          <p className="circuit-detail-location">
            <MapPin size={17} aria-hidden="true" />
            <span>{circuitLocation || 'Ubicación no disponible'}</span>
          </p>
        </div>
        <Link to="/shop?type=circuit" className="btn-outline-red home-hero-cta circuit-detail-back">
          <ArrowLeft size={17} aria-hidden="true" />
          <span>Volver a circuitos</span>
        </Link>
      </header>

      <div className="home-stats-row" aria-label="Especificaciones del circuito">
        <article className="home-stat-card circuit-detail-stat-card">
          <span className="circuit-detail-stat-icon"><Route size={19} aria-hidden="true" /></span>
          <span className="circuit-detail-stat-copy">
            <span className="home-stat-label">Longitud</span>
            <strong className="home-stat-value">{circuit.longitud} km</strong>
          </span>
        </article>
        <article className="home-stat-card circuit-detail-stat-card">
          <span className="circuit-detail-stat-icon"><Flag size={19} aria-hidden="true" /></span>
          <span className="circuit-detail-stat-copy">
            <span className="home-stat-label">Tipo de trazado</span>
            <strong className="home-stat-value">{circuit.tipo?.tipo || '—'}</strong>
          </span>
        </article>
        <article className="home-stat-card circuit-detail-stat-card">
          <span className="circuit-detail-stat-icon"><Gauge size={19} aria-hidden="true" /></span>
          <span className="circuit-detail-stat-copy">
            <span className="home-stat-label">Desgaste</span>
            <strong className="home-stat-value">{circuit.desgaste?.desgaste || '—'}</strong>
          </span>
        </article>
        <article className="home-stat-card circuit-detail-stat-card">
          <span className="circuit-detail-stat-icon"><CalendarDays size={19} aria-hidden="true" /></span>
          <span className="circuit-detail-stat-copy">
            <span className="home-stat-label">Carreras programadas</span>
            <strong className="home-stat-value">{races.length}</strong>
          </span>
        </article>
      </div>

      {(circuit.ultimoGanador || circuit.vueltaRapida?.tiempo) ? (
        <section className="circuit-detail-records" aria-labelledby="circuit-records-title">
          <header className="circuit-detail-section-header">
            <div>
              <p className="circuit-detail-section-kicker">Datos destacados</p>
              <h2 id="circuit-records-title">Récords del circuito</h2>
            </div>
          </header>
          <div className="circuit-detail-record-grid">
            {circuit.ultimoGanador ? (
              <article className="circuit-detail-record">
                <span className="circuit-detail-record-icon"><Trophy size={19} aria-hidden="true" /></span>
                <span className="circuit-detail-record-copy">
                  <span>Último ganador</span>
                  <strong>{circuit.ultimoGanador}</strong>
                </span>
              </article>
            ) : null}
            {circuit.vueltaRapida?.tiempo ? (
              <article className="circuit-detail-record">
                <span className="circuit-detail-record-icon"><Timer size={19} aria-hidden="true" /></span>
                <span className="circuit-detail-record-copy">
                  <span>Vuelta rápida</span>
                  <strong>{circuit.vueltaRapida.tiempo}</strong>
                  {circuit.vueltaRapida.piloto ? <span>Por {circuit.vueltaRapida.piloto}</span> : null}
                </span>
              </article>
            ) : null}
          </div>
        </section>
      ) : null}

      <CircuitVisualizer circuit={circuit} />

      <AgentChatPanel
        agent="circuit_guide"
        title="Circuit Guide"
        description="Pregunta sobre el trazado y sus características."
        placeholder="Pregunta sobre este circuito..."
        context={{
          tipo: 'circuito',
          nombre: circuit.nombre,
          pais: circuit.location?.pais,
          ciudad: circuit.location?.ciudad,
          longitud: circuit.longitud,
          categoria: circuit.categoria?.competicion,
          tipoTrazado: circuit.tipo?.tipo,
          desgaste: circuit.desgaste?.desgaste,
          ultimoGanador: circuit.ultimoGanador,
          vueltaRapida: circuit.vueltaRapida?.tiempo
        }}
      />

      <section className="circuit-detail-section" aria-labelledby="circuit-races-title">
        <header className="circuit-detail-section-header">
          <div>
            <p className="circuit-detail-section-kicker">Calendario</p>
            <h2 id="circuit-races-title">Carreras en este circuito</h2>
            <p className="circuit-detail-section-copy">Próximas citas asociadas a este trazado.</p>
          </div>
          <span className="home-count-badge" aria-label={`${races.length} ${races.length === 1 ? 'carrera' : 'carreras'}`}>
            {races.length}
          </span>
        </header>
        <DataTable
          interactive={false}
          columns={raceColumns}
          rows={races}
          rowKey={(item) => item._id}
          emptyMessage="No hay carreras registradas en este circuito."
        />
      </section>

      <section className="circuit-detail-section" aria-labelledby="circuit-tickets-title">
        <header className="circuit-detail-section-header">
          <div>
            <p className="circuit-detail-section-kicker">Planifica tu visita</p>
            <h2 id="circuit-tickets-title">Entradas disponibles</h2>
            <p className="circuit-detail-section-copy">Opciones de acceso para las carreras de este circuito.</p>
          </div>
          <span className="home-count-badge" aria-label={`${tickets.length} ${tickets.length === 1 ? 'entrada' : 'entradas'}`}>
            {tickets.length}
          </span>
        </header>
        {tickets.length === 0 ? (
          <p className="home-empty-text">No hay entradas disponibles para este circuito.</p>
        ) : (
          <div className="circuit-race-ticket-list">
            {races.map((race) => {
              const raceTickets = tickets.filter((ticket) => {
                const ticketRaceId = String(ticket.race?._id || ticket.race || '');
                return ticketRaceId === String(race._id);
              });
              if (raceTickets.length === 0) return null;
              return (
                <article key={race._id} className="circuit-race-ticket-group">
                  <div className="circuit-race-ticket-title">
                    <div>
                      <span>Gran Premio</span>
                      <h3>{race.nombre}</h3>
                    </div>
                    <span className="home-meta-badge">{formatDate(race.fecha)}</span>
                  </div>
                  <TicketDurationSelector tickets={raceTickets} raceName={race.nombre} compact />
                </article>
              );
            })}
          </div>
        )}
      </section>

      <EntityGallery entity={circuit} title="Imágenes del circuito" />
    </section>
  );
};

export default CircuitDetailsPage;
