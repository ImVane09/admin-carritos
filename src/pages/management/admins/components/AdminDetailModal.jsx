import { DetailModal, DetailField } from "../../../../components/ui/DetailModal";
import { PERMISSION_LABELS } from "../constants/adminConstants";

/**
 * Modal informativo para la inspección detallada de atributos, roles y permisos de un administrador.
 */
export default function AdminDetailModal({ selectedAdmin, onClose }) {
  if (!selectedAdmin) {
    return null;
  }

  const initialAvatarLetter = selectedAdmin?.name?.slice(0, 1).toUpperCase() || "A";

  const formattedCreationDate = selectedAdmin?.created_at
    ? new Date(selectedAdmin.created_at).toLocaleDateString("es-ES", {
        day: "numeric",
        month: "short",
        year: "numeric",
      })
    : "-";

  return (
    <DetailModal
      header="Detalles del Administrador"
      visible={Boolean(selectedAdmin)}
      onHide={onClose}
      icon={initialAvatarLetter}
      title={selectedAdmin?.name}
      subtitle={`ID de Administrador: #${selectedAdmin?.id}`}
    >
      <DetailField icon="pi pi-envelope" label="Correo Electrónico">
        {selectedAdmin.email}
      </DetailField>

      <DetailField icon="pi pi-shield" label="Rol">
        <span className="role-badge role-admin" style={{ margin: 0 }}>
          <i className="pi pi-shield" style={{ marginRight: "0.25rem" }} /> Administrador
        </span>
      </DetailField>

      <DetailField icon="pi pi-check-circle" label="Estado de cuenta">
        {selectedAdmin.deleted_at ? (
          <span
            className="status-badge status-inactivo"
            style={{ backgroundColor: "#e57373", color: "#fff" }}
          >
            Eliminado
          </span>
        ) : selectedAdmin.is_active ? (
          <span className="status-badge status-activo">Activo</span>
        ) : (
          <span className="status-badge status-inactivo">Inactivo</span>
        )}
      </DetailField>

      <DetailField icon="pi pi-calendar" label="Fecha de Registro">
        {formattedCreationDate}
      </DetailField>

      <DetailField icon="pi pi-list" label="Permisos Especiales">
        {selectedAdmin.permissions?.length ? (
          <div
            style={{
              display: "flex",
              flexWrap: "wrap",
              gap: "0.4rem",
              justifyContent: "flex-end",
            }}
          >
            {selectedAdmin.permissions.map((permissionEntry) => {
              const permissionKey =
                typeof permissionEntry === "object"
                  ? permissionEntry.name
                  : permissionEntry;

              return (
                <span
                  key={permissionKey}
                  style={{
                    background: "#e8f1ff",
                    color: "#1d4ed8",
                    borderRadius: "999px",
                    padding: "0.3rem 0.6rem",
                    fontSize: "0.75rem",
                    fontWeight: 600,
                  }}
                >
                  {PERMISSION_LABELS[permissionKey] || permissionKey}
                </span>
              );
            })}
          </div>
        ) : (
          <span style={{ color: "#64748b" }}>Sin permisos especiales</span>
        )}
      </DetailField>
    </DetailModal>
  );
}
