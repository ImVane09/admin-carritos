import { Dialog } from "primereact/dialog";
import { Button } from "primereact/button";
import { formatDate } from "../../../../utils/dateUtils";
import { translatePassengerStatus } from "../constants/tripConstants";

/**
 * Componente para renderizar la calificación de estrellas de 1 a 5.
 */
function TripStarRating({ ratingValue }) {
  const roundedRating = Math.round(Number(ratingValue || 0));
  const starElements = [];

  for (let starPositionIndex = 1; starPositionIndex <= 5; starPositionIndex++) {
    const isFilled = starPositionIndex <= roundedRating;
    starElements.push(
      <i
        key={starPositionIndex}
        className={`pi ${isFilled ? "pi-star-fill" : "pi-star"}`}
        style={{
          color: isFilled ? "#fbc02d" : "#bdbdbd",
          marginRight: "2px",
          fontSize: "1rem",
        }}
      />
    );
  }

  return <span>{starElements}</span>;
}

/**
 * Subsección informativa de origen y destino con coordenadas GPS.
 */
function TripRouteSection({
  originAddress,
  originLatitude,
  originLongitude,
  destinationAddress,
  destinationLatitude,
  destinationLongitude,
}) {
  const formattedOriginLat = originLatitude ? Number(originLatitude).toFixed(6) : "—";
  const formattedOriginLng = originLongitude ? Number(originLongitude).toFixed(6) : "—";
  const formattedDestLat = destinationLatitude ? Number(destinationLatitude).toFixed(6) : "—";
  const formattedDestLng = destinationLongitude ? Number(destinationLongitude).toFixed(6) : "—";

  return (
    <div
      style={{
        background: "#f8fafc",
        border: "1px solid #e2e8f0",
        borderRadius: "0.75rem",
        padding: "1.25rem",
      }}
    >
      <h4
        style={{
          margin: "0 0 1rem 0",
          color: "var(--primary-main)",
          display: "flex",
          alignItems: "center",
          gap: "0.5rem",
        }}
      >
        <i className="pi pi-map" /> Información del Trayecto
      </h4>
      <div style={{ display: "flex", flexDirection: "column", gap: "0.75rem" }}>
        <div style={{ display: "flex", gap: "0.75rem" }}>
          <i className="pi pi-map-marker" style={{ color: "#2563eb", marginTop: "0.2rem" }} />
          <div>
            <strong
              style={{
                fontSize: "0.8rem",
                color: "#64748b",
                display: "block",
                textTransform: "uppercase",
              }}
            >
              Punto de Origen
            </strong>
            <span style={{ fontSize: "0.95rem" }}>{originAddress || "Ubicación GPS"}</span>
            <span
              style={{
                display: "block",
                fontSize: "0.8rem",
                color: "#94a3b8",
                marginTop: "0.15rem",
              }}
            >
              Lat: {formattedOriginLat} | Lng: {formattedOriginLng}
            </span>
          </div>
        </div>
        <div
          style={{
            display: "flex",
            gap: "0.75rem",
            borderTop: "1px dashed #e2e8f0",
            paddingTop: "0.75rem",
          }}
        >
          <i className="pi pi-flag-fill" style={{ color: "#ef4444", marginTop: "0.2rem" }} />
          <div>
            <strong
              style={{
                fontSize: "0.8rem",
                color: "#64748b",
                display: "block",
                textTransform: "uppercase",
              }}
            >
              Destino Campus
            </strong>
            <span style={{ fontSize: "0.95rem", fontWeight: 600 }}>
              {destinationAddress || "—"}
            </span>
            <span
              style={{
                display: "block",
                fontSize: "0.8rem",
                color: "#94a3b8",
                marginTop: "0.15rem",
              }}
            >
              Lat: {formattedDestLat} | Lng: {formattedDestLng}
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}

/**
 * Subsección con el listado de pasajeros asociados al viaje.
 */
function TripPassengersSection({ passengersList }) {
  const hasPassengers = passengersList && passengersList.length > 0;

  return (
    <div
      style={{
        background: "#f8fafc",
        border: "1px solid #e2e8f0",
        borderRadius: "0.75rem",
        padding: "1rem",
      }}
    >
      <strong
        style={{
          fontSize: "0.8rem",
          color: "#64748b",
          display: "block",
          textTransform: "uppercase",
          marginBottom: "0.5rem",
        }}
      >
        Pasajeros ({passengersList?.length || 0})
      </strong>
      <div style={{ display: "flex", flexDirection: "column", gap: "0.75rem" }}>
        {hasPassengers ? (
          passengersList.map((passengerRecord) => {
            const initialLetter = (passengerRecord.name || "P").slice(0, 1).toUpperCase();
            const isCancelled = passengerRecord.pivot?.status === "cancelled";

            return (
              <div
                key={passengerRecord.id}
                style={{
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "space-between",
                }}
              >
                <div style={{ display: "flex", alignItems: "center", gap: "0.5rem" }}>
                  <div
                    style={{
                      width: "1.75rem",
                      height: "1.75rem",
                      borderRadius: "50%",
                      background: "#e8f5e9",
                      color: "#2e7d32",
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                      fontWeight: 700,
                      fontSize: "0.8rem",
                    }}
                  >
                    {initialLetter}
                  </div>
                  <span style={{ fontWeight: 600, fontSize: "0.9rem" }}>
                    {passengerRecord.name || "Desconocido"}
                  </span>
                </div>
                <span
                  style={{
                    fontSize: "0.75rem",
                    padding: "2px 6px",
                    borderRadius: "10px",
                    background: isCancelled ? "#ffebee" : "#e3f2fd",
                    color: isCancelled ? "#c62828" : "#1565c0",
                  }}
                >
                  {translatePassengerStatus(passengerRecord.pivot?.status)}
                </span>
              </div>
            );
          })
        ) : (
          <span style={{ color: "#94a3b8", fontStyle: "italic", fontSize: "0.85rem" }}>
            Sin pasajeros registrados
          </span>
        )}
      </div>
    </div>
  );
}

/**
 * Subsección informativa del conductor asignado.
 */
function TripDriverSection({ driverRecord }) {
  if (!driverRecord) {
    return (
      <div
        style={{
          background: "#f8fafc",
          border: "1px solid #e2e8f0",
          borderRadius: "0.75rem",
          padding: "1rem",
        }}
      >
        <strong
          style={{
            fontSize: "0.8rem",
            color: "#64748b",
            display: "block",
            textTransform: "uppercase",
            marginBottom: "0.5rem",
          }}
        >
          Conductor
        </strong>
        <span
          style={{
            color: "#94a3b8",
            fontStyle: "italic",
            display: "block",
            padding: "0.35rem 0",
          }}
        >
          Sin conductor asignado
        </span>
      </div>
    );
  }

  const initialLetter = driverRecord.name.slice(0, 1).toUpperCase();

  return (
    <div
      style={{
        background: "#f8fafc",
        border: "1px solid #e2e8f0",
        borderRadius: "0.75rem",
        padding: "1rem",
      }}
    >
      <strong
        style={{
          fontSize: "0.8rem",
          color: "#64748b",
          display: "block",
          textTransform: "uppercase",
          marginBottom: "0.5rem",
        }}
      >
        Conductor
      </strong>
      <div style={{ display: "flex", alignItems: "center", gap: "0.5rem" }}>
        <div
          style={{
            width: "2rem",
            height: "2rem",
            borderRadius: "50%",
            background: "#e3f2fd",
            color: "#1565c0",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            fontWeight: 700,
          }}
        >
          {initialLetter}
        </div>
        <div>
          <span style={{ fontWeight: 600, display: "block" }}>{driverRecord.name}</span>
          <span style={{ fontSize: "0.75rem", color: "#64748b" }}>Conductor asignado</span>
        </div>
      </div>
    </div>
  );
}

const SECTION_CARD_STYLE = {
  background: "#f8fafc",
  border: "1px solid #e2e8f0",
  borderRadius: "0.75rem",
  padding: "1rem",
};
const SECTION_TITLE_STYLE = {
  fontSize: "0.8rem",
  color: "#64748b",
  display: "block",
  textTransform: "uppercase",
  marginBottom: "0.5rem",
};
const NOT_RECORDED_TEXT = "Sin registro";

/**
 * Vehicle stored on the trip when it was accepted; older trips have none.
 */
function TripVehicleSection({ vehicleRecord }) {
  const vehicleModel = vehicleRecord ? [vehicleRecord.model, vehicleRecord.serial_number].filter(Boolean).join(" · ") : "";

  return (
    <div style={SECTION_CARD_STYLE}>
      <strong style={SECTION_TITLE_STYLE}>Vehículo</strong>
      {vehicleRecord ? (
        <div>
          <span style={{ fontWeight: 600, display: "block" }}>{vehicleRecord.name}</span>
          <span style={{ fontSize: "0.75rem", color: "#64748b" }}>{vehicleModel}</span>
        </div>
      ) : (
        <span style={{ color: "#94a3b8", fontStyle: "italic" }}>{NOT_RECORDED_TEXT}</span>
      )}
    </div>
  );
}

function TripTimelineRow({ label, timestamp }) {
  return (
    <div style={{ display: "flex", justifyContent: "space-between", fontSize: "0.85rem" }}>
      <strong>{label}</strong>
      <span>{timestamp ? formatDate(timestamp) : NOT_RECORDED_TEXT}</span>
    </div>
  );
}

const MILLISECONDS_PER_MINUTE = 60 * 1000;

// Elapsed minutes between two stored timestamps; "Sin registro" when either is missing (e.g. a cancelled trip).
function formatElapsedMinutes(fromTimestamp, toTimestamp) {
  if (!fromTimestamp || !toTimestamp) return NOT_RECORDED_TEXT;
  const elapsedMinutes = (new Date(toTimestamp) - new Date(fromTimestamp)) / MILLISECONDS_PER_MINUTE;
  if (Number.isNaN(elapsedMinutes) || elapsedMinutes < 0) return NOT_RECORDED_TEXT;
  return `${elapsedMinutes.toFixed(1)} min`;
}

function TripDurationRow({ label, value }) {
  return (
    <div style={{ display: "flex", justifyContent: "space-between", fontSize: "0.85rem" }}>
      <strong>{label}</strong>
      <span style={{ fontWeight: 700, color: "var(--primary-main)" }}>{value}</span>
    </div>
  );
}

/**
 * Lifecycle times the thesis uses to measure time to acceptance and trip length.
 */
function TripTimelineSection({ createdAt, acceptedAt, startedAt, finishedAt }) {
  return (
    <div style={SECTION_CARD_STYLE}>
      <strong style={SECTION_TITLE_STYLE}>Tiempos del viaje</strong>
      <div style={{ display: "grid", gap: "0.35rem" }}>
        <TripTimelineRow label="Aceptado" timestamp={acceptedAt} />
        <TripTimelineRow label="Iniciado" timestamp={startedAt} />
        <TripTimelineRow label="Finalizado" timestamp={finishedAt} />
        <div style={{ borderTop: "1px dashed #e2e8f0", margin: "0.25rem 0" }} />
        <TripDurationRow label="Espera hasta aceptación" value={formatElapsedMinutes(createdAt, acceptedAt)} />
        <TripDurationRow label="Duración del recorrido" value={formatElapsedMinutes(startedAt, finishedAt)} />
        <TripDurationRow label="Tiempo total" value={formatElapsedMinutes(createdAt, finishedAt)} />
      </div>
    </div>
  );
}

/**
 * Subsección métricas de distancia, pasajeros y marcas temporales.
 */
function TripMetricsSection({ distance, passengersCount, createdAt, updatedAt }) {
  const formattedDistance = distance ? `${Number(distance).toFixed(2)} km` : "—";
  const capacityNumber = passengersCount || 1;

  return (
    <div
      style={{
        display: "grid",
        gridTemplateColumns: "1fr 1fr",
        gap: "1rem",
        background: "#fafafa",
        border: "1px solid #eee",
        borderRadius: "0.75rem",
        padding: "1rem",
      }}
    >
      <div>
        <strong style={{ fontSize: "0.75rem", color: "#666", display: "block" }}>
          Distancia de Trayecto
        </strong>
        <span
          style={{
            fontSize: "1.1rem",
            fontWeight: 700,
            color: "var(--primary-main)",
          }}
        >
          {formattedDistance}
        </span>
      </div>
      <div>
        <strong style={{ fontSize: "0.75rem", color: "#666", display: "block" }}>
          Capacidad / Pasajeros
        </strong>
        <span
          style={{
            fontSize: "1.1rem",
            fontWeight: 700,
            color: "var(--primary-main)",
          }}
        >
          {capacityNumber} pasajeros
        </span>
      </div>
      <div
        style={{
          borderTop: "1px solid #eee",
          paddingTop: "0.5rem",
          gridColumn: "1 / -1",
          display: "flex",
          justifyContent: "space-between",
          fontSize: "0.85rem",
        }}
      >
        <span>
          <strong>Fecha Solicitado:</strong> {formatDate(createdAt)}
        </span>
        <span>
          <strong>Última Actividad:</strong> {formatDate(updatedAt)}
        </span>
      </div>
    </div>
  );
}

/**
 * Subsección con las calificaciones y comentarios emitidos.
 */
function TripRatingsSection({ ratingsList }) {
  const hasRatings = ratingsList && ratingsList.length > 0;

  return (
    <div
      style={{
        background: "#ffffff",
        border: "1px solid #e2e8f0",
        borderRadius: "0.75rem",
        padding: "1.25rem",
        boxShadow: "0 1px 3px rgba(0,0,0,0.02)",
      }}
    >
      <h4
        style={{
          margin: "0 0 1rem 0",
          color: "var(--primary-main)",
          display: "flex",
          alignItems: "center",
          gap: "0.5rem",
        }}
      >
        <i className="pi pi-comments" /> Calificación del Viaje
      </h4>
      {hasRatings ? (
        <div style={{ display: "flex", flexDirection: "column", gap: "1rem" }}>
          {ratingsList.map((ratingRecord) => (
            <div
              key={ratingRecord.id}
              style={{
                borderBottom: ratingsList.length > 1 ? "1px solid #eee" : "none",
                paddingBottom: "0.75rem",
              }}
            >
              <div
                style={{
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "center",
                  marginBottom: "0.5rem",
                }}
              >
                <span
                  style={{
                    fontWeight: 700,
                    fontSize: "0.9rem",
                    color: "var(--primary-dark)",
                  }}
                >
                  {ratingRecord.emitter?.name || "Pasajero"}
                </span>
                <div>
                  <TripStarRating ratingValue={ratingRecord.rating} />
                </div>
              </div>
              {ratingRecord.comment ? (
                <div
                  style={{
                    backgroundColor: "#f8fafc",
                    borderLeft: "4px solid #cbd5e1",
                    padding: "0.75rem 1rem",
                    borderRadius: "0 0.5rem 0.5rem 0",
                    fontStyle: "italic",
                    color: "#334155",
                    fontSize: "0.9rem",
                  }}
                >
                  "{ratingRecord.comment}"
                </div>
              ) : (
                <span
                  style={{
                    color: "#94a3b8",
                    fontStyle: "italic",
                    fontSize: "0.85rem",
                  }}
                >
                  Sin comentarios detallados
                </span>
              )}
            </div>
          ))}
        </div>
      ) : (
        <div style={{ textAlign: "center", padding: "1rem 0", color: "#94a3b8" }}>
          <i
            className="pi pi-info-circle"
            style={{
              fontSize: "1.5rem",
              marginBottom: "0.5rem",
              display: "block",
              opacity: 0.6,
            }}
          />
          <span style={{ fontStyle: "italic", fontSize: "0.9rem" }}>
            Este viaje aún no ha recibido calificaciones ni comentarios.
          </span>
        </div>
      )}
    </div>
  );
}

/**
 * Modal principal de detalles completos de un viaje seleccionado.
 */
export default function TripDetailModal({ tripRecord, visible, onHide }) {
  if (!tripRecord) {
    return null;
  }

  return (
    <Dialog
      header={`Detalles del Viaje #${tripRecord.id}`}
      visible={visible}
      style={{ width: "42rem" }}
      onHide={onHide}
      draggable={false}
      resizable={false}
    >
      <div style={{ display: "grid", gap: "1.25rem", padding: "0.5rem 0" }}>
        <TripRouteSection
          originAddress={tripRecord.origin_address}
          originLatitude={tripRecord.origin_lat}
          originLongitude={tripRecord.origin_lng}
          destinationAddress={tripRecord.destination_address}
          destinationLatitude={tripRecord.destination_lat}
          destinationLongitude={tripRecord.destination_lng}
        />

        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "1rem" }}>
          <TripPassengersSection passengersList={tripRecord.passengers} />
          <TripDriverSection driverRecord={tripRecord.driver} />
        </div>

        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "1rem" }}>
          <TripVehicleSection vehicleRecord={tripRecord.vehicle} />
          <TripTimelineSection
            createdAt={tripRecord.created_at}
            acceptedAt={tripRecord.accepted_at}
            startedAt={tripRecord.started_at}
            finishedAt={tripRecord.finished_at}
          />
        </div>

        <TripMetricsSection
          distance={tripRecord.distance}
          passengersCount={tripRecord.passengers_count}
          createdAt={tripRecord.created_at}
          updatedAt={tripRecord.updated_at}
        />

        <TripRatingsSection ratingsList={tripRecord.ratings} />

        <div style={{ display: "flex", justifyContent: "flex-end", marginTop: "0.5rem" }}>
          <Button label="Cerrar" onClick={onHide} className="p-button-text" />
        </div>
      </div>
    </Dialog>
  );
}
