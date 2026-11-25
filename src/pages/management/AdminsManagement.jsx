import { useRef } from "react";
import { Toast } from "primereact/toast";
import ManagementPageHeader from "../../components/management/ManagementPageHeader";
import StatCardPremium from "../../components/StatCardPremium";
import { useAdminsManagement } from "./admins/hooks/useAdminsManagement";
import AdminsTable from "./admins/components/AdminsTable";
import AdminFormModal from "./admins/components/AdminFormModal";
import AdminDetailModal from "./admins/components/AdminDetailModal";
import AdminDeleteDialog from "./admins/components/AdminDeleteDialog";

/**
 * Componente orquestador para la gestión de administradores.
 * Ensambla el encabezado, tarjetas KPI, tabla paginada y modales especializados.
 */
export default function AdminsManagement() {
  const toastRef = useRef(null);
  const {
    adminsList,
    loading,
    searchQuery,
    setSearchQuery,
    statusFilter,
    handleStatusFilterChange,
    currentPage,
    setCurrentPage,
    totalRecords,
    globalStats,
    permissionsList,
    isSubmitting,
    selectedAdmin,
    setSelectedAdmin,
    handleCloseDetail,
    handleOpenCreate,
    handleEditAdmin,
    handleOpenDelete,
    isFormModalOpen,
    isEditMode,
    activeFormData,
    handleCloseFormModal,
    handleSubmitFormModal,
    handleActiveFormFieldChange,
    handleActivePermissionToggle,
    deleteConfirmId,
    handleCloseDelete,
    handleConfirmDelete,
  } = useAdminsManagement(toastRef);

  return (
    <>
      <Toast ref={toastRef} />

      <div className="management-section">
        <ManagementPageHeader
          title="Administradores"
          subtitle="Gestión de cuentas administrativas del sistema"
          icon="pi pi-shield"
          buttonLabel="Nuevo Admin"
          onButtonClick={handleOpenCreate}
        />

        <div className="dashboard-grid-premium">
          <StatCardPremium
            title="Total Administradores"
            value={globalStats.total}
            icon="pi pi-shield"
            tone="blue"
            subtitle="Registrados en sistema"
            loading={loading}
          />
          <StatCardPremium
            title="Inactivos"
            value={globalStats.inactive}
            icon="pi pi-user-minus"
            tone="amber"
            subtitle="En el sistema"
            loading={loading}
          />
          <StatCardPremium
            title="Eliminados"
            value={globalStats.deleted}
            icon="pi pi-trash"
            tone="red"
            subtitle="En el sistema"
            loading={loading}
          />
        </div>

        <AdminsTable
          adminsList={adminsList}
          loading={loading}
          currentPage={currentPage}
          totalRecords={totalRecords}
          onPageChange={setCurrentPage}
          searchQuery={searchQuery}
          onSearchChange={setSearchQuery}
          statusFilter={statusFilter}
          onStatusFilterChange={handleStatusFilterChange}
          onView={setSelectedAdmin}
          onEdit={handleEditAdmin}
          onDelete={handleOpenDelete}
        />

        <AdminDetailModal
          selectedAdmin={selectedAdmin}
          onClose={handleCloseDetail}
        />

        <AdminFormModal
          visible={isFormModalOpen}
          isEditMode={isEditMode}
          formData={activeFormData}
          permissionsList={permissionsList}
          isSubmitting={isSubmitting}
          onClose={handleCloseFormModal}
          onSubmit={handleSubmitFormModal}
          onFieldChange={handleActiveFormFieldChange}
          onPermissionToggle={handleActivePermissionToggle}
        />

        <AdminDeleteDialog
          visible={Boolean(deleteConfirmId)}
          isSubmitting={isSubmitting}
          onClose={handleCloseDelete}
          onConfirm={handleConfirmDelete}
        />
      </div>
    </>
  );
}
