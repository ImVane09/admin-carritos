import { DetailField, DetailModal } from "../../../../components/ui/DetailModal";

const TIME_PREFIX_LENGTH = 5;

function AssignmentStatusBadge({ assignment }) {
  if (assignment.deleted_at) {
    return <span className="status-badge status-inactivo" style={{ backgroundColor: "#e57373", color: "#fff" }}>Eliminado</span>;
  }
  if (assignment.is_active) return <span className="status-badge status-activo">Activo</span>;
  return <span className="status-badge status-inactivo">Inactivo</span>;
}

function describeVehicle(vehicle) {
  return vehicle ? `${vehicle.brand} ${vehicle.model} - ${vehicle.plate}` : "Desconocido";
}

function describeShift(shift) {
  if (!shift) return "Desconocido";
  return `${shift.name} (${shift.start_time?.slice(0, TIME_PREFIX_LENGTH)} - ${shift.end_time?.slice(0, TIME_PREFIX_LENGTH)})`;
}

export default function AssignmentDetailModal({ visible, onHide, selected }) {
  return (
    <DetailModal
      header="Detalles de Asignación"
      visible={visible}
      onHide={onHide}
      icon="pi pi-sitemap"
      title={`Asignación #${selected?.id}`}
      subtitle={selected?.user ? selected.user.name : "Conductor desconocido"}
    >
      {selected && (
        <>
          <DetailField icon="pi pi-car" label="Vehículo">{describeVehicle(selected.vehicle)}</DetailField>
          <DetailField icon="pi pi-clock" label="Horario">{describeShift(selected.shift)}</DetailField>
          <DetailField icon="pi pi-info-circle" label="Estado"><AssignmentStatusBadge assignment={selected} /></DetailField>
        </>
      )}
    </DetailModal>
  );
}
