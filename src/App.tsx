import { useState, useMemo, useEffect, useRef } from 'react';
import { MILESTONES_DATA } from './data/milestones';
import { VoiceTestimonyProfile } from './data/voicesAndFarm';
import { MilestoneMedia } from './types/timeline';
import { Header, NavSectionId } from './components/Header';
import { HeroSection } from './components/HeroSection';
import { FilterBar, FilterCategoryOption } from './components/FilterBar';
import { TimelineSection } from './components/TimelineSection';
import { MilestoneDetailPanel } from './components/MilestoneDetailPanel';
import { InstitutionSection } from './components/InstitutionSection';
import { FullStoryModal } from './components/FullStoryModal';
import { MediaLightboxModal } from './components/MediaLightboxModal';
import {
  AudioPlayerDock,
  ActiveAudioPlayback,
} from './components/AudioPlayerDock';
import './history.css';

const sortedMilestones = [...MILESTONES_DATA].sort((a, b) => a.year - b.year);
const minYear = Math.min(...sortedMilestones.map((m) => m.years[0]));
const maxYear = Math.max(...sortedMilestones.map((m) => m.years[1]));
const availableSedes = [...new Set(sortedMilestones.flatMap((m) => m.sedes))];

function normalize(text: string) {
  return text.toLocaleLowerCase('es').normalize('NFD').replace(/\p{M}/gu, '');
}

