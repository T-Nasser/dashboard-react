import React from "react";

const Table = ({
  columns = [],
  data = [],
  itemsPerPage = 20,
  isRowExpanded,
  renderSubRow,
}) => {
  const [perPage, setPerPage] = React.useState(itemsPerPage);
  const [currentPage, setCurrentPage] = React.useState(1);
  const paginationRef = React.useRef(null);
  const prevTopRef = React.useRef(null);

  const savePaginationPosition = () => {
    if (paginationRef.current) {
      prevTopRef.current = paginationRef.current.getBoundingClientRect().top;
    }
  };

  const handlePageChange = (newPage) => {
    savePaginationPosition();
    setCurrentPage(newPage);
  };

  const handlePerPageChange = (newPerPage) => {
    savePaginationPosition();
    setPerPage(newPerPage);
    setCurrentPage(1);
  };

  // Mantém a barra de paginação fixa na mesma posição da tela ao trocar de página
  React.useLayoutEffect(() => {
    if (prevTopRef.current !== null && paginationRef.current) {
      const newTop = paginationRef.current.getBoundingClientRect().top;
      const delta = newTop - prevTopRef.current;
      if (delta !== 0) {
        window.scrollBy({ top: delta, behavior: "instant" });
      }
      prevTopRef.current = null;
    }
  }, [currentPage, perPage]);

  // Quando itemsPerPage mudar via prop, atualiza perPage
  React.useEffect(() => {
    setPerPage(itemsPerPage);
  }, [itemsPerPage]);

  // Quando os dados mudarem (ex: busca ou atualização da lista), volta para a página 1
  React.useEffect(() => {
    setCurrentPage(1);
  }, [data]);

  const totalItems = data.length;
  const isPaginated = perPage && perPage > 0;
  const totalPages = isPaginated ? Math.ceil(totalItems / perPage) || 1 : 1;

  // Garante que currentPage não fique além do totalPages se a quantidade de itens diminuir
  React.useEffect(() => {
    if (currentPage > totalPages) {
      setCurrentPage(totalPages);
    }
  }, [totalPages, currentPage]);

  const startIndex = isPaginated ? (currentPage - 1) * perPage : 0;
  const endIndex = isPaginated ? startIndex + perPage : totalItems;
  const currentData = isPaginated ? data.slice(startIndex, endIndex) : data;

  // Gera os números das páginas com reticências para muitas páginas
  const getPageNumbers = () => {
    const pages = [];
    if (totalPages <= 7) {
      for (let i = 1; i <= totalPages; i++) {
        pages.push(i);
      }
    } else {
      if (currentPage <= 4) {
        for (let i = 1; i <= 5; i++) {
          pages.push(i);
        }
        pages.push("...");
        pages.push(totalPages);
      } else if (currentPage >= totalPages - 3) {
        pages.push(1);
        pages.push("...");
        for (let i = totalPages - 4; i <= totalPages; i++) {
          pages.push(i);
        }
      } else {
        pages.push(1);
        pages.push("...");
        pages.push(currentPage - 1);
        pages.push(currentPage);
        pages.push(currentPage + 1);
        pages.push("...");
        pages.push(totalPages);
      }
    }
    return pages;
  };

  return (
    <div className="w-full">
      <div className="overflow-x-auto">
        <table className="w-full">
          <thead>
            <tr className="border-b border-slate-200 dark:border-slate-700">
              {columns.map((column) => (
                <th
                  key={column.accessor}
                  className="
                                    px-4 py-3
                                    text-left
                                    font-semibold
                                    text-slate-600
                                    dark:text-slate-300
                                    "
                >
                  {column.header}
                </th>
              ))}
            </tr>
          </thead>

          <tbody>
            {currentData.map((row, index) => (
              <React.Fragment key={index}>
                <tr
                  className="
                                        border-b
                                        border-slate-100
                                        dark:border-slate-800
                                        hover:bg-slate-50
                                        dark:hover:bg-slate-800
                                    "
                >
                  {columns.map((column) => (
                    <td
                      key={column.accessor}
                      className="px-4 py-3 dark:text-white"
                    >
                      {column.render
                        ? column.render(row)
                        : row[column.accessor]}
                    </td>
                  ))}
                </tr>
                {renderSubRow && isRowExpanded?.(row, index) && (
                  <tr className="bg-slate-50/90 dark:bg-slate-800/40 border-b border-slate-200 dark:border-slate-700">
                    <td colSpan={columns.length} className="px-6 py-4">
                      {renderSubRow(row, index)}
                    </td>
                  </tr>
                )}
              </React.Fragment>
            ))}
          </tbody>
        </table>
      </div>

      {/* Paginação */}
      {isPaginated && totalItems > 0 && (
        <div
          ref={paginationRef}
          className="flex flex-col md:flex-row items-center justify-between gap-4 mt-6 pt-4 border-t border-slate-200 dark:border-slate-700 text-sm"
        >
          <div className="flex flex-wrap items-center gap-4 text-slate-600 dark:text-slate-400">
            <div>
              Mostrando{" "}
              <span className="font-semibold text-slate-800 dark:text-slate-200">
                {startIndex + 1}
              </span>{" "}
              a{" "}
              <span className="font-semibold text-slate-800 dark:text-slate-200">
                {Math.min(endIndex, totalItems)}
              </span>{" "}
              de{" "}
              <span className="font-semibold text-slate-800 dark:text-slate-200">
                {totalItems}
              </span>{" "}
              itens
            </div>

            {/* Seletor de 20 ou 40 itens por página */}
            <div className="flex items-center gap-2">
              <label
                htmlFor="itens-por-pagina"
                className="text-slate-600 dark:text-slate-400"
              >
                Itens por página:
              </label>
              <select
                id="itens-por-pagina"
                value={perPage}
                onChange={(e) => handlePerPageChange(Number(e.target.value))}
                className="px-2.5 py-1 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-800 dark:text-slate-200 font-medium focus:ring-2 focus:ring-blue-500 focus:outline-none cursor-pointer"
              >
                <option value={20}>20</option>
                <option value={40}>40</option>
              </select>
            </div>
          </div>

          {totalPages > 1 && (
            <div className="flex items-center gap-1">
              <button
                type="button"
                onClick={() => handlePageChange(Math.max(currentPage - 1, 1))}
                disabled={currentPage === 1}
                className="px-3 py-1.5 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors cursor-pointer"
              >
                Anterior
              </button>

              {getPageNumbers().map((page, idx) =>
                page === "..." ? (
                  <span
                    key={`dots-${idx}`}
                    className="px-2 py-1.5 text-slate-400 dark:text-slate-500"
                  >
                    ...
                  </span>
                ) : (
                  <button
                    key={page}
                    type="button"
                    onClick={() => handlePageChange(page)}
                    className={`min-w-9 px-3 py-1.5 rounded-lg font-medium transition-colors cursor-pointer ${
                      currentPage === page
                        ? "bg-blue-600 text-white shadow-sm"
                        : "border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-700"
                    }`}
                  >
                    {page}
                  </button>
                ),
              )}

              <button
                type="button"
                onClick={() =>
                  handlePageChange(Math.min(currentPage + 1, totalPages))
                }
                disabled={currentPage === totalPages}
                className="px-3 py-1.5 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors cursor-pointer"
              >
                Próxima
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export default Table;
