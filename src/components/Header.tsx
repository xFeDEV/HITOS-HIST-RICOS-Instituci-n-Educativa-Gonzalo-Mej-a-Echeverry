export type NavSectionId = 'historia' | 'institucion';

interface HeaderProps {
  activeSection: NavSectionId;
  onNavigate: (section: NavSectionId) => void;
}

const sections = [
  { id: 'historia', label: 'Nuestra historia', href: '#nuestra-historia' },
  { id: 'institucion', label: 'La institución', href: '#la-institucion' },
] as const;

export function Header({ activeSection, onNavigate }: HeaderProps) {
  return (
    <header className="history-header">
      <div className="history-width">
        <a
          className="school-name font-serif-display"
          href="#nuestra-historia"
          onClick={(e) => {
            e.preventDefault();
            onNavigate('historia');
          }}
        >
          <img src="/assets/img/logo_gonzalo.png" alt="Escudo" />
          <span>Institución Educativa<br />Gonzalo Mejía Echeverry</span>
        </a>

        <nav aria-label="Navegación principal">
          {sections.map(({ id, href, label }) => (
            <a
              key={id}
              href={href}
              aria-current={activeSection === id ? 'location' : undefined}
              onClick={(e) => {
                e.preventDefault();
                onNavigate(id);
              }}
            >
              {label}
            </a>
          ))}
        </nav>

        <div className="school-partners">
          <img src="/assets/img/logo_semillero.png" alt="Semillero de Investigación IEGME" />
          <img src="/assets/img/logo_etno.png" alt="Licenciatura en Etnoeducación y Desarrollo Comunitario" />
          <img src="/assets/img/logo-utp.png" alt="Universidad Tecnológica de Pereira" />
        </div>
      </div>
    </header>
  );
}
