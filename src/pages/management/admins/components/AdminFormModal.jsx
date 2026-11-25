import { Dialog } from "primereact/dialog";
import { Button } from "primereact/button";
import { InputText } from "primereact/inputtext";
import { InputSwitch } from "primereact/inputswitch";
import { Checkbox } from "primereact/checkbox";
import { PERMISSION_LABELS } from "../constants/adminConstants";

/**
 * Modal reutilizable para la creación y edición de cuentas de administradores,
 * incluyendo gestión de campos de acceso y matriz de permisos especiales.
 */
export default function AdminFormModal({
  visible,
  isEditMode,
  formData,
  permissionsList = [],
  isSubmitting,
  onClose,
  onSubmit,
  onFieldChange,
  onPermissionToggle,
}) {
  if (!formData && visible) {
    return null;
  }

  const modalTitle = isEditMode
    ? "Editar Administrador"
    : "Crear Nuevo Administrador";

  const passwordLabel = isEditMode
    ? "Nueva Contraseña (Opcional)"
    : "Contraseña";

  const passwordPlaceholder = isEditMode
    ? "Dejar vacío para no cambiar"
    : "Mínimo 8 caracteres";

  const submitButtonLabel = isEditMode ? "Guardar" : "Crear";

  return (
    <Dialog
      blockScroll
      header={modalTitle}
      visible={visible}
      style={{ width: "32rem" }}
      onHide={onClose}
    >
      <div className="grid p-fluid">
        <div className="col-12 mb-3">
          <div className="flex flex-column gap-2">
            <label htmlFor="admin-form-name" className="font-bold">
              Nombre
            </label>
            <InputText
              id="admin-form-name"
              value={formData?.name || ""}
              onChange={(inputChangeEvent) =>
                onFieldChange("name", inputChangeEvent.target.value)
              }
              className="w-full"
              placeholder="Nombre completo"
            />
          </div>
        </div>

        <div className="col-12 mb-3">
          <div className="flex flex-column gap-2">
            <label htmlFor="admin-form-email" className="font-bold">
              Correo
            </label>
            <InputText
              id="admin-form-email"
              value={formData?.email || ""}
              onChange={(inputChangeEvent) =>
                onFieldChange("email", inputChangeEvent.target.value)
              }
              className="w-full"
              placeholder="correo@example.com"
            />
          </div>
        </div>

        <div className="col-12 mb-3">
          <div className="flex flex-column gap-2">
            <label htmlFor="admin-form-password" className="font-bold">
              {passwordLabel}
            </label>
            <InputText
              id="admin-form-password"
              type="password"
              value={formData?.password || ""}
              onChange={(inputChangeEvent) =>
                onFieldChange("password", inputChangeEvent.target.value)
              }
              className="w-full"
              placeholder={passwordPlaceholder}
            />
          </div>
        </div>

        {isEditMode && (
          <div className="col-12 mb-3">
            <div className="flex align-items-center justify-content-between">
              <label htmlFor="admin-form-active" className="font-bold">
                Activo
              </label>
              <InputSwitch
                id="admin-form-active"
                checked={formData?.is_active || false}
                onChange={(switchChangeEvent) =>
                  onFieldChange("is_active", switchChangeEvent.value)
                }
              />
            </div>
          </div>
        )}

        <div className="col-12 mt-2 pt-3 border-top-1 border-300">
          <label className="font-bold block mb-2">Permisos Especiales</label>
          <div className="flex flex-column gap-2">
            {permissionsList.map((permissionItem) => {
              const isChecked = formData?.permissions?.includes(permissionItem.id);

              return (
                <div
                  key={permissionItem.id}
                  style={{ display: "flex", alignItems: "center" }}
                >
                  <Checkbox
                    inputId={`perm-checkbox-${permissionItem.id}`}
                    name="permission"
                    value={permissionItem.id}
                    onChange={(checkboxChangeEvent) =>
                      onPermissionToggle(
                        checkboxChangeEvent.checked,
                        permissionItem.id
                      )
                    }
                    checked={isChecked}
                  />
                  <label
                    htmlFor={`perm-checkbox-${permissionItem.id}`}
                    style={{
                      marginLeft: "0.5rem",
                      fontSize: "0.9rem",
                      cursor: "pointer",
                    }}
                  >
                    {PERMISSION_LABELS[permissionItem.name] ||
                      permissionItem.name}
                  </label>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      <div className="premium-modal-footer">
        <Button
          label="Cancelar"
          onClick={onClose}
          className="p-button-text"
        />
        <Button
          label={submitButtonLabel}
          onClick={onSubmit}
          className="p-button-primary"
          loading={isSubmitting}
        />
      </div>
    </Dialog>
  );
}
