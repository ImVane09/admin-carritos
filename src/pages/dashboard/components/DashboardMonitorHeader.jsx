import { formatTimeWithSeconds } from "../../../utils/dateUtils";

const LAST_UPDATE_PLACEHOLDER = "conectando...";

const HEADER_STYLE = {
  display: "flex",
  justifyContent: "space-between",
  alignItems: "center",
  borderBottom: "1px solid var(--border-color)",
  paddingBottom: "1.25rem",
  marginBottom: "1.25rem",
  flexWrap: "wrap",
  gap: "1rem",
};

const TITLE_STYLE = {
  fontSize: "1.45rem",
  fontWeight: 800,
  color: "var(--primary-main)",
  margin: 0,
  letterSpacing: "-0.3px",
};

const SUBTITLE_STYLE = {
  margin: "0.25rem 0 0",
  color: "var(--text-secondary)",
  fontSize: "0.95rem",
};

const STATUS_GROUP_STYLE = {
  display: "flex",
  alignItems: "center",
  gap: "0.75rem",
  flexWrap: "wrap",
};

const SYNC_BADGE_STYLE = {
  color: "var(--text-primary)",
  background: "var(--border-light)",
  border: "1px solid var(--border-color)",
  padding: "0.5rem 1rem",
  borderRadius: "0.75rem",
};

export default function DashboardMonitorHeader({ lastUpdate }) {
  return (
    <div className="hero-panel-head" style={HEADER_STYLE}>
      <div>
        <h2 style={TITLE_STYLE}>Monitoreo Satelital en Tiempo Real</h2>
        <p style={SUBTITLE_STYLE}>
          Seguimiento de carritos activos y destinos predeterminados del campus.
        </p>
      </div>
      <div style={STATUS_GROUP_STYLE}>
        <div className="pulse-indicator">
          <div className="pulse-dot" />
          <span>SISTEMA EN VIVO</span>
        </div>
        <div className="welcome-banner-date" style={SYNC_BADGE_STYLE}>
          <i className="pi pi-clock" style={{ color: "var(--primary-light)" }} />
          <span>
            Sincronizado: {lastUpdate ? formatTimeWithSeconds(lastUpdate) : LAST_UPDATE_PLACEHOLDER}
          </span>
        </div>
      </div>
    </div>
  );
}
