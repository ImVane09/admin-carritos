# admin-carritos — Consola Web Administrativa

Panel web de administración, auditoría y monitoreo operativo en tiempo real del sistema de transporte universitario. Desarrollado con **React 19**, **Vite 8**, **React Router 7**, la suite de componentes **PrimeReact 10**, **PrimeFlex**, **Chart.js**, **Leaflet** y suscripción a eventos WebSocket con **Laravel Echo**.

---

## 🏛️ Arquitectura Modular por Módulos CRUD

El panel web implementa una arquitectura desacoplada basada en módulos CRUD independientes (`src/pages/management/`), donde cada dominio cuenta con sus propios subcomponentes de presentación, hooks reactivos de lógica y constantes semánticas:

```mermaid
flowchart TD
    subgraph ManagementModule["Módulos de Gestión (src/pages/management/)"]
        subgraph AdminsDomain["Módulo admins/"]
            AdminsPage["AdminsManagement.jsx"]
            AdminsHook["hooks/useAdminsManagement.js"]
            AdminsComponents["components/\n(AdminsTable, AdminFormModal,\nAdminDetailModal, AdminDeleteDialog)"]
            AdminsConst["constants/adminConstants.js"]
            
            AdminsPage --> AdminsHook
            AdminsPage --> AdminsComponents
            AdminsHook & AdminsComponents --> AdminsConst
        end

        subgraph TripsDomain["Módulo trips/"]
            TripsPage["TripsHistoryManagement.jsx"]
            TripsHook["hooks/useTripsHistory.js"]
            TripsComponents["components/\n(TripsHistoryTable, TripDetailModal)"]
            TripsConst["constants/tripConstants.js"]
            
            TripsPage --> TripsHook
            TripsPage --> TripsComponents
            TripsHook & TripsComponents --> TripsConst
        end
    end

    subgraph SharedCore["Núcleo Compartido"]
        GlobalHooks["src/hooks/useDebounce.js"]
        DateUtils["src/utils/dateUtils.js"]
        UIComponents["src/components/ui/\n(CustomDataTable, DateRangeFilter, KpiCard)"]
        LiveMaps["src/components/\n(DashboardLiveMap, HeatMap, DestinationMapPicker)"]
    end

    AdminsHook & TripsHook --> GlobalHooks
    TripsComponents --> DateUtils
    TripsComponents & AdminsComponents --> UIComponents
```

---

### 1. Módulo de Administradores (`src/pages/management/admins/`)

Aísla la gestión de credenciales y la matriz de permisos para los usuarios con privilegios administrativos:

- **`hooks/useAdminsManagement.js`:**
  - Gestiona el estado de carga, paginación en servidor (`ADMIN_PAGINATION_CONFIG`), filtrado por estado (`ADMIN_STATUS_FILTER.ACTIVE`, `INACTIVE`, `DELETED`) y búsqueda con retardo (`SEARCH_DEBOUNCE_DELAY_MS`).
  - Orquesta las mutaciones hacia `adminService` (creación, edición, borrado lógico) y dispara retroalimentación mediante `Toast` (`TOAST_SEVERITY.SUCCESS`, `ERROR`).
- **`components/AdminsTable.jsx`:**
  - Renderiza la tabla de administradores con badges de estado, roles y botones de acción (ver detalle, editar, eliminar).
- **`components/AdminFormModal.jsx`:**
  - Formulario modal con validación de longitud mínima de contraseña (`MIN_PASSWORD_LENGTH = 8`), correo corporativo y asignación múltiple de permisos mediante checkboxes.
- **`components/AdminDetailModal.jsx`:**
  - Vista modal de auditoría con la información completa del usuario y su lista de permisos habilitados.
- **`components/AdminDeleteDialog.jsx`:**
  - Diálogo modal de confirmación destructiva para prevenir bajas accidentales.
- **`constants/adminConstants.js`:**
  - Diccionario inmutable de permisos (`PERMISSION_LABELS`), estados de formulario por defecto (`DEFAULT_CREATE_FORM_STATE`, `DEFAULT_EDIT_FORM_STATE`) y métricas globales (`DEFAULT_STATS`).

---

### 2. Módulo de Historial y Auditoría de Viajes (`src/pages/management/trips/`)

Especializado en la auditoría, análisis y seguimiento detallado de todas las carreras individuales y compartidas (carpooling):

- **`hooks/useTripsHistory.js`:**
  - Centraliza la sincronización con el endpoint `/api/admin/trips`, aplicando paginación server-side (`TRIP_PAGINATION_CONFIG`), filtrado por estado (`TRIP_STATUS_FILTER_OPTIONS`), término de búsqueda con debounce y cálculo de métricas agregadas (`DEFAULT_TRIP_STATS`).
- **`components/TripsHistoryTable.jsx`:**
  - Tabla de carreras con badges configurados dinámicamente (`TRIP_STATUS_BADGE_CONFIG`), contador de pasajeros a bordo, cálculo de duración y columna de acciones.
- **`components/TripDetailModal.jsx`:**
  - Inspección profunda de la carrera: mapa con coordenadas de origen y destino, información del conductor y vehículo, calificaciones y tabla interna de todos los pasajeros que compartieron el viaje con su estado individual (`requested`, `boarded`, `dropped_off`, `cancelled`).
