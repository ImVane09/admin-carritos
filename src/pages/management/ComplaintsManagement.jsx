import { useState, useRef } from 'react';
import CustomDataTable from "../../components/ui/CustomDataTable";
import ManagementPageHeader from "../../components/management/ManagementPageHeader";
import { Button } from 'primereact/button';
import { Dropdown } from 'primereact/dropdown';
import { Toast } from 'primereact/toast';
import { fetchComplaints, updateComplaintStatus } from '../../services/adminService';
import { Dialog } from 'primereact/dialog';
import { InputText } from 'primereact/inputtext';
import { InputTextarea } from 'primereact/inputtextarea';
import StatCardPremium from '../../components/StatCardPremium';


import { getApiErrorMessage } from '../../utils/apiError';
import { formatDateOnly, formatTimeOnly } from '../../utils/dateUtils';
import { usePaginatedList } from '../../hooks/usePaginatedList';
const COMPLAINTS_PAGE_SIZE = 10;
const INITIAL_COMPLAINT_STATS = { pending: 0, resolved: 0, dismissed: 0, total: 0 };

function parseComplaintStats(responsePayload) {
  if (responsePayload?.total_pending === undefined) return null;
  return {
    pending: responsePayload.total_pending || 0,
    resolved: responsePayload.total_resolved || 0,
    dismissed: responsePayload.total_dismissed || 0,
    total: responsePayload.total_registrados || 0,
  };
}

