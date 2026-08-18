import { ChevronLeft, ChevronRight } from 'lucide-react';

import { MAX_VISIBLE_PAGES } from '../constants';

/** Page numbers to render, windowed around the current page. */
function visiblePages(currentPage, totalPages) {
  const allPages = Array.from({ length: totalPages }, (_, index) => index + 1);
  if (totalPages <= MAX_VISIBLE_PAGES) return allPages;

  const edge = Math.floor(MAX_VISIBLE_PAGES / 2);
  if (currentPage <= edge + 1) return allPages.slice(0, MAX_VISIBLE_PAGES);
  if (currentPage >= totalPages - edge) return allPages.slice(-MAX_VISIBLE_PAGES);
  return allPages.filter((page) => Math.abs(page - currentPage) <= edge);
}

/** Numbered pager for the transcript history. */
export default function Pagination({ currentPage, totalPages, onChange }) {
  if (totalPages <= 1) return null;

  const isFirst = currentPage === 1;
  const isLast = currentPage === totalPages;
  const hasHiddenTail = totalPages > MAX_VISIBLE_PAGES && currentPage < totalPages - 2;

  return (
    <nav aria-label="Transcript history" className="flex justify-center gap-1 mt-3">
      <button
        type="button"
        aria-label="Previous result"
        className={`px-1.5 py-0.5 rounded ${
          isFirst
            ? 'bg-gray-50 text-gray-300'
            : 'bg-gray-100 text-gray-700 hover:scale-105 hover:bg-gray-200'
        }`}
        onClick={() => onChange(currentPage - 1)}
        disabled={isFirst}
      >
        <ChevronLeft />
      </button>

      {visiblePages(currentPage, totalPages).map((page) => (
        <button
          type="button"
          key={page}
          aria-current={page === currentPage ? 'page' : undefined}
          onClick={() => onChange(page)}
          className={`px-2 py-0.5 rounded hover:cursor-pointer ${
            page === currentPage ? 'bg-blue-100' : 'bg-gray-100'
          }`}
        >
          {page}
        </button>
      ))}

      {hasHiddenTail && (
        <span className="font-medium tracking-wider text-gray-600">...</span>
      )}

      <button
        type="button"
        aria-label="Next result"
        className={`px-1.5 py-0.5 rounded ${
          isLast
            ? 'bg-gray-50 text-gray-300'
            : 'bg-gray-100 text-gray-700 hover:scale-105 hover:bg-gray-200'
        }`}
        onClick={() => onChange(currentPage + 1)}
        disabled={isLast}
      >
        <ChevronRight />
      </button>
    </nav>
  );
}
