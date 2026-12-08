import { useRef, useState } from "react";
import ManagementPageHeader from "../../components/management/ManagementPageHeader";
import CustomDataTable from "../../components/ui/CustomDataTable";
import { Dropdown } from "primereact/dropdown";
import { Toast } from "primereact/toast";
import {
  fetchEvents,
  createEvent,
  updateEvent,
  deleteEvent,
  fetchAssignments,
} from "../../services/adminService";
import ManagementActionButtons from "../../components/management/ManagementActionButtons";
import StatCardPremium from "../../components/StatCardPremium";

import { getApiErrorMessage } from "../../utils/apiError";
import { formatDateTime } from "../../utils/dateUtils";
import EventFormDialog from "./events/components/EventFormDialog";
import EventDetailModal from "./events/components/EventDetailModal";
import EventDeleteDialog from "./events/components/EventDeleteDialog";
import { usePaginatedList } from '../../hooks/usePaginatedList';
const EMPTY_FORM = {
  id: null,
  name: "",
  description: "",
  start_date: null,
  end_date: null,
  is_active: true,
  assignment_ids: [],
};

const ASSIGNMENTS_DROPDOWN_LIMIT = 100;
const INITIAL_EVENT_STATS = { total: 0, active: 0, reserved: 0 };

function parseEventStats(responsePayload) {
  if (responsePayload?.total_registrados === undefined) return null;
  return {
    total: responsePayload.total_registrados || 0,
    active: responsePayload.total_activos || 0,
    reserved: responsePayload.total_conductores_reservados || 0,
  };
}

