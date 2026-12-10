import React, { useEffect, useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Grid3X3, Home, List, Menu } from 'lucide-react';
import { HomeCatalogResults } from '../../features/home/HomeCatalogResults';
import { HomeFilters } from '../../features/home/HomeFilters';
import { useShopCatalog } from '../../hooks/useShopCatalog';
import { useShopHomeResource } from '../../hooks/useShopHome';

export const ShopListPage = () => {
  const navigate = useNavigate();
  const [filtersOpen, setFiltersOpen] = useState(false);
  const [viewMode, setViewMode] = useState(() => {
    const savedView = window.localStorage.getItem('shop-catalog-view');
    return savedView === 'list' ? 'list' : 'grid';
  });
  const catalog = useShopCatalog({ syncWithUrl: true });
  const { data: categories } = useShopHomeResource('categories', {
    initialData: { global: [], circuit: [] }
  });
  const { data: localizaciones } = useShopHomeResource('localizaciones', {
    initialData: []
  });
  const { data: escuderias } = useShopHomeResource('escuderias', {
    initialData: []
  });
  const { data: tickets } = useShopHomeResource('tickets', {
    initialData: []
  });
  const maxTicketPrice = useMemo(() => {
    return tickets.reduce((maximum, ticket) => {
      const price = ticket?.price == null ? NaN : Number(ticket.price);
      return Number.isFinite(price) && price > maximum ? price : maximum;
    }, 0);
  }, [tickets]);

  useEffect(() => {
    if (!filtersOpen) return undefined;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = previousOverflow;
    };
  }, [filtersOpen]);

  const handleSelectTicket = (slug) => {
    navigate(`/shop/${encodeURIComponent(slug)}`);
  };

  return (
    <section className="page-container home-page shop-page">
      <header className="page-header home-hero">
        <div>
          <p className="piloto-eyebrow">FIA Formula One · Tienda</p>
          <h1>Catálogo oficial</h1>
          <p>
            Busca y filtra entradas, carreras, circuitos, pilotos y escuderías activas.
          </p>
        </div>
        <div className="shop-header-actions">
          <div className="shop-view-switch" aria-label="Cambiar vista del catálogo">
            <button
              type="button"
              className={viewMode === 'grid' ? 'is-active' : ''}
              aria-label="Vista en cuadrícula"
              aria-pressed={viewMode === 'grid'}
              onClick={() => {
                setViewMode('grid');
                window.localStorage.setItem('shop-catalog-view', 'grid');
              }}
            >
              <Grid3X3 size={16} aria-hidden="true" />
            </button>
            <button
              type="button"
              className={viewMode === 'list' ? 'is-active' : ''}
              aria-label="Vista en lista"
              aria-pressed={viewMode === 'list'}
              onClick={() => {
                setViewMode('list');
                window.localStorage.setItem('shop-catalog-view', 'list');
              }}
            >
              <List size={16} aria-hidden="true" />
            </button>
          </div>
          <button
            type="button"
            className="btn-outline-red shop-filters-toggle"
            aria-expanded={filtersOpen}
            aria-controls="shop-filters"
            onClick={() => setFiltersOpen((current) => !current)}
          >
            <Menu size={17} aria-hidden="true" />
            <span>Filtros</span>
          </button>
          <Link to="/" className="btn-outline-red home-hero-cta">
            <Home size={17} aria-hidden="true" />
            <span>Volver al inicio</span>
          </Link>
        </div>
      </header>

      {filtersOpen ? (
        <button
          type="button"
          className="shop-filters-backdrop"
          aria-label="Cerrar filtros"
          onClick={() => setFiltersOpen(false)}
        />
      ) : null}

      <div className="home-layout">
        <HomeFilters
          id="shop-filters"
          mobileOpen={filtersOpen}
          onClose={() => setFiltersOpen(false)}
          filters={catalog.filters}
          categories={categories}
          escuderias={escuderias || []}
          localizaciones={localizaciones || []}
          hasActiveFilters={catalog.hasActiveFilters}
          hasInvalidPriceRange={catalog.hasInvalidPriceRange}
          maxTicketPrice={maxTicketPrice}
          onUpdateFilters={catalog.updateFilters}
          onToggleCategory={catalog.toggleCategory}
          onToggleEscuderia={catalog.toggleEscuderia}
          onToggleSort={catalog.toggleSort}
          onResetFilters={catalog.resetFilters}
        />

        <div className="home-content">
          <HomeCatalogResults
            items={catalog.items}
            viewMode={viewMode}
            pagination={catalog.pagination}
            loading={catalog.loading}
            error={catalog.error}
            hasActiveFilters={catalog.hasActiveFilters}
            hasInvalidPriceRange={catalog.hasInvalidPriceRange}
            onRetry={catalog.reload}
            onPageChange={(offset) => catalog.updateFilters({ offset })}
            onSelectTicket={handleSelectTicket}
            onResetFilters={catalog.resetFilters}
          />
        </div>
      </div>
    </section>
  );
};

export default ShopListPage;
