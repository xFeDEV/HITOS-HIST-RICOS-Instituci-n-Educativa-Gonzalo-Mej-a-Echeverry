import React from 'react';

export const HeroSection: React.FC = () => {
  return (
    <section
      aria-labelledby="hero-heading"
      className="relative border-b border-[#C7BFA8] overflow-hidden"
    >
      <div className="max-w-[1280px] mx-auto px-4 sm:px-8 py-4 sm:py-5 relative">
        <div className="grid grid-cols-1 lg:grid-cols-12 items-center gap-4">
          {/* Left Editorial Column */}
          <div className="lg:col-span-7 z-10">
            <p className="text-[11px] sm:text-[12px] font-semibold uppercase tracking-[0.22em] text-[#132A1E] mb-1 pl-4 sm:pl-5">
              MEMORIA COLECTIVA
            </p>

            {/* Vertical Gold Bar + Heading */}
            <div className="flex items-stretch gap-3.5 sm:gap-4">
              <div
                className="w-[5px] bg-[#C59B38] rounded-full shrink-0 my-0.5"
                aria-hidden="true"
              />
              <div>
                <h1
                  id="hero-heading"
                  className="font-serif-display text-3xl sm:text-4xl lg:text-[48px] font-bold text-[#0F3322] leading-[1.06] tracking-tight"
                >
                  Una historia que nos une
                </h1>
              </div>
            </div>

            <p className="mt-2.5 pl-4 sm:pl-5 text-xs sm:text-[13px] font-serif-editorial italic text-[#3D4A41]">
              Institución Educativa Gonzalo Mejía Echeverry · Corregimiento de Altagracia, Pereira
            </p>
          </div>

          {/* Right Architectural Sketch Illustration (fiel a la composición de referencia) */}
          <div
            className="hidden lg:block lg:col-span-5 relative h-[185px] -my-6 pointer-events-none select-none"
            aria-hidden="true"
          >
            <img
              src="/assets/ilustraciones/hero-escuela-altagracia.svg"
              alt=""
              className="w-full h-full object-cover object-right scale-110"
            />
          </div>
        </div>
      </div>
    </section>
  );
};
