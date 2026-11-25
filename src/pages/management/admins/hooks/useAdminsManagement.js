import { useState, useEffect, useRef, useCallback } from "react";
import {
  fetchAdmins,
  createUserAdmin,
  updateAdmin,
  deleteAdmin,
  fetchPermissions,
} from "../../../../services/adminService";
import {
  DEFAULT_CREATE_FORM_STATE,
  DEFAULT_STATS,
  ADMIN_STATUS_FILTER,
  ADMIN_PAGINATION_CONFIG,
  SEARCH_DEBOUNCE_DELAY_MS,
  MIN_PASSWORD_LENGTH,
  TOAST_SEVERITY,
} from "../constants/adminConstants";

/**
 * Hook personalizado para encapsular toda la lógica de estado, sincronización con API
 * y operaciones CRUD para la gestión de administradores.
 */
export function useAdminsManagement(externalToastRef = null) {
  const internalToastRef = useRef(null);
  const toastRef = externalToastRef || internalToastRef;

  // Estados de datos y paginación
  const [adminsList, setAdminsList] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");
  const [debouncedQuery, setDebouncedQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState(ADMIN_STATUS_FILTER.ALL);
  const [currentPage, setCurrentPage] = useState(ADMIN_PAGINATION_CONFIG.DEFAULT_PAGE);
  const [totalRecords, setTotalRecords] = useState(0);
  const [globalStats, setGlobalStats] = useState(DEFAULT_STATS);
  const [permissionsList, setPermissionsList] = useState([]);

  // Estados de modales y operaciones
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [selectedAdmin, setSelectedAdmin] = useState(null);
  const [editingAdminId, setEditingAdminId] = useState(null);
  const [editForm, setEditForm] = useState(null);
  const [deleteConfirmId, setDeleteConfirmId] = useState(null);
  const [isCreating, setIsCreating] = useState(false);
  const [createForm, setCreateForm] = useState(DEFAULT_CREATE_FORM_STATE);

  // Se aplica un debounce a la búsqueda para no saturar al backend en cada tecla pulsada.
  // Además, se reinicia la paginación a la primera página ante cualquier nuevo término.
  useEffect(() => {
    const debounceTimer = setTimeout(() => {
      setDebouncedQuery(searchQuery);
      setCurrentPage(ADMIN_PAGINATION_CONFIG.DEFAULT_PAGE);
    }, SEARCH_DEBOUNCE_DELAY_MS);

    return () => clearTimeout(debounceTimer);
  }, [searchQuery]);

  // Carga inicial del catálogo global de permisos
  useEffect(() => {
    fetchPermissions()
      .then((catalogPermissions) => {
        setPermissionsList(catalogPermissions);
      })
      .catch((errorCatalog) => {
        console.error("Error al obtener catálogo de permisos:", errorCatalog);
        setPermissionsList([]);
      });
  }, []);

  const loadAdmins = useCallback(
    async (pageNumber = currentPage) => {
      setLoading(true);
      try {
        const responsePayload = await fetchAdmins({
          per_page: ADMIN_PAGINATION_CONFIG.DEFAULT_PAGE_SIZE,
          page: pageNumber,
          search: debouncedQuery,
          status: statusFilter,
        });

        setAdminsList(responsePayload?.data || []);
        setTotalRecords(responsePayload?.total || 0);

        if (responsePayload?.total_inactivos !== undefined) {
          setGlobalStats({
            inactive: responsePayload.total_inactivos || 0,
            deleted: responsePayload.total_eliminados || 0,
            total: responsePayload.total_registrados || 0,
          });
        }
      } catch (errorLoading) {
        console.error("Error al cargar administradores desde el servidor:", errorLoading);
        toastRef.current?.show({
          severity: TOAST_SEVERITY.ERROR,
          summary: "Error",
          detail: "No se pudieron cargar los administradores desde el servidor.",
        });
        setAdminsList([]);
        setTotalRecords(0);
      } finally {
        setLoading(false);
      }
    },
    [currentPage, debouncedQuery, statusFilter, toastRef]
  );

  useEffect(() => {
    loadAdmins(currentPage);
  }, [loadAdmins, currentPage]);

  const handleStatusFilterChange = (selectedStatus) => {
    setStatusFilter(selectedStatus);
    setCurrentPage(ADMIN_PAGINATION_CONFIG.DEFAULT_PAGE);
  };

  const handleOpenCreate = () => {
    setCreateForm(DEFAULT_CREATE_FORM_STATE);
    setIsCreating(true);
  };

  const handleCloseCreate = () => {
    setIsCreating(false);
  };

  const handleEditAdmin = async (adminRow) => {
    let availablePermissions = permissionsList;

    // Si la lista de permisos aún no ha cargado, se asegura una consulta antes de abrir el modal
    if (availablePermissions.length === 0) {
      try {
        availablePermissions = await fetchPermissions();
        setPermissionsList(availablePermissions);
      } catch (errorPermissions) {
        console.error("Error al recuperar permisos en edición:", errorPermissions);
        availablePermissions = [];
      }
    }

    setEditingAdminId(adminRow.id);
    const existingPermissions = adminRow.permissions || [];

    // Los permisos pueden venir como objetos estructurados, identificadores numéricos o nombres string.
    // Se unifican todos a IDs numéricos para que coincidan con la propiedad `value` de los Checkbox.
    const mappedPermissionIds = existingPermissions
      .map((permissionElement) => {
        if (typeof permissionElement === "object") return permissionElement.id;
        if (typeof permissionElement === "number") return permissionElement;
        return availablePermissions.find(
          (catalogItem) => catalogItem.name === permissionElement
        )?.id;
      })
      .filter(Boolean);

    setEditForm({
      ...adminRow,
      password: "",
      permissions: mappedPermissionIds,
    });
  };

  const handleCloseEdit = () => {
    setEditingAdminId(null);
    setEditForm(null);
  };

  const handleFormFieldChange = (fieldName, fieldValue, isEditMode) => {
    if (isEditMode) {
      setEditForm((previousFormState) => ({
        ...previousFormState,
        [fieldName]: fieldValue,
      }));
    } else {
      setCreateForm((previousFormState) => ({
        ...previousFormState,
        [fieldName]: fieldValue,
      }));
    }
  };

  const handlePermissionToggle = (isChecked, permissionIdentifier, isEditMode) => {
    const currentFormState = isEditMode ? editForm : createForm;
    const updateTargetState = isEditMode ? setEditForm : setCreateForm;

    let updatedPermissions = [...(currentFormState?.permissions || [])];
    if (isChecked) {
      updatedPermissions.push(permissionIdentifier);
    } else {
      updatedPermissions = updatedPermissions.filter(
        (existingIdentifier) => existingIdentifier !== permissionIdentifier
      );
    }

    updateTargetState((previousState) => ({
      ...previousState,
      permissions: updatedPermissions,
    }));
  };

  const handleSaveEdit = async () => {
    if (!editForm?.name?.trim() || !editForm?.email?.trim()) {
      toastRef.current?.show({
        severity: TOAST_SEVERITY.WARN,
        summary: "Datos incompletos",
        detail: "Por favor, rellena nombre y correo.",
      });
      return;
    }

    setIsSubmitting(true);
    try {
      const updatePayload = {
        name: editForm.name,
        email: editForm.email,
        is_active: editForm.is_active,
        permissions: editForm.permissions || [],
      };

      // Si el campo de contraseña está vacío, no se envía para mantener la clave existente sin sobreescribirla
      if (editForm.password?.trim()) {
        updatePayload.password = editForm.password.trim();
      }

      await updateAdmin(editForm.id, updatePayload);

      setEditingAdminId(null);
      setEditForm(null);
      toastRef.current?.show({
        severity: TOAST_SEVERITY.SUCCESS,
        summary: "Éxito",
        detail: "Administrador actualizado correctamente",
      });
      await loadAdmins();
    } catch (errorSave) {
      console.error("Error al actualizar la cuenta de administrador:", errorSave);
      toastRef.current?.show({
        severity: TOAST_SEVERITY.ERROR,
        summary: "Error al actualizar",
        detail: errorSave.response?.data?.error || "Error en el servidor",
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleSaveCreate = async () => {
    if (
      !createForm.name?.trim() ||
      !createForm.email?.trim() ||
      !createForm.password?.trim()
    ) {
      toastRef.current?.show({
        severity: TOAST_SEVERITY.WARN,
        summary: "Datos incompletos",
        detail: "Por favor complete nombre, correo y contraseña.",
      });
      return;
    }

    if (createForm.password.length < MIN_PASSWORD_LENGTH) {
      toastRef.current?.show({
        severity: TOAST_SEVERITY.WARN,
        summary: "Contraseña muy corta",
        detail: `La contraseña debe tener al menos ${MIN_PASSWORD_LENGTH} caracteres.`,
      });
      return;
    }

    setIsSubmitting(true);
    try {
      await createUserAdmin({
        name: createForm.name.trim(),
        email: createForm.email.trim(),
        password: createForm.password.trim(),
        permissions: createForm.permissions || [],
      });

      setIsCreating(false);
      setCreateForm(DEFAULT_CREATE_FORM_STATE);
      toastRef.current?.show({
        severity: TOAST_SEVERITY.SUCCESS,
        summary: "Creado",
        detail: "Administrador creado correctamente",
      });
      await loadAdmins();
    } catch (errorCreate) {
      console.error("Error al crear la cuenta de administrador:", errorCreate);
      toastRef.current?.show({
        severity: TOAST_SEVERITY.ERROR,
        summary: "Error al crear",
        detail: errorCreate.response?.data?.error || "Error en el servidor",
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleOpenDelete = (adminRow) => {
    setDeleteConfirmId(adminRow.id);
  };

  const handleCloseDelete = () => {
    setDeleteConfirmId(null);
  };

  const handleCloseDetail = () => {
    setSelectedAdmin(null);
  };

  const handleCreateFieldChange = (fieldName, fieldValue) => {
    handleFormFieldChange(fieldName, fieldValue, false);
  };

  const handleEditFieldChange = (fieldName, fieldValue) => {
    handleFormFieldChange(fieldName, fieldValue, true);
  };

  const handleCreatePermissionToggle = (isChecked, permissionIdentifier) => {
    handlePermissionToggle(isChecked, permissionIdentifier, false);
  };

  const handleEditPermissionToggle = (isChecked, permissionIdentifier) => {
    handlePermissionToggle(isChecked, permissionIdentifier, true);
  };

  const handleConfirmDelete = async () => {
    setIsSubmitting(true);
    try {
      await deleteAdmin(deleteConfirmId);
      setDeleteConfirmId(null);
      toastRef.current?.show({
        severity: TOAST_SEVERITY.SUCCESS,
        summary: "Eliminado",
        detail: "Administrador eliminado correctamente",
      });
      await loadAdmins();
    } catch (errorDelete) {
      console.error("Error al eliminar cuenta de administrador:", errorDelete);
      toastRef.current?.show({
        severity: TOAST_SEVERITY.ERROR,
        summary: "Error",
        detail:
          errorDelete.response?.data?.error || "No se pudo eliminar al administrador",
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  const isFormModalOpen = isCreating || Boolean(editingAdminId);
  const isEditMode = Boolean(editingAdminId);
  const activeFormData = isEditMode ? editForm : createForm;
  const handleCloseFormModal = isEditMode ? handleCloseEdit : handleCloseCreate;
  const handleSubmitFormModal = isEditMode ? handleSaveEdit : handleSaveCreate;
  const handleActiveFormFieldChange = isEditMode
    ? handleEditFieldChange
    : handleCreateFieldChange;
  const handleActivePermissionToggle = isEditMode
    ? handleEditPermissionToggle
    : handleCreatePermissionToggle;

  return {
    toastRef,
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
    isCreating,
    createForm,
    handleOpenCreate,
    handleCloseCreate,
    handleSaveCreate,
    editingAdminId,
    editForm,
    handleEditAdmin,
    handleCloseEdit,
    handleSaveEdit,
    deleteConfirmId,
    handleOpenDelete,
    handleCloseDelete,
    handleConfirmDelete,
    handleFormFieldChange,
    handlePermissionToggle,
    handleCreateFieldChange,
    handleEditFieldChange,
    handleCreatePermissionToggle,
    handleEditPermissionToggle,
    isFormModalOpen,
    isEditMode,
    activeFormData,
    handleCloseFormModal,
    handleSubmitFormModal,
    handleActiveFormFieldChange,
    handleActivePermissionToggle,
  };
}
