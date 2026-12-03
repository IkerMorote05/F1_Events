import React, { useState } from 'react';

const PAGE_SIZE = 10;

const getTextContent = (value) => {
  if (value == null || typeof value === 'boolean') return '';
  if (typeof value === 'string' || typeof value === 'number') return String(value);
  if (Array.isArray(value)) return value.map(getTextContent).join(' ');
  if (React.isValidElement(value)) return getTextContent(value.props.children);
  return '';
};

const getCellValue = (row, column) => (
  column.render ? column.render(row) : row[column.key]
);

const isActionColumn = (column) => (
  ['action', 'actions', 'acciones'].includes(String(column.key).toLowerCase())
);

export const DataTable = ({ columns, rows, rowKey, emptyMessage, interactive = true }) => {
  const [sort, setSort] = useState({ key: null, direction: 'asc' });
  const [page, setPage] = useState(1);

  const sortedRows = interactive && sort.key
    ? [...rows].sort((firstRow, secondRow) => {
      const column = columns.find((item) => item.key === sort.key);
      if (!column) return 0;
      const firstValue = getCellValue(firstRow, column);
      const secondValue = getCellValue(secondRow, column);
      const firstText = getTextContent(firstValue);
      const secondText = getTextContent(secondValue);
      const comparison = firstText.localeCompare(secondText, undefined, {
        numeric: true,
        sensitivity: 'base'
      });
      return sort.direction === 'asc' ? comparison : -comparison;
    })
    : rows;

  const totalPages = Math.max(1, Math.ceil(sortedRows.length / PAGE_SIZE));
  const currentPage = Math.min(page, totalPages);
  const visibleRows = interactive
    ? sortedRows.slice((currentPage - 1) * PAGE_SIZE, currentPage * PAGE_SIZE)
    : rows;
  const showPagination = interactive && sortedRows.length > PAGE_SIZE;

  const handleSort = (column) => {
    setSort((currentSort) => ({
      key: column.key,
      direction: currentSort.key === column.key && currentSort.direction === 'asc' ? 'desc' : 'asc'
    }));
    setPage(1);
  };

  return (
    <div className="piloto-table-container data-table-container">
      <table className="f1-table">
        <thead>
          <tr>
            {columns.map((column) => {
              const sortable = interactive && column.sortable !== false && !isActionColumn(column);
              const isSorted = sort.key === column.key;

              return (
                <th
                  key={column.key}
                  scope="col"
                  aria-sort={isSorted ? (sort.direction === 'asc' ? 'ascending' : 'descending') : undefined}
                >
                  {sortable ? (
                    <button
                      type="button"
                      className="data-table-sort-button"
                      onClick={() => handleSort(column)}
                    >
                      {column.label}
                      <span aria-hidden="true">{isSorted ? (sort.direction === 'asc' ? ' ↑' : ' ↓') : ' ↕'}</span>
                    </button>
                  ) : column.label}
                </th>
              );
            })}
          </tr>
        </thead>
        <tbody>
          {sortedRows.length === 0 ? (
            <tr>
              <td colSpan={columns.length} className="piloto-table-empty">{emptyMessage}</td>
            </tr>
          ) : visibleRows.map((row, index) => (
            <tr key={rowKey(row, (currentPage - 1) * PAGE_SIZE + index)}>
              {columns.map((column) => (
                <td key={column.key}>{getCellValue(row, column)}</td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
      {showPagination ? (
        <div className="data-table-pagination" aria-label="Paginación de la tabla">
          <button
            type="button"
            className="btn-secondary"
            onClick={() => setPage(currentPage - 1)}
            disabled={currentPage === 1}
            aria-label="Página anterior"
          >
            Anterior
          </button>
          <span aria-live="polite">Página {currentPage} de {totalPages}</span>
          <button
            type="button"
            className="btn-secondary"
            onClick={() => setPage(currentPage + 1)}
            disabled={currentPage === totalPages}
            aria-label="Página siguiente"
          >
            Siguiente
          </button>
        </div>
      ) : null}
    </div>
  );
};
