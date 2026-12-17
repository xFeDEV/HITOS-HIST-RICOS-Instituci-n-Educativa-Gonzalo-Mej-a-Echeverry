import { useState } from 'react';
import { Search, SlidersHorizontal, X } from 'lucide-react';
import { MilestoneCategory } from '../types/timeline';

export type FilterCategoryOption = 'Todos' | MilestoneCategory;

interface FilterBarProps {
  selectedCategory: FilterCategoryOption;
  onSelectCategory: (category: FilterCategoryOption) => void;
  searchQuery: string;
  onSearchChange: (query: string) => void;
  selectedSede: string;
  onSelectSede: (sede: string) => void;
  availableSedes: string[];
  minYear: number;
  maxYear: number;
  rangeStart: number;
  rangeEnd: number;
  onStartChange: (year: number) => void;
  onEndChange: (year: number) => void;
  onResetFilters: () => void;
  currentIndex: number;
  totalVisible: number;
}

export function FilterBar({
  selectedCategory, onSelectCategory, searchQuery, onSearchChange,
  selectedSede, onSelectSede, availableSedes, minYear, maxYear,
  rangeStart, rangeEnd, onStartChange, onEndChange, onResetFilters,
  currentIndex, totalVisible,
}: FilterBarProps) {
  const [expanded, setExpanded] = useState(false);
  const years = Array.from({ length: maxYear - minYear + 1 }, (_, i) => minYear + i);
  const filters = [
    selectedCategory !== 'Todos' && selectedCategory,
    selectedSede !== 'Todas las sedes' && selectedSede,
    (rangeStart !== minYear || rangeEnd !== maxYear) && `${rangeStart}–${rangeEnd}`,
  ].filter(Boolean);

  return (
    <>
      <div className="history-toolbar">
        <h2 className="font-serif-display" id="timeline-title">Línea de tiempo</h2>
        <span className="history-counter">
          {totalVisible ? `Hito ${currentIndex + 1} de ${totalVisible}` : 'Sin resultados'}
        </span>
        <label className="history-search">
          <Search size={17} aria-hidden="true" />
          <input
            type="search"
            id="milestone-search"
            placeholder="Buscar hito o año"
            aria-label="Buscar un hito o año"
            value={searchQuery}
            onChange={(e) => onSearchChange(e.target.value)}
          />
        </label>
        <button
          className="history-button filter-toggle"
          aria-expanded={expanded}
          aria-controls="history-filters"
          onClick={() => setExpanded(!expanded)}
        >
          <SlidersHorizontal size={17} aria-hidden="true" />
          Filtros {filters.length > 0 && `(${filters.length})`}
        </button>
      </div>

      <div id="history-filters" hidden={!expanded} className="history-filters">
        <label>
          Categoría
          <select value={selectedCategory} onChange={(e) => onSelectCategory(e.target.value as FilterCategoryOption)}>
            <option value="Todos">Todas las categorías</option>
            <option>Institución</option>
            <option>Comunidad</option>
            <option>Logros</option>
          </select>
        </label>
        <label>
          Sede
          <select id="sede-filter" value={selectedSede} onChange={(e) => onSelectSede(e.target.value)}>
            <option>Todas las sedes</option>
            {availableSedes.map((sede) => <option key={sede}>{sede}</option>)}
          </select>
        </label>
        <label>
          Desde
          <select value={rangeStart} onChange={(e) => onStartChange(Number(e.target.value))}>
            {years.filter((y) => y <= rangeEnd).map((y) => <option key={y}>{y}</option>)}
          </select>
        </label>
        <label>
          Hasta
          <select value={rangeEnd} onChange={(e) => onEndChange(Number(e.target.value))}>
            {years.filter((y) => y >= rangeStart).map((y) => <option key={y}>{y}</option>)}
          </select>
        </label>
      </div>
      {(filters.length > 0 || searchQuery) && (
        <div className="history-reset">
          {!expanded && filters.length > 0 && <span>{filters.join(' · ')}</span>}
          <button onClick={onResetFilters}><X size={15} aria-hidden="true" /> Limpiar filtros</button>
        </div>
      )}
    </>
  );
}
