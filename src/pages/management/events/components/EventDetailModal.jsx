import { DetailField, DetailModal } from "../../../../components/ui/DetailModal";
import { formatDateTime } from "../../../../utils/dateUtils";

function formatDriverNames(assignments) {
  return assignments ? assignments.map((assignment) => assignment.user?.name).join(", ") : "Ninguno";
}

export default function EventDetailModal({ visible, onHide, selected, statusTemplate }) {
  return (
    <DetailModal
      header="Detalles del Evento"
      visible={visible}
      onHide={onHide}
      icon="pi pi-ticket"
      title={selected?.name}
      subtitle={`ID: #${selected?.id}`}
    >
      {selected && (
        <>
          <DetailField icon="pi pi-align-left" label="Descripción" value={selected.description} />
          <DetailField icon="pi pi-calendar-plus" label="Inicio" value={formatDateTime(selected.start_date)} />
          <DetailField icon="pi pi-calendar-minus" label="Fin" value={formatDateTime(selected.end_date)} />
          <DetailField icon="pi pi-users" label="Conductores" value={formatDriverNames(selected.assignments)} />
          <DetailField icon="pi pi-info-circle" label="Estado" value={statusTemplate(selected)} />
        </>
      )}
    </DetailModal>
  );
}
