import { Dropdown } from "primereact/dropdown";
import CustomDataTable from "../../../../components/ui/CustomDataTable";
import ManagementActionButtons from "../../../../components/management/ManagementActionButtons";
import { STATUS_FILTER_OPTIONS } from "../constants/adminConstants";

/**
 * Tabla personalizada para el listado, paginación, búsqueda y acciones sobre administradores.
 */
export default function AdminsTable({
  adminsList,
  loading,
  currentPage,
  totalRecords,
  onPageChange,
  searchQuery,
  onSearchChange,
  statusFilter,
  onStatusFilterChange,
  onView,
  onEdit,
  onDelete,
}) {
  const renderStatusBadge = (adminRow) => {
    if (adminRow.deleted_at) {
      return (
        <span
          className="status-badge status-inactivo"
          style={{ backgroundColor: "#e57373", color: "#fff" }}
        >
          Eliminado
        </span>
      );
    }

    return (
      <span
        className={`status-badge status-${adminRow.is_active ? "activo" : "inactivo"}`}
      >
        {adminRow.is_active ? "Activo" : "Inactivo"}
      </span>
    );
  };

  const renderActionButtons = (adminRow) => (
    <ManagementActionButtons
      row={adminRow}
      onEdit={onEdit}
      onDelete={onDelete}
      onView={onView}
    />
  );

  const tableColumns = [
    { field: "name", header: "Nombre" },
    { field: "email", header: "Correo" },
    { header: "Estado", body: renderStatusBadge },
    { header: "Acciones", body: renderActionButtons },
  ];

  const statusDropdownFilter = (
    <Dropdown
      value={statusFilter}
      options={STATUS_FILTER_OPTIONS}
      optionLabel="label"
      optionValue="value"
      onChange={(dropdownChangeEvent) => {
        onStatusFilterChange(dropdownChangeEvent.value);
      }}
      placeholder="Filtrar por estado"
    />
  );

  return (
    <CustomDataTable
      value={adminsList}
      columns={tableColumns}
      loading={loading}
      page={currentPage}
      totalRecords={totalRecords}
      onPageChange={onPageChange}
      title={`Lista de Administradores (${totalRecords})`}
      globalFilter={searchQuery}
      setGlobalFilter={onSearchChange}
      searchPlaceholder="Buscar por nombre o correo"
      headerElements={statusDropdownFilter}
    />
  );
}
