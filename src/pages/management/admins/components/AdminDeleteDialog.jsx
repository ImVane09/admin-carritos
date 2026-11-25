import { Dialog } from "primereact/dialog";
import { Button } from "primereact/button";

/**
 * Diálogo de confirmación para eliminar una cuenta de administrador manteniendo integridad referencial.
 */
export default function AdminDeleteDialog({
  visible,
  isSubmitting,
  onClose,
  onConfirm,
}) {
  return (
    <Dialog
      blockScroll
      visible={visible}
      style={{ width: "26rem", borderRadius: "16px" }}
      onHide={onClose}
      showHeader={false}
    >
      <div
        style={{
          padding: "1.5rem 1rem 1rem 1rem",
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          textAlign: "center",
        }}
      >
        <div
          style={{
            width: "3.25rem",
            height: "3.25rem",
            borderRadius: "50%",
            backgroundColor: "#fee2e2",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            color: "#dc2626",
            fontSize: "1.5rem",
            marginBottom: "1rem",
            boxShadow: "0 4px 10px rgba(220, 38, 38, 0.15)",
          }}
        >
          <i className="pi pi-exclamation-triangle" />
        </div>

        <h3
          style={{
            margin: "0 0 0.5rem 0",
            fontSize: "1.2rem",
            fontWeight: 700,
            color: "#0f172a",
            fontFamily: "'Outfit', sans-serif",
          }}
        >
          ¿Confirmar eliminación?
        </h3>

        <p
          style={{
            margin: "0 0 1.5rem 0",
            fontSize: "0.9rem",
            color: "#64748b",
            lineHeight: "1.45",
            fontFamily: "'Outfit', sans-serif",
          }}
        >
          ¿Está seguro que desea eliminar a este administrador? El registro
          se conservará como historial y la acción será definitiva.
        </p>

        <div style={{ display: "flex", gap: "0.75rem", width: "100%" }}>
          <Button
            label="Cancelar"
            onClick={onClose}
            className="p-button-text"
            style={{ flex: 1, borderRadius: "8px" }}
          />
          <Button
            label="Eliminar"
            onClick={onConfirm}
            loading={isSubmitting}
            style={{
              flex: 1,
              borderRadius: "8px",
              backgroundColor: "#dc2626",
              border: "none",
              color: "#ffffff",
              fontWeight: 600,
              fontSize: "0.9rem",
              padding: "0.65rem 0",
              cursor: "pointer",
              boxShadow: "0 4px 12px rgba(220, 38, 38, 0.2)",
            }}
          />
        </div>
      </div>
    </Dialog>
  );
}
