import { Button } from "primereact/button";
import { Calendar } from "primereact/calendar";
import { Dialog } from "primereact/dialog";
import { InputSwitch } from "primereact/inputswitch";
import { InputText } from "primereact/inputtext";
import { InputTextarea } from "primereact/inputtextarea";
import { MultiSelect } from "primereact/multiselect";

const DIALOG_WIDTH = "40rem";
const DESCRIPTION_ROWS = 3;

function buildAssignmentOptions(assignments) {
  return (Array.isArray(assignments) ? assignments : [])
    .filter((assignment) => assignment != null)
    .map((assignment) => ({
      label: `${assignment?.user?.name || "Desconocido"} (${assignment?.vehicle?.name || "Sin vehículo"})`,
      value: assignment?.id,
    }));
}

function FormField({ htmlFor, label, required = false, className = "col-12 mb-3", children }) {
  return (
    <div className={className}>
      <div className="flex flex-column gap-2">
        <label htmlFor={htmlFor} className="font-bold">
          {label} {required && <span className="text-red-500">*</span>}
        </label>
        {children}
      </div>
    </div>
  );
}

function DateTimeField({ id, label, value, onChange }) {
  return (
    <FormField htmlFor={id} label={label} required className="col-12 md:col-6 mb-3">
      <Calendar
        id={id}
        value={value}
        onChange={(changeEvent) => onChange(changeEvent.value)}
        showTime
        hourFormat="24"
        showIcon
        placeholder="Seleccione fecha y hora"
      />
    </FormField>
  );
}

export default function EventFormDialog({
  isCreating,
  isVisible,
  form,
  setForm,
  assignments,
  onLoadAssignments,
  onSave,
  onClose,
  isSubmitting,
}) {
  const updateField = (fieldName, fieldValue) => setForm({ ...form, [fieldName]: fieldValue });

  return (
    <Dialog
      blockScroll
      header={isCreating ? "Nuevo Evento" : "Editar Evento"}
      visible={isVisible}
      onHide={onClose}
      style={{ width: DIALOG_WIDTH }}
      contentClassName="pt-1"
    >
      <div className="grid p-fluid">
        <FormField htmlFor="name" label="Nombre del Evento" required>
          <InputText
            id="name"
            value={form.name}
            onChange={(changeEvent) => updateField("name", changeEvent.target.value)}
            placeholder="Ej: Recorrido Especial..."
          />
        </FormField>

        <FormField htmlFor="description" label="Descripción">
          <InputTextarea
            id="description"
            value={form.description}
            onChange={(changeEvent) => updateField("description", changeEvent.target.value)}
            rows={DESCRIPTION_ROWS}
            placeholder="Detalles adicionales o propósito del evento..."
            autoResize
          />
        </FormField>

        <DateTimeField
          id="start_date"
          label="Fecha y Hora de Inicio"
          value={form.start_date}
          onChange={(dateValue) => updateField("start_date", dateValue)}
        />
        <DateTimeField
          id="end_date"
          label="Fecha y Hora de Fin"
          value={form.end_date}
          onChange={(dateValue) => updateField("end_date", dateValue)}
        />

        <FormField htmlFor="assignment_ids" label="Conductores Asignados">
          <MultiSelect
            id="assignment_ids"
            value={form.assignment_ids || []}
            options={buildAssignmentOptions(assignments)}
            onChange={(changeEvent) => updateField("assignment_ids", changeEvent.value)}
            placeholder="Seleccione los conductores para este evento"
            display="chip"
            className="w-full"
            emptyMessage="No hay conductores activos disponibles"
            onShow={onLoadAssignments}
            scrollHeight="150px"
          />
        </FormField>

        <div className="col-12 flex justify-content-end align-items-center gap-3 mt-2">
          <label htmlFor="is_active" className="font-bold mb-0">
            {form.is_active ? "Evento Activo" : "Evento Inactivo"}
          </label>
          <InputSwitch
            id="is_active"
            checked={form.is_active}
            onChange={(changeEvent) => updateField("is_active", changeEvent.value)}
          />
        </div>
      </div>
      <div className="premium-modal-footer">
        <Button label="Cancelar" onClick={onClose} className="p-button-text" />
        <Button
          label={isCreating ? "Crear" : "Guardar"}
          onClick={onSave}
          loading={isSubmitting}
          className="p-button-primary"
        />
      </div>
    </Dialog>
  );
}
