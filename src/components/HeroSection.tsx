export function HeroSection() {
  return (
    <section aria-labelledby="hero-heading" className="history-hero">
      <p className="history-kicker">Memoria colectiva</p>
      <h1 id="hero-heading" className="font-serif-display">
        Una historia <span>que <em>nos une<svg viewBox="0 0 210 16" aria-hidden="true">
          <path fill="currentColor" d="M1 12C43 0 136-4 209 10c-58-5-148-5-202 6l5-4z" />
        </svg></em></span>
      </h1>
      <p className="history-location">
        Institución Educativa Gonzalo Mejía Echeverry
        <span aria-hidden="true"> · </span>
        <span>Corregimiento de Altagracia, Pereira</span>
      </p>
    </section>
  );
}