export default function EventsManagement() {
  const toast = useRef(null);

  const [assignments, setAssignments] = useState([]);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [statusFilter, setStatusFilter] = useState("all");

  // Modal states
  const [creating, setCreating] = useState(false);
  const [editing, setEditing] = useState(false);
  const [viewing, setViewing] = useState(false);
  const [deleteConfirm, setDeleteConfirm] = useState(null);
  const [form, setForm] = useState(EMPTY_FORM);
  const [selected, setSelected] = useState(null);

  const {
    items: events,
    totalRecords,
    loading,
    globalStats,
    page,
    setPage,
    searchQuery: globalFilterValue,
    setSearchQuery: setGlobalFilterValue,
    reload: loadData,
  } = usePaginatedList({
    fetchPage: fetchEvents,
    filters: { status: statusFilter },
    toastRef: toast,
    loadErrorMessage: "No se pudieron cargar los datos.",
    pageSize: 15,
    parseStats: parseEventStats,
    initialStats: INITIAL_EVENT_STATS,
  });

  const loadAssignmentsIfNeeded = async () => {
    if (assignments.length === 0) {
      try {
        const assignmentsData = await fetchAssignments({
          status: "active",
          // Backend caps per_page at 100, so the dropdown only lists the first 100 active assignments.
          per_page: ASSIGNMENTS_DROPDOWN_LIMIT,
        });
        let data = [];
        if (Array.isArray(assignmentsData)) {
          data = assignmentsData;
        } else if (assignmentsData && Array.isArray(assignmentsData.data)) {
          data = assignmentsData.data;
        }
        setAssignments(data);
      } catch (err) {
        console.error("Error cargando asignaciones:", err);
        toast.current?.show({
          severity: "error",
          summary: "Error",
          detail: getApiErrorMessage(err, "No se pudieron cargar las asignaciones."),
        });
      }
    }
  };

  const openCreate = () => {
    setForm(EMPTY_FORM);
    setCreating(true);
  };

  const openEdit = async (rowData) => {
    setForm({
      id: rowData.id,
      name: rowData.name,
      description: rowData.description,
      start_date: new Date(rowData.start_date),
      end_date: new Date(rowData.end_date),
      is_active: rowData.is_active,
      assignment_ids: rowData.assignments
        ? rowData.assignments.map((assignment) => assignment.id)
        : [],
    });
    setEditing(true);
    await loadAssignmentsIfNeeded();
  };

  const openView = (rowData) => {
    setSelected(rowData);
    setViewing(true);
  };

  const handleSave = async () => {
    try {
      if (!form.name || !form.start_date || !form.end_date) {
        toast.current?.show({
          severity: "warn",
          summary: "Atención",
          detail: "Por favor, completa los campos obligatorios.",
        });
        return;
      }

      setIsSubmitting(true);

      const pad = (dateUnit) => String(dateUnit).padStart(2, "0");
      const formatLocal = (dateValue) => `${dateValue.getFullYear()}-${pad(dateValue.getMonth() + 1)}-${pad(dateValue.getDate())} ${pad(dateValue.getHours())}:${pad(dateValue.getMinutes())}:${pad(dateValue.getSeconds())}`;
      
      const payload = {
        name: form.name,
        description: form.description,
        start_date: formatLocal(form.start_date),
        end_date: formatLocal(form.end_date),
        is_active: form.is_active,
        assignment_ids: form.assignment_ids,
      };

      if (creating) {
        await createEvent(payload);
        toast.current?.show({
          severity: "success",
          summary: "Éxito",
          detail: "Evento creado correctamente.",
        });
      } else {
        await updateEvent(form.id, payload);
        toast.current?.show({
          severity: "success",
          summary: "Éxito",
          detail: "Evento actualizado correctamente.",
        });
      }

      setCreating(false);
      setEditing(false);
      await loadData();
    } catch (error) {
      console.error("Error al guardar evento:", error);
      toast.current?.show({
        severity: "error",
        summary: "Error",
        detail: getApiErrorMessage(error, "Ocurrió un error al guardar el evento."),
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDelete = async () => {
    if (!deleteConfirm) return;
    setIsSubmitting(true);
    try {
      await deleteEvent(deleteConfirm.id);
      toast.current?.show({
        severity: "success",
        summary: "Éxito",
        detail: "Evento eliminado correctamente.",
      });
      setDeleteConfirm(null);
      await loadData();
    } catch (error) {
      console.error("Error al eliminar evento:", error);
      toast.current?.show({
        severity: "error",
        summary: "Error",
        detail: getApiErrorMessage(error, "Ocurrió un error al eliminar el evento."),
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  const closeForm = () => {
    setCreating(false);
    setEditing(false);
  };

  const actionsTemplate = (rowData) => (
    <ManagementActionButtons
      row={rowData}
      onEdit={openEdit}
      onDelete={setDeleteConfirm}
      onView={openView}
    />
  );

  const statusTemplate = (rowData) => {
    if (rowData.deleted_at) {
      return <span className="status-badge status-danger">Eliminado</span>;
    }

    const now = new Date();
    const start = new Date(rowData.start_date);
    const end = new Date(rowData.end_date);

    if (rowData.is_active === false || rowData.is_active === 0) {
      return <span className="status-badge status-inactivo">Inactivo</span>;
    }

    if (now < start) {
      return <span className="status-badge status-info">Futuro</span>;
    } else if (now > end) {
      return <span className="status-badge status-warning">Pasado</span>;
    }
    return <span className="status-badge status-activo">Activo</span>;
  };

  const assignmentsTemplate = (rowData) => {
    return rowData.assignments && rowData.assignments.length > 0
      ? `${rowData.assignments.length} asignacion(es)`
      : "Ninguno";
  };

  return (
    <div className="management-page">
      <Toast ref={toast} />
      <ManagementPageHeader
        title="Gestión de Eventos"
        subtitle="Definición de eventos especiales en el campus"
        icon="pi pi-ticket"
        buttonLabel="Nuevo Evento"
        onButtonClick={openCreate}
      />

      <div className="management-content">
        <div
          className="stats-grid"
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(auto-fit, minmax(250px, 1fr))",
            gap: "1.5rem",
            marginBottom: "2rem",
          }}
        >
          <StatCardPremium
            title="Total Eventos"
            value={globalStats.total}
            icon="pi pi-ticket"
            tone="blue"
            subtitle="Registrados en el sistema"
            loading={loading}
          />
          <StatCardPremium
            title="Eventos Activos"
            value={globalStats.active}
            icon="pi pi-calendar-clock"
            tone="green"
            subtitle="En curso actualmente"
            loading={loading}
          />
          <StatCardPremium
            title="Conductores Reservados"
            value={globalStats.reserved}
            icon="pi pi-car"
            tone="purple"
            subtitle="Asignados a eventos"
            loading={loading}
          />
        </div>

        <CustomDataTable
          value={events}
          loading={loading}
          dataKey="id"
          lazy={true}
          page={page}
          totalRecords={totalRecords}
          rows={15}
          onPageChange={(newPage) => setPage(newPage)}
          title="Listado de Eventos"
          globalFilter={globalFilterValue}
          setGlobalFilter={(val) => { setGlobalFilterValue(val); setPage(1); }}
          headerElements={
            <div style={{ display: 'flex', gap: '1rem', width: '100%', maxWidth: '300px' }}>
              <Dropdown
                value={statusFilter}
                options={[
                  { label: 'Todos', value: 'all' },
                  { label: 'Activos', value: 'active' },
                  { label: 'Pasados', value: 'past' },
                  { label: 'Futuros', value: 'future' },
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
            { field: "name", header: "Nombre" },
            {
              header: "Inicio",
              body: (row) => formatDateTime(row.start_date),
            },
            {
              header: "Fin",
              body: (row) => formatDateTime(row.end_date),
            },
            { header: "Estado", body: statusTemplate },
            { header: "Asignaciones a cargo", body: assignmentsTemplate },
            { header: "Acciones", body: actionsTemplate },
          ]}
        />
      </div>

      <EventFormDialog
        isCreating={creating}
        isVisible={creating || editing}
        form={form}
        setForm={setForm}
        assignments={assignments}
        onLoadAssignments={loadAssignmentsIfNeeded}
        onSave={handleSave}
        onClose={closeForm}
        isSubmitting={isSubmitting}
      />

      <EventDetailModal
        visible={viewing}
        onHide={() => setViewing(false)}
        selected={selected}
        statusTemplate={statusTemplate}
      />

      <EventDeleteDialog
        visible={!!deleteConfirm}
        onHide={() => setDeleteConfirm(null)}
        onConfirm={handleDelete}
        isSubmitting={isSubmitting}
      />
    </div>
  );
}
