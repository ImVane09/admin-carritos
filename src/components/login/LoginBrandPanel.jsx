import { ULEAM_HORIZONTAL_LOGO, ULEAM_LOGO_ALT_TEXT } from '../../assets/branding/brandingAssets';

const PANEL_FEATURES = [
  { icon: 'pi pi-map-marker', label: 'Conductores y viajes en tiempo real' },
  { icon: 'pi pi-car', label: 'Vehículos, turnos y destinos del campus' },
  { icon: 'pi pi-chart-bar', label: 'Reportes de uso del servicio' },
];

function BrandFeature({ icon, label }) {
  return (
    <li className="login-brand-feature">
      <span className="login-brand-feature-icon">
        <i className={icon} />
      </span>
      {label}
    </li>
  );
}

export default function LoginBrandPanel() {
  return (
    <div className="login-brand-content">
      <img src={ULEAM_HORIZONTAL_LOGO} alt={ULEAM_LOGO_ALT_TEXT} className="login-institution-logo" />
      <div>
        <h2 className="login-brand-title">Carritos eléctricos del campus</h2>
        <p className="login-brand-tagline">
          Coordina el transporte interno de la matriz Manta desde un solo panel.
        </p>
      </div>
      <ul className="login-brand-features">
        {PANEL_FEATURES.map((feature) => (
          <BrandFeature key={feature.label} icon={feature.icon} label={feature.label} />
        ))}
      </ul>
    </div>
  );
}