export function App() {
  // Estados de filtrado y búsqueda
  const [selectedCategory, setSelectedCategory] =
    useState<FilterCategoryOption>('Todos');
  const [selectedSede, setSelectedSede] = useState<string>('Todas las sedes');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [rangeStart, setRangeStart] = useState<number>(minYear);
  const [rangeEnd, setRangeEnd] = useState<number>(maxYear);

  const [selectedMilestoneId, setSelectedMilestoneId] = useState<string | null>(
    sortedMilestones[0].id
  );

  // Navegación de secciones del encabezado
  const [activeSection, setActiveSection] = useState<NavSectionId>('historia');

  useEffect(() => {
    const institution = document.getElementById('la-institucion');
    if (!institution) return;
    const observer = new IntersectionObserver(([entry]) => {
      setActiveSection(entry.isIntersecting ? 'institucion' : 'historia');
    }, { rootMargin: '0px 0px -60% 0px' });
    observer.observe(institution);
    return () => observer.disconnect();
  }, []);

  // Estado global del reproductor de archivo oral (grabaciones originales + marcas de tiempo)
  const [activePlayback, setActivePlayback] =
    useState<ActiveAudioPlayback | null>(null);
  const [isAudioPlaying, setIsAudioPlaying] = useState<boolean>(false);

  // Estados de ventanas modales y retorno de foco accesible
  const [isFullStoryOpen, setIsFullStoryOpen] = useState(false);
  const [lightboxState, setLightboxState] = useState<{
    isOpen: boolean;
    mediaList: MilestoneMedia[];
    index: number;
    contextTitle?: string;
  }>({
    isOpen: false,
    mediaList: [],
    index: 0,
  });

  const storyTrigger = useRef<HTMLElement | null>(null);
  const imageTrigger = useRef<HTMLElement | null>(null);

  const visibleMilestones = useMemo(() => {
    const query = normalize(searchQuery.trim());
    const year = /^\d{4}$/.test(query) ? Number(query) : null;
    return sortedMilestones.filter((m) => {
      if (selectedCategory !== 'Todos' && m.category !== selectedCategory) return false;
      if (selectedSede !== 'Todas las sedes' && !m.sedes.includes(selectedSede)) return false;
      const [start, end] = m.years;
      if (end < rangeStart || start > rangeEnd) return false;
      if (!query) return true;
      if (year !== null) return year >= start && year <= end;
      return [
        m.title, m.shortTitle, m.headline, m.intro, m.summary, m.periodLabel, m.category,
        ...m.sedes, ...m.fullDescription, ...m.keyFacts,
        ...m.testimonies.flatMap((t) => [t.quote, t.authorRole]),
      ].some((text) => normalize(text).includes(query));
    });
  }, [selectedCategory, selectedSede, rangeStart, rangeEnd, searchQuery]);

  // Sincronización automática: si un filtro oculta el evento seleccionado, selecciona el primero disponible
  useEffect(() => {
    if (visibleMilestones.length === 0) {
      setSelectedMilestoneId(null);
      return;
    }
    const stillVisible = visibleMilestones.some(
      (m) => m.id === selectedMilestoneId
    );
    if (!stillVisible) {
      setSelectedMilestoneId(visibleMilestones[0].id);
    }
  }, [visibleMilestones, selectedMilestoneId]);

  const selectedMilestone = useMemo(
    () =>
      visibleMilestones.find((m) => m.id === selectedMilestoneId) ||
      visibleMilestones[0] ||
      null,
    [visibleMilestones, selectedMilestoneId]
  );

  const currentIndex = useMemo(() => {
    if (!selectedMilestone) return -1;
    return visibleMilestones.findIndex((m) => m.id === selectedMilestone.id);
  }, [visibleMilestones, selectedMilestone]);

  const hasPrev = currentIndex > 0;
  const hasNext =
    currentIndex >= 0 && currentIndex < visibleMilestones.length - 1;

  const handlePrevMilestone = () => {
    if (hasPrev) {
      setSelectedMilestoneId(visibleMilestones[currentIndex - 1].id);
    }
  };

  const handleNextMilestone = () => {
    if (hasNext) {
      setSelectedMilestoneId(visibleMilestones[currentIndex + 1].id);
    }
  };

  const handleResetFilters = () => {
    setSelectedCategory('Todos');
    setSelectedSede('Todas las sedes');
    setSearchQuery('');
    setRangeStart(minYear);
    setRangeEnd(maxYear);
    setSelectedMilestoneId(sortedMilestones[0].id);
  };

  // Navegación suave a secciones reales desde el encabezado
  const handleNavigateSection = (section: NavSectionId) => {
    const targetId = section === 'historia' ? 'nuestra-historia' : 'la-institucion';
    const el = document.getElementById(targetId);
    if (el) {
      el.scrollIntoView();
    }
  };

  // Reproducción de cualquier voz y marca de tiempo
  const handlePlayVoice = (
    profile: VoiceTestimonyProfile,
    trackIndex: number = 0,
    startSeconds: number = 0
  ) => {
    setActivePlayback({
      profile,
      trackIndex,
      startSeconds,
      autoPlay: true,
      triggerTimestamp: Date.now(),
    });
    setIsAudioPlaying(true);
  };

  const handleTogglePlayPause = () => {
    setIsAudioPlaying((prev) => !prev);
  };

  const handleSelectTrackIndexInDock = (
    trackIndex: number,
    startSeconds: number = 0
  ) => {
    setActivePlayback((prev) =>
      prev
        ? {
            ...prev,
            trackIndex,
            startSeconds,
            autoPlay: true,
            triggerTimestamp: Date.now(),
          }
        : null
    );
    setIsAudioPlaying(true);
  };

  // Gestión de foco al abrir y cerrar modales
  const handleOpenFullStory = (triggerEl: HTMLElement | null) => {
    storyTrigger.current = triggerEl;
    setIsFullStoryOpen(true);
  };

  const handleCloseFullStory = () => {
    setIsFullStoryOpen(false);
    requestAnimationFrame(() => {
      const trigger = storyTrigger.current;
      if (trigger?.isConnected) trigger.focus();
      else document.getElementById('story-details')?.focus();
    });
  };

  const handleOpenMilestoneLightbox = (
    mediaIndex: number,
    triggerEl: HTMLElement | null
  ) => {
    if (!selectedMilestone) return;
    imageTrigger.current = triggerEl;
    setLightboxState({
      isOpen: true,
      mediaList: selectedMilestone.media,
      index: mediaIndex,
      contextTitle: `${selectedMilestone.periodLabel} · ${selectedMilestone.shortTitle}`,
    });
  };

  const handleCloseLightbox = () => {
    setLightboxState((prev) => ({ ...prev, isOpen: false }));
    requestAnimationFrame(() => imageTrigger.current?.focus());
  };

  const handleSelectMilestoneAndScrollTop = (milestoneId: string) => {
    const target = sortedMilestones.find((m) => m.id === milestoneId);
    if (target) {
      if (
        selectedCategory !== 'Todos' &&
        target.category !== selectedCategory
      ) {
        setSelectedCategory('Todos');
      }
      if (
        selectedSede !== 'Todas las sedes' &&
        !target.sedes.includes(selectedSede)
      ) {
        setSelectedSede('Todas las sedes');
      }
      if (target.years[1] < rangeStart || target.years[0] > rangeEnd) {
        setRangeStart(minYear);
        setRangeEnd(maxYear);
      }
      setSearchQuery('');
      setSelectedMilestoneId(milestoneId);
      handleNavigateSection('historia');
    }
  };

  const handleFilterBySedeFromInstitution = (sedeName: string) => {
    setSelectedCategory('Todos');
    setSearchQuery('');
    setRangeStart(minYear);
    setRangeEnd(maxYear);
    setSelectedSede(sedeName);
    handleNavigateSection('historia');
  };

  return (
    <div
      className={`history-page min-h-screen flex flex-col ${
        activePlayback ? 'pb-20' : ''
      }`}
    >
      {/* Encabezado Principal */}
      <Header
        activeSection={activeSection}
        onNavigate={handleNavigateSection}
      />

      {/* Contenido Principal */}
      <main id="nuestra-historia" className="flex-1">
        {/* Portada Editorial */}
        <HeroSection />

        <section className="history-width history-browser" aria-labelledby="timeline-title">
          <FilterBar
            selectedCategory={selectedCategory}
            onSelectCategory={setSelectedCategory}
            searchQuery={searchQuery}
            onSearchChange={setSearchQuery}
            selectedSede={selectedSede}
            onSelectSede={setSelectedSede}
            availableSedes={availableSedes}
            minYear={minYear}
            maxYear={maxYear}
            rangeStart={rangeStart}
            rangeEnd={rangeEnd}
            onStartChange={setRangeStart}
            onEndChange={setRangeEnd}
            onResetFilters={handleResetFilters}
            currentIndex={currentIndex}
            totalVisible={visibleMilestones.length}
          />
          <TimelineSection
            milestones={visibleMilestones}
            currentIndex={currentIndex}
            onSelectMilestone={setSelectedMilestoneId}
            onResetFilters={handleResetFilters}
          >
            {selectedMilestone && (
              <MilestoneDetailPanel
                key={selectedMilestone.id}
                milestone={selectedMilestone}
                onOpenFullStory={handleOpenFullStory}
                onOpenLightbox={handleOpenMilestoneLightbox}
                activePlayback={activePlayback}
                isAudioPlaying={isAudioPlaying}
                onPlayVoice={handlePlayVoice}
                onTogglePlayPause={handleTogglePlayPause}
              />
            )}
          </TimelineSection>
        </section>

        {/* Sección Real: La Institución y sus 6 Sedes */}
        <InstitutionSection
          onFilterBySede={handleFilterBySedeFromInstitution}
        />
      </main>

      {/* Pie de página institucional con logos ampliados */}
      <footer className="border-t border-[#C7BFA8] bg-[#EAE3D2] py-10 px-4 sm:px-8 text-xs text-[#3D4A41]">
        <div className="max-w-[1280px] mx-auto flex flex-col lg:flex-row items-center justify-between gap-8">
          <div className="flex items-center gap-4 sm:gap-5">
            <img
              src="/assets/img/logo_gonzalo.png"
              alt="Escudo Institución Educativa Gonzalo Mejía Echeverry"
              className="h-16 sm:h-20 md:h-24 w-auto object-contain drop-shadow-2xs"
            />
            <div>
              <strong className="font-serif-display text-base sm:text-lg text-[#113826] block">
                Institución Educativa Gonzalo Mejía Echeverry
              </strong>
              <span className="text-xs sm:text-sm text-[#4A524C]">
                Corregimiento de Altagracia, Pereira, Risaralda · NIT 891408309-6
              </span>
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-center gap-4 sm:gap-5">
            <img
              src="/assets/img/logo_semillero.png"
              alt="Semillero de Investigación IEGME"
              title="Semillero de Investigación IEGME"
              className="h-14 sm:h-18 md:h-20 w-auto object-contain drop-shadow-2xs"
            />
            <div className="h-12 w-px bg-[#C7BFA8] hidden sm:block" aria-hidden="true" />
            <img
              src="/assets/img/logo_etno.png"
              alt="Licenciatura en Etnoeducación y Desarrollo Comunitario"
              title="Licenciatura en Etnoeducación y Desarrollo Comunitario"
              className="h-14 sm:h-18 md:h-20 w-auto object-contain drop-shadow-2xs"
            />
            <div className="h-12 w-px bg-[#C7BFA8] hidden sm:block" aria-hidden="true" />
            <img
              src="/assets/img/logo-utp.png"
              alt="Universidad Tecnológica de Pereira"
              title="Universidad Tecnológica de Pereira"
              className="h-12 sm:h-15 md:h-17 w-auto object-contain drop-shadow-2xs"
            />
            <div className="text-left max-w-xs pl-2">
              <span className="font-semibold text-[#113826] block text-xs sm:text-sm">
                Tejido de Memoria Comunitaria
              </span>
              <span className="text-[11px] sm:text-xs text-[#5A625C] block">
                Semillero de Investigación · Licenciatura en Etnoeducación · UTP (2026)
              </span>
            </div>
          </div>
        </div>
      </footer>

      {/* Modal: Ver Historia Completa (con reproductor de voces y marcas de tiempo del hito) */}
      <FullStoryModal
        milestone={selectedMilestone}
        isOpen={isFullStoryOpen}
        onClose={handleCloseFullStory}
        onPrev={handlePrevMilestone}
        onNext={handleNextMilestone}
        hasPrev={hasPrev}
        hasNext={hasNext}
        onOpenLightbox={handleOpenMilestoneLightbox}
        activePlayback={activePlayback}
        isAudioPlaying={isAudioPlaying}
        onPlayVoice={handlePlayVoice}
        onTogglePlayPause={handleTogglePlayPause}
      />

      {/* Modal: Visor / Ampliación de Fotografías y Láminas */}
      <MediaLightboxModal
        mediaList={lightboxState.mediaList}
        initialIndex={lightboxState.index}
        isOpen={lightboxState.isOpen}
        onClose={handleCloseLightbox}
        contextTitle={lightboxState.contextTitle}
      />

      {/* Reproductor Flotante Persistente de Grabaciones Originales y Transcripciones */}
      <AudioPlayerDock
        playback={activePlayback}
        isPlaying={isAudioPlaying}
        onPlayPauseChange={setIsAudioPlaying}
        onSelectTrackIndex={handleSelectTrackIndexInDock}
        onClose={() => {
          setIsAudioPlaying(false);
          setActivePlayback(null);
        }}
        onNavigateToMilestone={handleSelectMilestoneAndScrollTop}
      />
    </div>
  );
}

export default App;
