import { Button } from "primereact/button";
import { Dialog } from "primereact/dialog";

export default function EventDeleteDialog({ visible, onHide, onConfirm, isSubmitting }) {
  return (
    <Dialog
      blockScroll
      visible={visible}
      onHide={onHide}
      header="Confirmar"
      footer={
        <div>
          <Button label="No" icon="pi pi-times" onClick={onHide} className="p-button-text" />
          <Button
            label="Sí"
            icon="pi pi-check"
            onClick={onConfirm}
            className="p-button-danger"
            autoFocus
            loading={isSubmitting}
          />
        </div>
      }
    >
      <p>¿Estás seguro de que deseas eliminar este evento?</p>
    </Dialog>
  );
}
