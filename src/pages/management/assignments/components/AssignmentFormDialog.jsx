import { Button } from "primereact/button";
import { Dialog } from "primereact/dialog";
import { InputSwitch } from "primereact/inputswitch";
import InfiniteDropdownField from "./InfiniteDropdownField";

const DIALOG_WIDTH = "32rem";
const TIME_PREFIX_LENGTH = 5;

const renderDriver = (driver) => driver.name;
const renderVehicle = (vehicle) => `${vehicle.brand} ${vehicle.model} - ${vehicle.plate}`;
const renderShift = (shift) =>
  `${shift.name} (${shift.start_time?.slice(0, TIME_PREFIX_LENGTH)} - ${shift.end_time?.slice(0, TIME_PREFIX_LENGTH)})`;

export default function AssignmentFormDialog({
  visible,
  isEditing,
  form,
  setForm,
  dropdowns,
  onSave,
  onClose,
  isSubmitting,
}) {
  const updateField = (fieldName, fieldValue) => setForm({ ...form, [fieldName]: fieldValue });

  return (
    <Dialog
      blockScroll
      visible={visible}
      style={{ width: DIALOG_WIDTH }}
      header={isEditing ? "Editar Asignación" : "Nueva Asignación"}
      modal
      onHide={onClose}
    >
      <div className="grid p-fluid">
        <InfiniteDropdownField
          id="user_id"
          label="Conductor"
          dropdown={dropdowns.drivers}
          value={form.user_id}
          onChange={(driverId) => updateField("user_id", driverId)}
          selectedRecord={form.selectedDriver}
          renderOption={renderDriver}
          optionLabel="name"
          placeholder="Selecciona un conductor"
          disabled={isEditing}
        />
        <InfiniteDropdownField
          id="vehicle_id"
          label="Vehículo (Carrito)"
          dropdown={dropdowns.vehicles}
          value={form.vehicle_id}
          onChange={(vehicleId) => updateField("vehicle_id", vehicleId)}
          selectedRecord={form.selectedVehicle}
          renderOption={renderVehicle}
          optionLabel="brand"
          placeholder="Selecciona el vehículo a asignar"
        />
        <InfiniteDropdownField
          id="shift_id"
          label="Horario (Turno)"
          dropdown={dropdowns.shifts}
          value={form.shift_id}
          onChange={(shiftId) => updateField("shift_id", shiftId)}
          selectedRecord={form.selectedShift}
          renderOption={renderShift}
          optionLabel="name"
          placeholder="Selecciona el turno de trabajo"
        />

        {isEditing && (
          <div className="col-12 mb-3">
            <div className="flex align-items-center justify-content-between">
              <label htmlFor="is_active" className="font-bold">Activo</label>
              <InputSwitch
                id="is_active"
                checked={form.is_active}
                onChange={(changeEvent) => updateField("is_active", changeEvent.value)}
              />
            </div>
          </div>
        )}
      </div>
      <div className="premium-modal-footer">
        <Button label="Cancelar" onClick={onClose} className="p-button-text" />
        <Button label={isEditing ? "Guardar" : "Crear"} onClick={onSave} className="p-button-primary" loading={isSubmitting} />
      </div>
    </Dialog>
  );
}
