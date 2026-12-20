import { useState } from 'react';
import ManagementPageHeader from "../../components/management/ManagementPageHeader";
import { Dropdown } from 'primereact/dropdown';
import { Toast } from 'primereact/toast';
import { fetchUsers, registerPassenger, updateUser, deleteUser } from '../../services/adminService';
import { useRef } from 'react';
import StatCardPremium from '../../components/StatCardPremium';
import CustomDataTable from "../../components/ui/CustomDataTable";
import ManagementActionButtons from "../../components/management/ManagementActionButtons";


import { getApiErrorMessage } from '../../utils/apiError';
import PassengerModals from '../../components/management/PassengerModals';
import { usePaginatedList } from '../../hooks/usePaginatedList';
export default function PassengersManagement() {
  const toast = useRef(null);
  const [statusFilter, setStatusFilter] = useState('all');
  const [selected, setSelected] = useState(null);
  const [editing, setEditing] = useState(null);
  const [editForm, setEditForm] = useState({});
  const [deleteConfirm, setDeleteConfirm] = useState(null);
  const [creating, setCreating] = useState(false);
  const [createForm, setCreateForm] = useState({ name: '', email: '', password: '', is_active: true, can_contact_driver: false });

  const [isSubmitting, setIsSubmitting] = useState(false);

  const {
    items: users,
    totalRecords,
    loading,
    globalStats,
    page,
    setPage,
    searchQuery: query,
    setSearchQuery: setQuery,
    reload: loadData,
  } = usePaginatedList({
    fetchPage: fetchUsers,
    filters: { role_id: 2, status: statusFilter },
    toastRef: toast,
    loadErrorMessage: "No se pudieron cargar los pasajeros desde el servidor.",
  });

  const statusBody = (row) => {
    if (row.deleted_at) {
      return <span className="status-badge status-inactivo" style={{ backgroundColor: '#e57373', color: '#fff' }}>Eliminado</span>;
    }
    return (
      <span className={`status-badge status-${row.is_active ? 'activo' : 'inactivo'}`}>
        {row.is_active ? 'Activo' : 'Inactivo'}
      </span>
    );
  };

  const handleEdit = (row) => {
    setEditing(row.id);
    setEditForm({ ...row, password: '' });
  };

  const handleSave = async () => {
    if (!editForm.name?.trim() || !editForm.email?.trim()) {
      toast.current?.show({ severity: 'warn', summary: 'Datos incompletos', detail: 'Por favor, rellena nombre y correo.' });
      return;
    }

    setIsSubmitting(true);
    try {
      const payload = {
        name: editForm.name,
        email: editForm.email,
        is_active: editForm.is_active,
        can_contact_driver: editForm.can_contact_driver,
      };
      if (editForm.password?.trim()) {
        payload.password = editForm.password.trim();
      }
      await updateUser(editForm.id, payload);

      
      setEditing(null);
      toast.current?.show({ severity: 'success', summary: 'Éxito', detail: 'Pasajero actualizado correctamente' });
      await loadData();
    } catch (err) {
      console.error(err);
      toast.current?.show({ severity: 'error', summary: 'Error al actualizar', detail: getApiErrorMessage(err, 'Error en el servidor') });
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDelete = (row) => {
    setDeleteConfirm(row.id);
  };

  const confirmDelete = async () => {
    setIsSubmitting(true);
    try {
      await deleteUser(deleteConfirm);
      setDeleteConfirm(null);
      toast.current?.show({ severity: 'success', summary: 'Eliminado', detail: 'Pasajero eliminado correctamente' });
      await loadData();
    } catch (err) {
      console.error(err);
      toast.current?.show({ severity: 'error', summary: 'Error', detail: getApiErrorMessage(err, 'No se pudo eliminar al pasajero') });
    } finally {
      setIsSubmitting(false);
    }
  };


  const handleCreate = () => {
    setCreating(true);
    setCreateForm({ name: '', email: '', password: '', is_active: true, can_contact_driver: false });
  };

  const handleCreateSave = async () => {
    if (!createForm.name?.trim() || !createForm.email?.trim() || !createForm.password?.trim()) {
      toast.current?.show({ severity: 'warn', summary: 'Datos incompletos', detail: 'Por favor complete nombre, correo y contraseña.' });
      return;
    }
    if (createForm.password.length < 8) {
      toast.current?.show({ severity: 'warn', summary: 'Contraseña muy corta', detail: 'La contraseña debe tener al menos 8 caracteres.' });
      return;
    }

    setIsSubmitting(true);
    try {
      await registerPassenger({
        name: createForm.name,
        email: createForm.email,
        password: createForm.password,
        is_active: createForm.is_active,
        can_contact_driver: createForm.can_contact_driver,
      });

      setCreating(false);
      toast.current?.show({ severity: 'success', summary: 'Creado', detail: 'Pasajero creado correctamente' });
      await loadData();
    } catch (err) {
      console.error(err);
      toast.current?.show({ severity: 'error', summary: 'Error al crear', detail: getApiErrorMessage(err, 'Error del servidor') });
    } finally {
      setIsSubmitting(false);
    }
  };



  return (
    <>
    <Toast ref={toast} />
    <div className="management-section">
      <ManagementPageHeader
        title="Pasajeros"
        subtitle="Gestión de cuentas de pasajeros"
        icon="pi pi-users"
        buttonLabel="Nuevo Pasajero"
        onButtonClick={handleCreate}
      />

      <div className="dashboard-grid-premium">
        <StatCardPremium 
          title="Total Pasajeros" 
          value={globalStats.total} 
          icon="pi pi-users" 
          tone="blue" 
          subtitle="Registrados en sistema" 
          loading={loading} 
        />
        <StatCardPremium title="Inactivos" value={globalStats.inactive} icon="pi pi-user-minus" tone="amber" subtitle="En el sistema" loading={loading} />
        <StatCardPremium title="Eliminados" value={globalStats.deleted} icon="pi pi-trash" tone="red" subtitle="En el sistema" loading={loading} />
      </div>

      <CustomDataTable
        value={users}
        columns={[
          { field: "name", header: "Nombre" },
          { field: "email", header: "Correo" },
          { header: "Estado", body: statusBody },
          { header: "Acciones", body: (row) => <ManagementActionButtons row={row} onEdit={handleEdit} onDelete={handleDelete} onView={setSelected} /> }
        ]}
        loading={loading}
        page={page}
        totalRecords={totalRecords}
        onPageChange={setPage}
        title={`Lista de Pasajeros (${totalRecords})`}
        globalFilter={query}
        setGlobalFilter={setQuery}
        searchPlaceholder="Buscar por nombre o correo"
        headerElements={
          <Dropdown 
            value={statusFilter} 
            options={[
              { label: 'Todos', value: 'all' },
              { label: 'Activos', value: 'active' },
              { label: 'Inactivos', value: 'inactive' },
              { label: 'Eliminados', value: 'deleted' }
            ]} 
            optionLabel="label"
            optionValue="value"
            onChange={(changeEvent) => { setStatusFilter(changeEvent.value); setPage(1); }} 
            placeholder="Filtrar por estado" 
          />
        }
      />

      <PassengerModals
        selected={selected}
        setSelected={setSelected}
        editing={editing}
        setEditing={setEditing}
        editForm={editForm}
        setEditForm={setEditForm}
        deleteConfirm={deleteConfirm}
        setDeleteConfirm={setDeleteConfirm}
        creating={creating}
        setCreating={setCreating}
        createForm={createForm}
        setCreateForm={setCreateForm}
        handleSave={handleSave}
        confirmDelete={confirmDelete}
        handleCreateSave={handleCreateSave}
        isSubmitting={isSubmitting}
      />
    </div>
    </>
  );
}
