import { useRef, useState } from 'react';
import ManagementPageHeader from "../../components/management/ManagementPageHeader";
import { Button } from 'primereact/button';
import CustomDataTable from "../../components/ui/CustomDataTable";
import { Dropdown } from 'primereact/dropdown';
import { Toast } from 'primereact/toast';
import { fetchAssignments, createAssignment, updateAssignment, deleteAssignment, fetchUsers, fetchVehicles, fetchShifts } from '../../services/adminService';
import StatCardPremium from '../../components/StatCardPremium';

import { getApiErrorMessage } from '../../utils/apiError';
import AssignmentFormDialog from './assignments/components/AssignmentFormDialog';
import AssignmentDetailModal from './assignments/components/AssignmentDetailModal';
import AssignmentDeleteDialog from './assignments/components/AssignmentDeleteDialog';
import { useInfiniteDropdown } from './assignments/hooks/useInfiniteDropdown';
import { usePaginatedList } from '../../hooks/usePaginatedList';
const DRIVER_REQUEST_PARAMS = { role_name: 'conductor' };
const EMPTY_FORM = { id: null, user_id: null, vehicle_id: null, shift_id: null, is_active: true };


export default function AssignmentsManagement() {
  const toast = useRef(null);
  
  
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [statusFilter, setStatusFilter] = useState('all');
  
  // Modal states
  const [creating, setCreating] = useState(false);
  const [editing, setEditing] = useState(false);
  const [viewing, setViewing] = useState(false);
  const [deleteConfirm, setDeleteConfirm] = useState(null);
  const [form, setForm] = useState(EMPTY_FORM);
  const [selected, setSelected] = useState(null);

  const {
    items: assignments,
    totalRecords,
    loading,
    globalStats,
    page,
    setPage,
    searchQuery: globalFilterValue,
    setSearchQuery: setGlobalFilterValue,
    reload: loadData,
  } = usePaginatedList({
    fetchPage: fetchAssignments,
    filters: { status: statusFilter },
    toastRef: toast,
    loadErrorMessage: "No se pudieron cargar los datos.",
    pageSize: 15,
  });

  const dropdowns = {
    drivers: useInfiniteDropdown({
      fetchItems: fetchUsers,
      requestParams: DRIVER_REQUEST_PARAMS,
      errorMessage: "No se pudieron cargar los conductores.",
      toastRef: toast,
    }),
    vehicles: useInfiniteDropdown({
      fetchItems: fetchVehicles,
      errorMessage: "No se pudieron cargar los vehículos.",
      toastRef: toast,
    }),
    shifts: useInfiniteDropdown({
      fetchItems: fetchShifts,
      errorMessage: "No se pudieron cargar los horarios.",
      toastRef: toast,
    }),
  };

  const openCreate = async () => {
    setForm(EMPTY_FORM);
    setCreating(true);
  };

  const openEdit = async (profile) => {
    setForm({
      id: profile.id,
      user_id: profile.user_id,
      vehicle_id: profile.vehicle_id,
      shift_id: profile.shift_id,
      is_active: profile.is_active,
      selectedDriver: profile.user,
      selectedVehicle: profile.vehicle,
      selectedShift: profile.shift
    });
    setEditing(true);
  };

  const openView = (profile) => {
    setSelected(profile);
    setViewing(true);
  };

  const closeForm = () => {
    setCreating(false);
    setEditing(false);
    setViewing(false);
    setForm(EMPTY_FORM);
    setSelected(null);
  };

  const handleSave = async () => {
    if (!form.user_id || !form.vehicle_id || !form.shift_id) {
      toast.current?.show({ severity: 'warn', summary: 'Datos incompletos', detail: 'Por favor selecciona Conductor, Vehículo y Horario.' });
      return;
    }

    setIsSubmitting(true);
    try {
      if (editing) {
        await updateAssignment(form.id, {
          shift_id: form.shift_id,
          vehicle_id: form.vehicle_id,
          is_active: form.is_active
        });
        toast.current?.show({ severity: 'success', summary: 'Actualizado', detail: 'Asignación actualizada correctamente.' });
      } else {
        await createAssignment(form);
        toast.current?.show({ severity: 'success', summary: 'Creado', detail: 'Asignación creada correctamente.' });
      }
      closeForm();
      loadData();
    } catch (err) {
      console.error('Error guardando asignación:', err);
      toast.current?.show({ severity: 'error', summary: 'Error', detail: getApiErrorMessage(err, 'No se pudo guardar la asignación (Revisa que el conductor no tenga ya una).') });
    } finally {
      setIsSubmitting(false);
    }
  };

  const confirmDelete = (profile) => {
    setDeleteConfirm(profile);
  };

  const handleDelete = async () => {
    if (!deleteConfirm) return;
    setIsSubmitting(true);
    try {
      await deleteAssignment(deleteConfirm.id);
      toast.current?.show({ severity: 'success', summary: 'Eliminada', detail: 'Asignación eliminada correctamente.' });
      setDeleteConfirm(null);
      loadData();
    } catch (err) {
      console.error('Error eliminando asignación:', err);
      toast.current?.show({ severity: 'error', summary: 'Error', detail: getApiErrorMessage(err, 'No se pudo eliminar la asignación.') });
    } finally {
      setIsSubmitting(false);
    }
  };

  const driverBody = (rowData) => {
    return rowData.user ? rowData.user.name : 'Desconocido';
  };

  const vehicleBody = (rowData) => {
    return rowData.vehicle ? `${rowData.vehicle.brand} ${rowData.vehicle.model} (${rowData.vehicle.plate})` : 'Sin Vehículo';
  };

  const shiftBody = (rowData) => {
    return rowData.shift ? `${rowData.shift.name} (${rowData.shift.start_time.slice(0,5)} - ${rowData.shift.end_time.slice(0,5)})` : 'Sin Horario';
  };

  const statusBody = (rowData) => {
    if (rowData.deleted_at) {
      return <span className="status-badge status-danger">Eliminado</span>;
    }
    return (
      <span className={`status-badge ${rowData.is_active ? 'status-activo' : 'status-inactivo'}`}>
        {rowData.is_active ? 'Activo' : 'Inactivo'}
      </span>
    );
  };

  const actionBody = (rowData) => (
    <div style={{ display: 'flex', gap: '0.5rem', justifyContent: 'flex-end' }}>
      <Button
        icon="pi pi-eye"
        className="p-button-rounded p-button-text p-button-secondary"
        onClick={() => openView(rowData)}
        tooltip="Ver Detalles"
      />
      {!rowData.deleted_at && (
        <>
          <Button
            icon="pi pi-pencil"
            className="p-button-rounded p-button-text p-button-info"
            onClick={() => openEdit(rowData)}
            tooltip="Editar asignación"
          />
          <Button
            icon="pi pi-trash"
            className="p-button-rounded p-button-text p-button-danger"
            onClick={() => confirmDelete(rowData)}
            tooltip="Eliminar asignación"
          />
        </>
      )}
    </div>
  );

  return (
    <div className="management-section">
      <Toast ref={toast} />
      <ManagementPageHeader
        title="Asignaciones Activas"
        subtitle="Asigna un vehículo y un horario a cada conductor"
        icon="pi pi-sitemap"
        buttonLabel="Nueva Asignación"
        onButtonClick={openCreate}
      />

      <div className="dashboard-grid-premium">
        <StatCardPremium title="Total Asignaciones" value={globalStats.total} icon="pi pi-link" tone="blue" subtitle="Registradas en sistema" loading={loading} />
        <StatCardPremium title="Inactivas" value={globalStats.inactive} icon="pi pi-pause" tone="amber" subtitle="En el sistema" loading={loading} />
        <StatCardPremium title="Eliminadas" value={globalStats.deleted} icon="pi pi-trash" tone="red" subtitle="En el sistema" loading={loading} />
      </div>

        <CustomDataTable
          value={assignments}
          loading={loading}
          dataKey="id"
          lazy={true}
          page={page}
          totalRecords={totalRecords}
          rows={15}
          onPageChange={(newPage) => setPage(newPage)}
          title="Listado de Asignaciones"
          globalFilter={globalFilterValue}
          setGlobalFilter={(val) => { setGlobalFilterValue(val); setPage(1); }}
          headerElements={
            <div style={{ display: 'flex', gap: '1rem', width: '100%', maxWidth: '300px' }}>
              <Dropdown
                value={statusFilter}
                options={[
                  { label: 'Todos', value: 'all' },
                  { label: 'Activos', value: 'active' },
                  { label: 'Inactivos', value: 'inactive' },
                  { label: 'Eliminados', value: 'deleted' }
                ]}
                onChange={(changeEvent) => {
                  setStatusFilter(changeEvent.value);
                  setPage(1);
                }}
                placeholder="Filtrar por estado"
                className="w-full"
              />
            </div>
          }
          columns={[
            { field: 'id', header: 'ID' },
            { header: 'Conductor', body: driverBody },
            { header: 'Vehículo Asignado', body: vehicleBody },
            { header: 'Horario (Turno)', body: shiftBody },
            { header: 'Estado', body: statusBody },
            { body: actionBody }
          ]}
        />

      <AssignmentFormDialog
        visible={creating || editing}
        isEditing={editing}
        form={form}
        setForm={setForm}
        dropdowns={dropdowns}
        onSave={handleSave}
        onClose={closeForm}
        isSubmitting={isSubmitting}
      />

      <AssignmentDetailModal visible={viewing} onHide={closeForm} selected={selected} />

      <AssignmentDeleteDialog
        assignment={deleteConfirm}
        onHide={() => setDeleteConfirm(null)}
        onConfirm={handleDelete}
        isSubmitting={isSubmitting}
      />
    </div>
  );
}
