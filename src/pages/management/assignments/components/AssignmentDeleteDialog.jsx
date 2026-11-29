import { Button } from "primereact/button";
import { Dialog } from "primereact/dialog";

const DIALOG_WIDTH = "450px";

export default function AssignmentDeleteDialog({ assignment, onHide, onConfirm, isSubmitting }) {
  return (
    <Dialog
      blockScroll
      visible={!!assignment}
      style={{ width: DIALOG_WIDTH }}
      header="Confirmar Eliminación"
      modal
      onHide={onHide}
      footer={
        <div>
          <Button label="No" icon="pi pi-times" onClick={onHide} className="p-button-text" />
          <Button label="Sí, Eliminar" icon="pi pi-check" onClick={onConfirm} className="p-button-danger" autoFocus loading={isSubmitting} />
        </div>
      }
    >
      <div className="confirmation-content" style={{ display: "flex", alignItems: "center" }}>
        <i className="pi pi-exclamation-triangle" style={{ fontSize: "2rem", color: "var(--danger-main)", marginRight: "1rem" }} />
        {assignment && <span>¿Estás seguro de que deseas eliminar la asignación de <b>{assignment.user?.name}</b>?</span>}
      </div>
    </Dialog>
  );
}
