import { useLayoutEffect, useRef } from 'react';
import {
  AlertTriangle,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Headphones,
  Images,
  MapPin,
  Pause,
  Play,
  X,
  ZoomIn,
} from 'lucide-react';
import { HistoricalMilestone } from '../types/timeline';
import {
  VOICES_ARCHIVE_DATA,
  VoiceTestimonyProfile,
} from '../data/voicesAndFarm';
import { ActiveAudioPlayback } from './AudioPlayerDock';
import { useModalDialog } from './useModalDialog';

interface FullStoryModalProps {
  milestone: HistoricalMilestone | null;
  isOpen: boolean;
  onClose: () => void;
  onPrev: () => void;
  onNext: () => void;
  hasPrev: boolean;
  hasNext: boolean;
  onOpenLightbox: (mediaIndex: number, triggerEl: HTMLElement | null) => void;
  activePlayback?: ActiveAudioPlayback | null;
  isAudioPlaying?: boolean;
  onPlayVoice?: (
    profile: VoiceTestimonyProfile,
    trackIndex?: number,
    startSeconds?: number
  ) => void;
  onTogglePlayPause?: () => void;
}

export function FullStoryModal({
  milestone,
  isOpen,
  onClose,
  onPrev,
  onNext,
  hasPrev,
  hasNext,
  onOpenLightbox,
  activePlayback,
  isAudioPlaying,
  onPlayVoice,
  onTogglePlayPause,
}: FullStoryModalProps) {
  const dialog = useModalDialog(isOpen && !!milestone, onClose);
  const title = useRef<HTMLHeadingElement>(null);

  useLayoutEffect(() => {
    if (isOpen) title.current?.focus({ preventScroll: true });
  }, [isOpen, milestone?.id]);

  if (!isOpen || !milestone) return null;

  const paragraphs = milestone.fullDescription.filter(
    (text) => text.trim() && text.trim().toLowerCase() !== 'borrador'
  );
  const voices = VOICES_ARCHIVE_DATA.filter((voice) =>
    voice.relatedMilestoneIds.includes(milestone.id)
  );
  const pending = milestone.verificationStatus === 'ejemplo';
  const { media } = milestone;

  return (
    <dialog
      {...dialog}
      aria-labelledby="modal-story-title"
      className="m-auto w-full max-w-3xl max-h-[95dvh] overflow-hidden rounded-3xl bg-[#fffdf7] text-[#104e46] shadow-2xl backdrop:bg-[#082e2b]/65 backdrop:backdrop-blur-xs [&_button]:cursor-pointer [&_button:disabled]:cursor-default"
    >
      <div className="flex max-h-[95dvh] flex-col">
        <header className="flex shrink-0 items-center justify-between gap-2 border-b border-[#104e46]/15 px-4 py-2 sm:px-8">
          <div className="flex flex-wrap items-center gap-x-4">
            <span className="font-bold text-[#a34429]">{milestone.periodLabel}</span>
            <span className="text-xs font-bold uppercase tracking-widest">{milestone.category}</span>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Cerrar historia"
            className="grid size-11 shrink-0 place-items-center rounded-full bg-[#104e46]/5 hover:bg-[#104e46]/15"
          >
            <X size={20} />
          </button>
        </header>

        {/* Al cambiar de hito se reinician el desplazamiento y las secciones abiertas. */}
        <article
          key={milestone.id}
          className="space-y-6 overflow-y-auto overscroll-contain px-5 py-6 sm:px-8 sm:py-8"
        >
          <div className="space-y-3">
            <h2
              id="modal-story-title"
              ref={title}
              tabIndex={-1}
              className="font-serif-display text-2xl font-bold leading-tight outline-none sm:text-[32px]"
            >
              {milestone.title}
            </h2>
            <p className="flex items-start gap-1.5 text-sm font-medium text-[#536b60]">
              <MapPin size={16} className="mt-0.5 shrink-0" aria-hidden="true" />
              {milestone.sedes.join(' · ')}
            </p>
            {(paragraphs.length ? paragraphs : [milestone.summary]).map((text, index) => (
              <p key={index} className="font-serif-editorial text-lg leading-relaxed text-[#25413b]">
                {text}
              </p>
            ))}
            {pending && (
              <p className="flex gap-2 rounded-xl bg-[#fceddd] p-3 text-sm text-[#86371e]">
                <AlertTriangle size={18} className="shrink-0" aria-hidden="true" />
                <span>
                  <strong>Contenido de ejemplo pendiente de validación. </strong>
                  {milestone.verificationNote}
                </span>
              </p>
            )}
            {!pending && milestone.verificationNote && (
              <p className="text-sm italic text-[#52675f]">{milestone.verificationNote}</p>
            )}
          </div>

          {media.length > 0 && (
            <section aria-label="Archivo visual">
              <div className="flex items-center justify-between gap-2">
                <h3 className="font-serif-display text-xl font-bold">Archivo visual</h3>
                <button
                  type="button"
                  className="flex min-h-11 items-center gap-2 rounded-lg text-sm font-semibold text-[#a34429] hover:underline"
                  onClick={(e) => onOpenLightbox(0, e.currentTarget)}
                >
                  <Images size={17} aria-hidden="true" />
                  Ver {media.length} {media.length === 1 ? 'imagen' : 'imágenes'}
                </button>
              </div>
              <div className="grid grid-cols-4 gap-1.5 sm:gap-3">
                {media.slice(0, 4).map((item, index) => (
                  <button
                    type="button"
                    key={item.id}
                    onClick={(e) => onOpenLightbox(index, e.currentTarget)}
                    className="group relative aspect-square overflow-hidden rounded-xl bg-[#f2eadc] sm:aspect-4/3"
                    aria-label={`Ampliar imagen: ${item.title} (${item.yearOrPeriod})`}
                    title={`${item.title} · ${item.yearOrPeriod}`}
                  >
                    <img
                      src={item.url}
                      alt={item.alt}
                      className="size-full object-cover transition-transform duration-300 group-hover:scale-105"
                    />
                    {index === 3 && media.length > 4 ? (
                      <span className="absolute inset-0 grid place-items-center bg-[#082e2b]/65 text-xl font-bold text-white">
                        +{media.length - 3}
                      </span>
                    ) : (
                      <ZoomIn size={28} className="absolute right-2 bottom-2 hidden rounded-full bg-black/50 p-1.5 text-white sm:block" />
                    )}
                  </button>
                ))}
              </div>
            </section>
          )}

          {milestone.testimonies.length > 0 && (
            <section className="space-y-4">
              <h3 className="font-serif-display text-xl font-bold">Recuerdos de la comunidad</h3>
              {milestone.testimonies.map((testimony, index) => (
                <blockquote key={index} className="border-l-2 border-[#c86b48] pl-4">
                  <p className="font-serif-editorial text-base leading-relaxed text-[#25413b] italic sm:text-lg">
                    “{testimony.quote}”
                  </p>
                  <footer className="mt-2 text-sm font-semibold">
                    {testimony.authorRole}
                    <span className="block text-xs font-normal text-[#52675f]">
                      {testimony.sede} · {testimony.code}
                    </span>
                  </footer>
                </blockquote>
              ))}
            </section>
          )}

          {onPlayVoice && voices.length > 0 && (
            <section className="space-y-2">
              <h3 className="flex items-center gap-2 font-serif-display text-xl font-bold">
                <Headphones size={20} aria-hidden="true" />
                Entrevistas relacionadas
              </h3>
              <p className="pb-1 text-sm text-[#52675f]">
                Abre una entrevista para escuchar sus partes o elegir un fragmento.
              </p>
              {voices.map((voice) => {
                const selected = activePlayback?.profile.id === voice.id;
                const playing = selected && isAudioPlaying;
                const action = playing ? 'Pausar' : selected ? 'Reanudar' : 'Escuchar';
                return (
                  <div key={voice.id} className="flex items-start gap-2 rounded-2xl bg-[#edf2eb] p-3">
                    <button
                      type="button"
                      aria-label={`${action} entrevista de ${voice.name}`}
                      onClick={() => selected && onTogglePlayPause
                        ? onTogglePlayPause()
                        : onPlayVoice(voice, 0, 0)}
                      className="grid size-11 shrink-0 place-items-center rounded-full bg-[#104e46] text-white hover:bg-[#17665c]"
                    >
                      {playing ? <Pause size={16} fill="currentColor" /> : <Play size={16} fill="currentColor" />}
                    </button>
                    <details className="group min-w-0 flex-1">
                      <summary className="flex min-h-11 cursor-pointer list-none items-center justify-between gap-2">
                        <span>
                          <strong className="block text-sm sm:text-base">{voice.name}</strong>
                          <span className="block text-xs text-[#496358] sm:text-sm">{voice.sede}</span>
                        </span>
                        <ChevronDown size={18} className="shrink-0 group-open:rotate-180" />
                      </summary>
                      <p className="mt-1 text-sm">{voice.role} · {voice.code}</p>
                      {voice.tracks.map((track, trackIndex) => (
                        <div key={track.id} className="mt-3 space-y-1.5">
                          <button
                            type="button"
                            aria-current={selected && activePlayback.trackIndex === trackIndex}
                            onClick={() => onPlayVoice(voice, trackIndex, 0)}
                            className="flex min-h-11 w-full items-center gap-2 rounded-xl bg-white p-2.5 text-left text-sm font-bold hover:underline aria-current:bg-[#104e46] aria-current:text-white"
                          >
                            <Play size={14} className="shrink-0" fill="currentColor" />
                            {track.label}
                          </button>
                          {track.segments?.map((segment) => (
                            <button
                              key={segment.startSeconds}
                              type="button"
                              onClick={() => onPlayVoice(voice, trackIndex, segment.startSeconds)}
                              className="block w-full rounded-xl p-2.5 text-left text-sm hover:bg-white"
                            >
                              <span className="inline-flex items-center gap-1 font-bold text-[#9c4026]">
                                <Play size={12} fill="currentColor" />
                                {segment.timeLabel}
                              </span>
                              <strong className="block">{segment.topic}</strong>
                              <span className="text-[#38564d]">“{segment.text}”</span>
                            </button>
                          ))}
                        </div>
                      ))}
                    </details>
                  </div>
                );
              })}
            </section>
          )}

          <section>
            <h3 className="mb-3 font-serif-display text-xl font-bold">Hechos destacados</h3>
            <ul className="list-disc space-y-2 pl-5 text-[15px] leading-relaxed text-[#25413b] marker:text-[#a34429]">
              {milestone.keyFacts.map((fact, index) => <li key={index}>{fact}</li>)}
            </ul>
          </section>

          <section className="border-t border-[#104e46]/15 pt-4">
            <h3 className="mb-2 font-bold">Fuentes documentales y orales</h3>
            <ul className="space-y-2 text-sm text-[#52675f]">
              {milestone.documentarySources.map((source, index) => <li key={index}>{source}</li>)}
            </ul>
          </section>
        </article>

        <footer className="flex shrink-0 items-center justify-between gap-2 border-t border-[#104e46]/15 px-4 py-2 text-sm font-semibold sm:px-8">
          <button
            type="button"
            onClick={onPrev}
            disabled={!hasPrev}
            className="flex min-h-11 items-center gap-1 rounded-full px-2 enabled:hover:bg-[#104e46]/10 disabled:opacity-40"
          >
            <ChevronLeft size={18} /> Hito anterior
          </button>
          <button
            type="button"
            onClick={onNext}
            disabled={!hasNext}
            className="flex min-h-11 items-center gap-1 rounded-full bg-[#104e46] px-3 text-white enabled:hover:bg-[#17665c] disabled:opacity-40 sm:px-5"
          >
            Siguiente hito <ChevronRight size={18} />
          </button>
        </footer>
      </div>
    </dialog>
  );
}