- **`constants/tripConstants.js`:**
  - Identificadores de estado (`TRIP_STATE_IDS.REQUESTED`, `ACCEPTED`, `COMPLETED`, `IN_PROGRESS`, `CANCELLED`), etiquetas de pasajeros (`PASSENGER_STATUS_LABELS`), estilos visuales de badges y función de traducción `translatePassengerStatus`.

---

### 3. Hooks y Utilidades Transversales

- **`src/hooks/useDebounce.js`:**
  - Hook genérico de retardo reactivo para campos de búsqueda textual. Previene ráfagas de consultas a la API mientras el usuario escribe en los inputs de filtro.
- **`src/utils/dateUtils.js`:**
  - Funciones puras de formateo localizado (`formatDate`, `formatTime`, `formatIsoDate`) para estandarizar la representación temporal en tablas, reportes y modales.

---

### 4. Componentes UI Reutilizables

- **`CustomDataTable.jsx` (`src/components/ui/`):**
  - Componente de tabla con diseño unificado sobre `DataTable` de PrimeReact: soporta paginación, spinners de carga, encabezados con buscadores rápidos y mensajes semánticos ante listas vacías.
- **`DateRangeFilter.jsx` (`src/components/ui/`):**
  - Selector de rangos de fechas con calendarios y presets predefinidos (Hoy, Últimos 7 días, Este mes) para la generación de reportes operativos.
- **`DetailModal.jsx` (`src/components/ui/`):**
  - Modal genérico de dos columnas para visualización estructurada de registros.
- **`StatCardPremium.jsx` & `KpiCard.jsx`:**
  - Tarjetas de indicadores clave (KPIs) con bordes codificados por color, iconos vectoriales y soporte para métricas porcentuales.

---

### 5. Cartografía en Tiempo Real y Mapas de Calor

- **`DashboardLiveMap.jsx` (`src/components/`):**
  - Mapa interactivo Leaflet que escucha en tiempo real el canal privado de WebSockets `private-drivers.location` de Reverb. Actualiza los carritos en circulación con marcadores vectoriales SVG (`carritoMarkerBase64.js`) y orientación angular según la dirección de marcha.
- **`HeatMap.jsx` (`src/components/`):**
  - Renderizado de mapas de densidad (kernel density) sobre OpenStreetMap para identificar geográficamente los puntos del campus con mayor congestión o demanda de carreras.
- **`DestinationMapPicker.jsx` (`src/components/`):**
  - Selector cartográfico con pin arrastrable para dar de alta o ajustar la geolocalización exacta de paradas y edificios universitarios.

---

## 🛠️ Stack Tecnológico y Configuración

| Dependencia | Versión | Rol en el Proyecto |
| :--- | :--- | :--- |
| **React** | `19.2.x` | Núcleo de componentes y reconciliación de la interfaz. |
| **Vite** | `8.0.x` | Servidor de desarrollo con Hot Module Replacement (HMR) y bundler. |
| **PrimeReact** | `10.9.x` | Librería UI corporativa (DataTables, Dialogs, Toasts, Menús). |
| **PrimeFlex** | `4.0.x` | Sistema utilitario de layout en grid y flexbox. |
| **PrimeIcons** | `7.0.x` | Iconografía vectorial del panel. |
| **Chart.js** | `4.5.x` | Gráficos estadísticos de líneas, barras y dona. |
| **Leaflet** | `1.9.x` | Mapas interactivos con capas de OpenStreetMap. |
| **Laravel Echo** | `2.3.x` | Cliente de WebSockets para suscripción a eventos de Reverb. |

---

## ⚙️ Variables de Entorno (`.env`)

Copia el archivo de ejemplo para configurar la conectividad con el backend:

```bash
cp .env.example .env
```

| Variable | Valor Local | Propósito |
| :--- | :--- | :--- |
| **`VITE_API_URL`** | `http://localhost:8000/api` | Endpoint base de la API Laravel. |
| **`VITE_REVERB_APP_KEY`** | `app-key` | Llave pública de conexión con Laravel Reverb. |
| **`VITE_REVERB_PORT`** | `8080` | Puerto en el que transmite el servidor de WebSockets. |
| **`VITE_REVERB_SCHEME`** | `http` | Esquema del protocolo WebSocket (`http` en local, `https` en prod). |

---

## 💻 Comandos de Compilación y Ejecución

```bash
# 1. Instalación de paquetes
npm install

# 2. Iniciar servidor de desarrollo (por defecto en puerto 5175)
npm run dev

# 3. Análisis estático y reglas de código
npm run lint

# 4. Generación de bundle de producción en el directorio dist/
npm run build

# 5. Previsualización local del bundle compilado
npm run preview
```

---

## 🔒 Seguridad y Rutas Protegidas

1. **Tokens JWT:** Todas las peticiones HTTP emitidas mediante Axios incluyen el interceptor que inyecta `Authorization: Bearer <token>`.
2. **Guards de Navegación:**
   - `ProtectedRoute.jsx`: Impide el acceso a usuarios no autenticados, redirigiendo a `/login`.
   - `PermissionRoute.jsx`: Evalúa la matriz de permisos del usuario (`user.permissions`) frente a los requerimientos de la ruta (por ejemplo, restringir el acceso a `AuditLogsManagement` únicamente a superadministradores).