export default function ComplaintsManagement() {
  const toast = useRef(null);
  const [statusFilter, setStatusFilter] = useState(null);
  const [selectedComplaint, setSelectedComplaint] = useState(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const {
    items: complaints,
    totalRecords,
    loading,
    globalStats,
    page,
    setPage,
    searchQuery: globalFilterValue,
    setSearchQuery: setGlobalFilterValue,
    reload: loadData,
  } = usePaginatedList({
    fetchPage: fetchComplaints,
    filters: { status: statusFilter },
    toastRef: toast,
    loadErrorMessage: "No se pudieron cargar las quejas.",
    pageSize: COMPLAINTS_PAGE_SIZE,
    parseStats: parseComplaintStats,
    initialStats: INITIAL_COMPLAINT_STATS,
  });

  const handleSaveStatus = async () => {
    if (!selectedComplaint) return;
    setIsSubmitting(true);
    try {
      await updateComplaintStatus(selectedComplaint.id, selectedComplaint.status);
      toast.current?.show({ severity: 'success', summary: 'Éxito', detail: 'Estado actualizado' });
      setSelectedComplaint(null);
      loadData();
    } catch (err) {
      console.error(err);
      toast.current?.show({ severity: 'error', summary: 'Error', detail: getApiErrorMessage(err, 'No se pudo actualizar el estado') });
    } finally {
      setIsSubmitting(false);
    }
  };

  const dialogFooter = (
    <div className="flex justify-content-end gap-2">
      <Button label="Cancelar" icon="pi pi-times" onClick={() => setSelectedComplaint(null)} className="p-button-text" />
      <Button label="Guardar" icon="pi pi-check" onClick={handleSaveStatus} autoFocus loading={isSubmitting} />
    </div>
  );

  const statusBodyTemplate = (rowData) => {
    let badgeClass = 'status-badge ';
    let label = 'Desconocido';

    if (rowData.status === 'pending') {
      badgeClass += 'status-warning';
      label = 'Pendiente';
    } else if (rowData.status === 'resolved') {
      badgeClass += 'status-activo';
      label = 'Resuelta';
    } else if (rowData.status === 'dismissed') {
      badgeClass += 'status-danger';
      label = 'Desestimada';
    }

    return (
      <span className={badgeClass}>
        {label}
      </span>
    );
  };

  const actionsBodyTemplate = (rowData) => {
    return (
      <Button 
        icon="pi pi-eye" 
        rounded 
        text 
        severity="info" 
        onClick={() => setSelectedComplaint(rowData)} 
        tooltip="Ver Detalles"
      />
    );
  };

  const userBodyTemplate = (rowData) => {
    return rowData.user ? rowData.user.name : 'Usuario Desconocido';
  };

  const dateBodyTemplate = (rowData) => {
    if (!rowData.created_at) return '-';
    return `${formatDateOnly(rowData.created_at)} ${formatTimeOnly(rowData.created_at)}`;
  };

  return (
    <div className="management-section">
      <Toast ref={toast} />
      
      <ManagementPageHeader
        title="Quejas de Usuarios"
        subtitle="Gestión de quejas y reclamos de pasajeros"
        icon="pi pi-exclamation-circle"
      />

      <div className="dashboard-grid-premium">
        <StatCardPremium title="Total Quejas" value={globalStats.total} icon="pi pi-exclamation-circle" tone="red" subtitle="Registradas en el sistema" loading={loading} />
        <StatCardPremium title="Pendientes" value={globalStats.pending} icon="pi pi-clock" tone="amber" subtitle="A la espera de revisión" loading={loading} />
        <StatCardPremium title="Resueltas" value={globalStats.resolved} icon="pi pi-check" tone="green" subtitle="Quejas solucionadas" loading={loading} />
      </div>

        <CustomDataTable
          value={complaints}
          columns={[
            { field: 'id', header: 'ID' },
            { field: 'created_at', header: 'Fecha', body: dateBodyTemplate },
            { header: 'Pasajero', body: userBodyTemplate },
            { field: 'subject', header: 'Asunto' },
            { header: 'Estado', body: statusBodyTemplate },
            { header: 'Acciones', body: actionsBodyTemplate, style: { minWidth: '100px' } }
          ]}
          loading={loading}
          page={page}
          totalRecords={totalRecords}
          rows={COMPLAINTS_PAGE_SIZE}
          onPageChange={setPage}
          title="Lista de Quejas"
          globalFilter={globalFilterValue}
          setGlobalFilter={(val) => { setGlobalFilterValue(val); setPage(1); }}
          headerElements={
            <div className="management-toolbar-filters">
              <Dropdown 
                value={statusFilter} 
                options={[
                  { label: 'Todas', value: null },
                  { label: 'Pendientes', value: 'pending' },
                  { label: 'Resueltas', value: 'resolved' },
                  { label: 'Desestimadas', value: 'dismissed' }
                ]} 
                optionLabel="label"
                optionValue="value"
                onChange={(changeEvent) => { setStatusFilter(changeEvent.value); setPage(1); }} 
                placeholder="Filtrar por estado" 
              />
            </div>
          }
        />

      {/* Modal de Detalles de la Queja */}
      <Dialog 
        header="Detalles de la Queja" 
        visible={!!selectedComplaint} 
        style={{ width: '40vw' }} 
        onHide={() => setSelectedComplaint(null)}
        footer={dialogFooter}
      >
        {selectedComplaint && (
          <div className="flex flex-column gap-2 p-fluid">
            <div className="field">
              <label className="font-bold">Pasajero</label>
              <InputText value={selectedComplaint.user?.name || 'Usuario Desconocido'} readOnly />
            </div>
            <div className="field">
              <label className="font-bold">Asunto</label>
              <InputText value={selectedComplaint.subject || ''} readOnly />
            </div>
            <div className="field">
              <label className="font-bold">Descripción</label>
              <InputTextarea value={selectedComplaint.description || ''} readOnly rows={4} autoResize />
            </div>
            
            {selectedComplaint.vehicle && (
              <div className="field">
                <label className="font-bold">Vehículo</label>
                <InputText value={`${selectedComplaint.vehicle.name} ${selectedComplaint.vehicle.model} (${selectedComplaint.vehicle.color}) - ${selectedComplaint.vehicle.serial_number}`} readOnly />
              </div>
            )}

            {selectedComplaint.trip && (
              <>
                <div className="surface-border border-top-1 my-3"></div>
                <div className="text-xl font-bold mb-3 text-primary">Información del Viaje Asociado</div>
                
                <div className="flex flex-column gap-3 surface-ground p-3 border-round">
                  <div className="flex align-items-center gap-2">
                    <i className="pi pi-map-marker text-primary text-xl"></i>
                    <div>
                      <div className="font-bold">Ruta (Viaje #{selectedComplaint.trip.id})</div>
                      <div className="text-sm text-color-secondary">
                        {selectedComplaint.trip.origin_address || 'Ubicación Actual'} <i className="pi pi-arrow-right mx-1 text-xs"></i> {selectedComplaint.trip.destination_address || 'Destino'}
                      </div>
                    </div>
                  </div>

                  {selectedComplaint.trip.driver && (
                    <div className="flex align-items-center gap-2">
                      <i className="pi pi-id-card text-primary text-xl"></i>
                      <div>
                        <div className="font-bold">Conductor</div>
                        <div className="text-sm text-color-secondary">{selectedComplaint.trip.driver.name}</div>
                      </div>
                    </div>
                  )}

                  {selectedComplaint.trip.driver?.assignment?.vehicle && (
                    <div className="flex align-items-center gap-2">
                      <i className="pi pi-car text-primary text-xl"></i>
                      <div>
                        <div className="font-bold">Vehículo</div>
                        <div className="text-sm text-color-secondary">
                          {selectedComplaint.trip.driver.assignment.vehicle.name} ({selectedComplaint.trip.driver.assignment.vehicle.color}) - <span className="font-bold">{selectedComplaint.trip.driver.assignment.vehicle.serial_number}</span>
                        </div>
                      </div>
                    </div>
                  )}
                </div>
              </>
            )}

            <div className="field">
              <label className="font-bold">Cambiar Estado</label>
              <Dropdown
                value={selectedComplaint.status}
                options={[
                  { label: 'Pendiente', value: 'pending' },
                  { label: 'Resuelta', value: 'resolved' },
                  { label: 'Desestimada', value: 'dismissed' }
                ]}
                onChange={(changeEvent) => setSelectedComplaint(prev => ({ ...prev, status: changeEvent.value }))}
                optionLabel="label"
                placeholder="Seleccionar Estado"
              />
            </div>
          </div>
        )}
      </Dialog>
    </div>
  );
}
