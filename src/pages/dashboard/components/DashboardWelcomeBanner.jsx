import { formatDateLongWeekday } from "../../../utils/dateUtils";

export default function DashboardWelcomeBanner() {
  return (
    <div className="dashboard-welcome-banner">
      <div className="welcome-banner-content">
        <h1>¡Bienvenido, Administrador!</h1>
        <p>
          Monitoreo unificado de la red de carritos y destinos del campus
          universitario.
        </p>
      </div>
      <div className="welcome-banner-date">
        <i className="pi pi-calendar" />
        <span>{formatDateLongWeekday(new Date())}</span>
      </div>
    </div>
  );
}
