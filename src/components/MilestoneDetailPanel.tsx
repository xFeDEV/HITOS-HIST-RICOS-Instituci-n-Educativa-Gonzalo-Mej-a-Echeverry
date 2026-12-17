import { useEffect, useRef, useState } from 'react';
import {
  BookOpen, ChevronDown, Headphones, Images, Maximize2, Pause, Play, School, Trophy, Users,
} from 'lucide-react';
import { HistoricalMilestone } from '../types/timeline';
import { VOICES_ARCHIVE_DATA, VoiceTestimonyProfile } from '../data/voicesAndFarm';
import { ActiveAudioPlayback } from './AudioPlayerDock';

interface MilestoneDetailPanelProps {
  milestone: HistoricalMilestone;
  onOpenFullStory: (triggerEl: HTMLButtonElement) => void;
  onOpenLightbox: (mediaIndex: number, triggerEl: HTMLElement) => void;
  activePlayback: ActiveAudioPlayback | null;
  isAudioPlaying: boolean;
  onPlayVoice: (profile: VoiceTestimonyProfile) => void;
  onTogglePlayPause: () => void;
}

const categories = { Comunidad: Users, Institución: School, Logros: Trophy };

export function MilestoneDetailPanel({
  milestone, onOpenFullStory, onOpenLightbox,
  activePlayback, isAudioPlaying, onPlayVoice, onTogglePlayPause,
}: MilestoneDetailPanelProps) {
  const [showVoices, setShowVoices] = useState(false);
  const tray = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (showVoices) tray.current?.scrollIntoView({ block: 'nearest' });
  }, [showVoices]);

  const voices = VOICES_ARCHIVE_DATA.filter((voice) => voice.relatedMilestoneIds.includes(milestone.id));
  const photo = milestone.media[0];
  const Category = categories[milestone.category];

  return (
    <article id="selected-story" className="history-story" data-theme={milestone.theme} aria-labelledby="story-title">
      <div className="story-copy">
        <div className="story-meta">
          <strong>{milestone.periodLabel}</strong>
          <span><Category size={16} aria-hidden="true" /> {milestone.category}</span>
        </div>
        <h3 id="story-title" className="font-serif-display">{milestone.headline}</h3>
        <p>{milestone.intro}</p>
        <div className="story-actions">
          <button id="story-details" className="history-button primary" onClick={(event) => onOpenFullStory(event.currentTarget)}>
            <BookOpen size={18} aria-hidden="true" /> Ver detalles
          </button>
          {voices.length > 0 && (
            <button
              className="history-button"
              aria-expanded={showVoices}
              aria-controls="story-voices"
              onClick={() => setShowVoices(!showVoices)}
            >
              <Headphones size={18} aria-hidden="true" />
              Escuchar relatos
              <ChevronDown size={15} aria-hidden="true" />
            </button>
          )}
        </div>
      </div>

      <div id="story-voices" ref={tray} hidden={!showVoices} className="story-voices">
        {voices.map((voice) => {
          const current = activePlayback?.profile.id === voice.id;
          const playing = current && isAudioPlaying;
          const Action = playing ? Pause : Play;
          return (
            <button
              key={voice.id}
              onClick={() => current ? onTogglePlayPause() : onPlayVoice(voice)}
            >
              <Action size={17} fill="currentColor" aria-hidden="true" />
              <span className="sr-only">{playing ? 'Pausar' : 'Escuchar'}</span>
              <span>{voice.name}<small>{voice.sede}</small></span>
            </button>
          );
        })}
      </div>

      {photo && (
        <button
          className="story-photo"
          onClick={(event) => onOpenLightbox(0, event.currentTarget)}
          aria-label={`Ver galería de ${milestone.media.length} imágenes. ${photo.title}. ${photo.yearOrPeriod}`}
        >
          <img src={photo.url} alt={photo.alt} />
          <span className="photo-zoom"><Maximize2 size={17} aria-hidden="true" /></span>
          <span className="photo-caption">
            <span>{photo.yearOrPeriod}</span>
            <span><Images size={17} aria-hidden="true" />{milestone.media.length} imágenes</span>
          </span>
        </button>
      )}
    </article>
  );
}
