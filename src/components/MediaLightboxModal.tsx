import { useLayoutEffect, useRef, useState } from 'react';
import { ChevronLeft, ChevronRight, X, ZoomIn, ZoomOut } from 'lucide-react';
import { MilestoneMedia } from '../types/timeline';
import { useModalDialog } from './useModalDialog';

interface MediaLightboxModalProps {
  mediaList: MilestoneMedia[];
  initialIndex: number;
  isOpen: boolean;
  onClose: () => void;
  contextTitle?: string;
}

export function MediaLightboxModal(props: MediaLightboxModalProps) {
  if (!props.isOpen || !props.mediaList.length) return null;
  return <ImageViewer key={props.initialIndex} {...props} />;
}

function ImageViewer({
  mediaList,
  initialIndex,
  isOpen,
  onClose,
  contextTitle,
}: MediaLightboxModalProps) {
  const dialog = useModalDialog(isOpen, onClose);
  const [currentIndex, setCurrentIndex] = useState(initialIndex);
  const [zoomed, setZoomed] = useState(false);
  const stage = useRef<HTMLDivElement>(null);
  const activeThumb = useRef<HTMLButtonElement>(null);
  const item = mediaList[currentIndex];
  const count = mediaList.length;

  useLayoutEffect(() => {
    const frame = stage.current;
    if (!frame) return;
    frame.scrollLeft = (frame.scrollWidth - frame.clientWidth) / 2;
    frame.scrollTop = (frame.scrollHeight - frame.clientHeight) / 2;
  }, [zoomed, currentIndex]);

  useLayoutEffect(() => {
    activeThumb.current?.scrollIntoView({ block: 'nearest', inline: 'nearest' });
  }, [currentIndex]);

  function selectImage(index: number) {
    setZoomed(false);
    setCurrentIndex((index + count) % count);
  }

  function toggleZoom() {
    setZoomed((value) => !value);
  }

  return (
    <dialog
      {...dialog}
      aria-label="Visor de imágenes"
      className="m-auto w-full max-w-5xl max-h-[95dvh] overflow-hidden rounded-2xl bg-[#fffdf7] text-[#104e46] shadow-2xl backdrop:bg-[#082e2b]/80 backdrop:backdrop-blur-xs [&_button]:cursor-pointer"
      onKeyDown={(event) => {
        if (count < 2 || !['ArrowLeft', 'ArrowRight'].includes(event.key)) return;
        event.preventDefault();
        selectImage(currentIndex + (event.key === 'ArrowLeft' ? -1 : 1));
      }}
    >
      <div className="flex h-[92dvh] max-h-[960px] flex-col">
        <header className="flex shrink-0 items-center gap-2 px-3 py-1.5 text-sm font-semibold sm:px-5">
          <span className="shrink-0 tabular-nums" aria-live="polite">
            Imagen {currentIndex + 1} de {count}
          </span>
          <span className="ml-2 hidden truncate border-l border-[#104e46]/20 pl-4 font-normal sm:block">
            {contextTitle}
          </span>
          <button
            type="button"
            onClick={onClose}
            aria-label="Cerrar visor de imágenes"
            className="order-last grid size-11 shrink-0 place-items-center rounded-full bg-[#104e46]/5 hover:bg-[#104e46]/15"
          >
            <X size={20} />
          </button>
          <button
            type="button"
            onClick={toggleZoom}
            className="ml-auto flex min-h-11 shrink-0 items-center gap-1.5 rounded-full px-2 hover:bg-[#104e46]/10 sm:px-4"
          >
            {zoomed ? <ZoomOut size={18} /> : <ZoomIn size={18} />}
            {zoomed ? 'Ajustar' : 'Ampliar'}
          </button>
        </header>

        <div className="relative min-h-0 flex-1 bg-[#0c2825]">
          <div ref={stage} className="size-full overflow-auto overscroll-contain">
            <button
              type="button"
              onClick={toggleZoom}
              aria-label={zoomed ? 'Ajustar imagen' : 'Ampliar imagen'}
              className={`block outline-offset-[-3px] focus-visible:outline-white ${
                zoomed ? 'size-[200%] cursor-zoom-out!' : 'size-full cursor-zoom-in!'
              }`}
            >
              <img src={item.url} alt={item.alt} className="size-full object-contain" />
            </button>
          </div>
          {count > 1 && (
            <>
              <button
                type="button"
                onClick={() => selectImage(currentIndex - 1)}
                aria-label="Imagen anterior"
                className="absolute top-1/2 left-2 grid size-11 -translate-y-1/2 place-items-center rounded-full bg-black/50 text-white hover:bg-black/75 sm:left-4"
              >
                <ChevronLeft size={24} />
              </button>
              <button
                type="button"
                onClick={() => selectImage(currentIndex + 1)}
                aria-label="Siguiente imagen"
                className="absolute top-1/2 right-2 grid size-11 -translate-y-1/2 place-items-center rounded-full bg-black/50 text-white hover:bg-black/75 sm:right-4"
              >
                <ChevronRight size={24} />
              </button>
            </>
          )}
        </div>

        {count > 1 && (
          <div className="flex shrink-0 gap-2 overflow-x-auto overscroll-contain p-3 [@media(max-height:500px)]:hidden">
            {mediaList.map((image, index) => (
              <button
                key={image.id}
                type="button"
                ref={index === currentIndex ? activeThumb : null}
                onClick={() => selectImage(index)}
                aria-current={index === currentIndex}
                aria-label={`Imagen ${index + 1}: ${image.title}`}
                className="h-11 w-16 shrink-0 overflow-hidden rounded-lg opacity-65 first:ml-auto last:mr-auto hover:opacity-100 aria-current:opacity-100 aria-current:ring-2 aria-current:ring-[#ae4729] aria-current:ring-offset-2"
              >
                <img src={image.url} alt="" className="size-full object-cover" />
              </button>
            ))}
          </div>
        )}

        <div
          key={item.id}
          className="max-h-[30dvh] shrink-0 space-y-1 overflow-y-auto overscroll-contain px-4 pt-2 pb-4 text-sm sm:px-6"
          tabIndex={0}
          aria-label="Información de la imagen"
          role="region"
        >
          <p className="text-xs font-semibold text-[#a34429]">
            {item.assetTypeLabel} · {item.yearOrPeriod}
          </p>
          <h2 className="font-serif-display text-lg font-bold leading-tight sm:text-xl">
            {item.title}
          </h2>
          <p className="text-[#25413b]">{item.caption}</p>
          <p className="text-xs text-[#52675f]">
            <strong>Fuente</strong> · {item.source}
          </p>
        </div>
      </div>
    </dialog>
  );
}
