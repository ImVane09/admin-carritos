import { useMemo } from "react";
import { Button } from "primereact/button";
import { Dropdown } from "primereact/dropdown";
import CustomDataTable from "../../../../components/ui/CustomDataTable";
import { formatDate } from "../../../../utils/dateUtils";
import {
  TRIP_STATUS_FILTER_OPTIONS,
  TRIP_STATUS_BADGE_CONFIG,
  TRIP_PAGINATION_CONFIG,
} from "../constants/tripConstants";

/**
 * Tabla interactiva paginada para la visualización y filtrado del historial de viajes.
 */
export default function TripsHistoryTable({
  trips,
  loading,
  page,
  totalRecords,
  onPageChange,
  searchQuery,
  onSearchChange,
  statusFilter,
  onStatusFilterChange,
  onSelectTrip,
}) {
  const renderPassengersCell = (tripRecord) => {
    const hasPassengers = tripRecord.passengers && tripRecord.passengers.length > 0;
    if (!hasPassengers) {
      return (
        <span style={{ color: "#999", fontStyle: "italic", fontSize: "0.85rem" }}>
          Sin pasajeros
        </span>
      );
    }

    return (
      <div style={{ display: "flex", flexDirection: "column", gap: "0.25rem" }}>
        {tripRecord.passengers.map((passengerRecord) => {
          const initialLetter = (passengerRecord.name || "P").slice(0, 1).toUpperCase();
          return (
            <div
              key={passengerRecord.id}
              style={{
                display: "flex",
                alignItems: "center",
                gap: "0.5rem",
              }}
            >
              <div
                style={{
                  width: "1.5rem",
                  height: "1.5rem",
                  borderRadius: "50%",
                  background: "#e8f5e9",
                  color: "#2e7d32",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  fontWeight: 700,
                  fontSize: "0.75rem",
                }}
              >
                {initialLetter}
              </div>
              <span style={{ fontWeight: 600, fontSize: "0.85rem" }}>
                {passengerRecord.name || "Desconocido"}
              </span>
            </div>
          );
        })}
      </div>
    );
  };

  const renderDriverCell = (tripRecord) => {
    if (!tripRecord.driver) {
      return (
        <span style={{ color: "#999", fontStyle: "italic" }}>
          Sin conductor asignado
        </span>
      );
    }

    const initialLetter = tripRecord.driver.name.slice(0, 1).toUpperCase();
    return (
      <div
        style={{
          display: "flex",
          alignItems: "center",
          gap: "0.5rem",
        }}
      >
        <div
          style={{
            width: "1.85rem",
            height: "1.85rem",
            borderRadius: "50%",
            background: "#e3f2fd",
            color: "#1565c0",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            fontWeight: 700,
            fontSize: "0.85rem",
          }}
        >
          {initialLetter}
        </div>
        <span style={{ fontWeight: 600 }}>{tripRecord.driver.name}</span>
      </div>
    );
  };

  const renderOriginCell = (tripRecord) => (
    <span
      title={tripRecord.origin_address}
      style={{
        display: "inline-block",
        maxWidth: "180px",
        whiteSpace: "nowrap",
        overflow: "hidden",
        textOverflow: "ellipsis",
      }}
    >
      {tripRecord.origin_address || "—"}
    </span>
  );

  const renderDestinationCell = (tripRecord) => (
    <span
      title={tripRecord.destination_address}
      style={{
        display: "inline-block",
        maxWidth: "180px",
        whiteSpace: "nowrap",
        overflow: "hidden",
        textOverflow: "ellipsis",
        fontWeight: 600,
      }}
    >
      {tripRecord.destination_address || "—"}
    </span>
  );

  const renderMetricsCell = (tripRecord) => {
    const passengerCountNumber = tripRecord.passengers_count || 1;
    const passengerLabel = passengerCountNumber === 1 ? "pasajero" : "pasajeros";
    const formattedDistance = tripRecord.distance
      ? `${Number(tripRecord.distance).toFixed(2)} km`
      : "—";

    return (
      <div style={{ fontSize: "0.9rem" }}>
        <div>
          <i
            className="pi pi-directions"
            style={{
              fontSize: "0.75rem",
              marginRight: "4px",
              color: "var(--primary-light)",
            }}
          />
          {formattedDistance}
        </div>
        <div style={{ color: "var(--text-secondary)", marginTop: "2px" }}>
          <i
            className="pi pi-users"
            style={{ fontSize: "0.75rem", marginRight: "4px" }}
          />
          {passengerCountNumber} {passengerLabel}
        </div>
      </div>
    );
  };

  const renderStatusCell = (tripRecord) => {
    const badgeConfiguration =
      TRIP_STATUS_BADGE_CONFIG[tripRecord.state_id] || TRIP_STATUS_BADGE_CONFIG.DEFAULT;
    const statusDisplayName = badgeConfiguration.overridesServerName
      ? badgeConfiguration.defaultName
      : tripRecord.state?.state_name || badgeConfiguration.defaultName;

    return (
      <span
        className="status-badge"
        style={{
          backgroundColor: badgeConfiguration.backgroundColor,
          color: badgeConfiguration.color,
          borderLeft: badgeConfiguration.borderLeft,
        }}
      >
        {badgeConfiguration.icon && <i className={`${badgeConfiguration.icon} mr-1`} />}
        {" "}{statusDisplayName}
      </span>
    );
  };

  const renderActionsCell = (tripRecord) => (
    <div className="action-buttons">
      <Button
        size="small"
        icon="pi pi-eye"
        text
        onClick={() => onSelectTrip(tripRecord)}
        title="Ver detalles completos del viaje"
      />
    </div>
  );

  const tableColumns = useMemo(
    () => [
      { field: "id", header: "ID Viaje" },
      { header: "Pasajeros", body: renderPassengersCell },
      { header: "Conductor", body: renderDriverCell },
      { header: "Origen", body: renderOriginCell },
      { header: "Destino", body: renderDestinationCell },
      { header: "Distancia / Pasajeros", body: renderMetricsCell },
      { header: "Fecha Solicitud", body: (tripRecord) => formatDate(tripRecord.created_at) },
      { header: "Estado", body: renderStatusCell },
      { header: "Acciones", body: renderActionsCell },
    ],
    // eslint-disable-next-line react-hooks/exhaustive-deps
    []
  );

  return (
    <CustomDataTable
      value={trips}
      loading={loading}
      page={page}
      totalRecords={totalRecords}
      rows={TRIP_PAGINATION_CONFIG.DEFAULT_PAGE_SIZE}
      onPageChange={onPageChange}
      title="Historial de Viajes"
      globalFilter={searchQuery}
      setGlobalFilter={onSearchChange}
      searchPlaceholder="Buscar por pasajero, conductor..."
      headerElements={
        <Dropdown
          value={statusFilter}
          options={TRIP_STATUS_FILTER_OPTIONS}
          onChange={(changeEvent) => onStatusFilterChange(changeEvent.value)}
          placeholder="Filtrar por estado"
        />
      }
      columns={tableColumns}
    />
  );
}
