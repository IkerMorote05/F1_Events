import React, { useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { CalendarDays, Ticket } from 'lucide-react';
import { formatPrice } from '../../utils/formatters';

export const TicketDurationSelector = ({ tickets = [], raceName = 'Carrera', compact = false }) => {
  const navigate = useNavigate();
  const [selectedByDuration, setSelectedByDuration] = useState({});

  const optionsByDuration = useMemo(() => ({
    1: tickets.filter((ticket) => Number(ticket.duration) === 1),
    3: tickets.filter((ticket) => Number(ticket.duration) === 3),
  }), [tickets]);

  useEffect(() => {
    setSelectedByDuration((current) => {
      const next = {};
      [1, 3].forEach((duration) => {
        const options = optionsByDuration[duration];
        const currentSku = current[duration];
        const matchesCurrent = options.some((ticket) => (ticket.sku || ticket._id) === currentSku);
        next[duration] = matchesCurrent
          ? currentSku
          : (options[0]?.sku || options[0]?._id || '');
      });
      return next;
    });
  }, [optionsByDuration]);

  const getVariantLabel = (ticket) => {
    const entry = ticket.category?.categoriaEntrada?.categoriaEntrada;
    const stand = ticket.category?.categoriaGrada?.categoriaGrada;
    return [entry, stand].filter(Boolean).join(' · ') || ticket.category?.sku || 'Variante';
  };

  return (
    <div className={`ticket-duration-grid${compact ? ' is-compact' : ''}`}>
      {[1, 3].map((duration) => {
        const options = optionsByDuration[duration];
        const selectedSku = selectedByDuration[duration];
        const selected = options.find((ticket) => (ticket.sku || ticket._id) === selectedSku) || options[0];

        return (
          <article key={duration} className="ticket-duration-card">
            <div className="ticket-duration-heading">
              <span className="ticket-duration-icon" aria-hidden="true">
                {duration === 1 ? <Ticket size={18} /> : <CalendarDays size={18} />}
              </span>
              <div>
                <span>{raceName}</span>
                <h3>{duration} {duration === 1 ? 'día' : 'días'}</h3>
              </div>
            </div>

            {options.length > 0 ? (
              <>
                <label className="ticket-variant-field">
                  <span>Variante</span>
                  <select
                    value={selectedSku || ''}
                    onChange={(event) => setSelectedByDuration((current) => ({
                      ...current,
                      [duration]: event.target.value,
                    }))}
                  >
                    {options.map((ticket) => {
                      const value = ticket.sku || ticket._id;
                      return (
                        <option key={ticket._id || value} value={value}>
                          {getVariantLabel(ticket)}
                        </option>
                      );
                    })}
                  </select>
                </label>

                {selected ? (
                  <div className="ticket-duration-footer">
                    <div>
                      <span className="ticket-duration-price">{formatPrice(selected.price)}</span>
                      <span className="ticket-duration-availability">
                        {selected.availabilityConfigured
                          ? `${selected.availableQuantity ?? 0} disponibles`
                          : 'Disponibilidad pendiente'}
                      </span>
                    </div>
                    <button
                      type="button"
                      className="btn-primary home-card-cta"
                      onClick={() => navigate(`/shop/${encodeURIComponent(selected.sku || selected._id)}`)}
                    >
                      Seleccionar
                    </button>
                  </div>
                ) : null}
              </>
            ) : (
              <p className="ticket-duration-empty">No hay entradas de {duration} {duration === 1 ? 'día' : 'días'}.</p>
            )}
          </article>
        );
      })}
    </div>
  );
};
