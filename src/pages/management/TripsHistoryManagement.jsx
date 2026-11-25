import { Toast } from "primereact/toast";
import ManagementPageHeader from "../../components/management/ManagementPageHeader";
import StatCardPremium from "../../components/StatCardPremium";
import { useTripsHistory } from "./trips/hooks/useTripsHistory";
import TripsHistoryTable from "./trips/components/TripsHistoryTable";
import TripDetailModal from "./trips/components/TripDetailModal";

/**
 * Vista orquestadora para la administración y auditoría del historial de viajes.
 * Delega la lógica de negocio a hooks especializados y la interfaz a subcomponentes modulares.
 */
export default function TripsHistoryManagement() {
  const {
    trips,
    loading,
    searchQuery,
    setSearchQuery,
    statusFilter,
    setStatusFilter,
    page,
    setPage,
    totalRecords,
    globalStats,
    selectedTrip,
    setSelectedTrip,
    toastReference,
  } = useTripsHistory();

  return (
    <>
      <Toast ref={toastReference} />
      <div className="management-section">
        <ManagementPageHeader
          title="Historial de Viajes"
          subtitle="Auditoría de trayectos, conductores asignados, distancias y opiniones de pasajeros"
          icon="pi pi-history"
        />

        <div className="dashboard-grid-premium">
          <StatCardPremium
            title="Total Viajes"
            value={globalStats.total}
            icon="pi pi-history"
            tone="purple"
            subtitle="Registrados históricamente"
            loading={loading}
          />
          <StatCardPremium
            title="Terminados"
            value={globalStats.terminados}
            icon="pi pi-check-circle"
            tone="green"
            subtitle="En el sistema"
            loading={loading}
          />
          <StatCardPremium
            title="Cancelados"
            value={globalStats.cancelados}
            icon="pi pi-times-circle"
            tone="red"
            subtitle="En el sistema"
            loading={loading}
          />
        </div>

        <TripsHistoryTable
          trips={trips}
          loading={loading}
          page={page}
          totalRecords={totalRecords}
          onPageChange={setPage}
          searchQuery={searchQuery}
          onSearchChange={setSearchQuery}
          statusFilter={statusFilter}
          onStatusFilterChange={setStatusFilter}
          onSelectTrip={setSelectedTrip}
        />

        <TripDetailModal
          tripRecord={selectedTrip}
          visible={Boolean(selectedTrip)}
          onHide={() => setSelectedTrip(null)}
        />
      </div>
    </>
  );
}
