import { ReactNode, useEffect, useRef } from 'react';
import {
  Activity, ArrowLeft, ArrowRight, Footprints, House, Leaf, Network,
  School, SearchX, Sprout, Trees, Trophy,
} from 'lucide-react';
import { HistoricalMilestone } from '../types/timeline';

interface TimelineSectionProps {
  children: ReactNode;
  milestones: HistoricalMilestone[];
  currentIndex: number;
  onSelectMilestone: (id: string) => void;
  onResetFilters: () => void;
}

const icons = {
  origins: House, farm: Sprout, school: School, village: Trees, sports: Trophy,
  move: Footprints, quake: Activity, union: Network, future: Leaf,
};

function dateLabel(milestone: HistoricalMilestone) {
  const [from, to] = milestone.years;
  const label = from === to ? String(from) : `${from}–${to}`;
  return milestone.periodLabel.startsWith('c.') ? `≈ ${label}` : label;
}

export function TimelineSection({
  milestones, currentIndex, onSelectMilestone, onResetFilters, children,
}: TimelineSectionProps) {
  const rail = useRef<HTMLOListElement>(null);
  const current = milestones[currentIndex];

  // Centrar solo la fila de fechas, sin desplazar la página al buscar o filtrar.
  useEffect(() => {
    const list = rail.current;
    const item = list?.children[currentIndex] as HTMLElement | undefined;
    if (!list || !item) return;
    const center = () => {
      list.scrollTo({ left: item.offsetLeft + (item.offsetWidth - list.clientWidth) / 2 });
    };
    const resize = new ResizeObserver(center);
    resize.observe(list);
    return () => resize.disconnect();
  }, [currentIndex, milestones]);

  if (!current) {
    return (
      <div className="history-empty" role="status">
        <SearchX size={36} aria-hidden="true" />
        <h3 className="font-serif-display">No encontramos hitos con estos filtros</h3>
        <button className="history-button primary" onClick={onResetFilters}>Ver todos los hitos</button>
      </div>
    );
  }

  function select(index: number, focus = false) {
    if (!milestones[index]) return;
    onSelectMilestone(milestones[index].id);
    if (focus) rail.current?.children[index].querySelector('button')?.focus({ preventScroll: true });
  }

  function continueReading(index: number) {
    select(index, true);
    rail.current?.scrollIntoView({ block: 'start' });
  }

  return (
    <>
      <nav className="history-track" aria-label="Elegir un hito">
        <button
          className="track-step"
          aria-label="Hito anterior"
          disabled={currentIndex === 0}
          onClick={() => select(currentIndex - 1)}
        >
          <ArrowLeft aria-hidden="true" />
        </button>
        <ol ref={rail} className="history-rail">
          {milestones.map((item, index) => {
            const Icon = icons[item.theme];
            const selected = currentIndex === index;
            return (
              <li key={item.id} data-theme={item.theme}>
                <button
                  aria-current={selected ? 'step' : undefined}
                  aria-controls="selected-story"
                  aria-label={`${item.periodLabel}, ${item.shortTitle}`}
                  title={item.headline}
                  tabIndex={selected ? 0 : -1}
                  onClick={() => select(index)}
                  onKeyDown={(event) => {
                    const targets: Record<string, number> = {
                      ArrowRight: index + 1, ArrowLeft: index - 1,
                      Home: 0, End: milestones.length - 1,
                    };
                    if (Object.hasOwnProperty.call(targets, event.key)) {
                      event.preventDefault();
                      select(targets[event.key], true);
                    }
                  }}
                >
                  <span className="track-icon"><Icon aria-hidden="true" /></span>
                  <strong>{dateLabel(item)}</strong>
                  <span className="track-title">{item.shortTitle}</span>
                </button>
              </li>
            );
          })}
        </ol>
        <button
          className="track-step"
          aria-label="Hito siguiente"
          disabled={currentIndex === milestones.length - 1}
          onClick={() => select(currentIndex + 1)}
        >
          <ArrowRight aria-hidden="true" />
        </button>
      </nav>
      <p className="sr-only" role="status">
        Hito {currentIndex + 1} de {milestones.length}. {current.periodLabel}. {current.headline}
      </p>
      {children}
      {milestones.length > 1 && (
        <div className="story-nav">
          {currentIndex > 0 && (
            <button onClick={() => continueReading(currentIndex - 1)}>
              <ArrowLeft size={18} aria-hidden="true" /> Hito anterior
            </button>
          )}
          {currentIndex < milestones.length - 1 && (
            <button className="story-next" onClick={() => continueReading(currentIndex + 1)}>
              Siguiente hito <ArrowRight size={18} aria-hidden="true" />
            </button>
          )}
        </div>
      )}
    </>
  );
}
