import { useEffect, useMemo, useRef, useState } from "react";
import { Tag } from "primereact/tag";
import { Toast } from "primereact/toast";
import { fetchReportsAllSummary, fetchReportsDriversSummary, exportDriversReport } from "../../services/adminService";
import DateRangeFilter from "../../components/ui/DateRangeFilter";
import CustomDataTable from "../../components/ui/CustomDataTable";
import DriverReportCharts from "../../components/reports/DriverReportCharts";

import { useDebounce } from "../../hooks/useDebounce";
import { getApiErrorMessage } from "../../utils/apiError";
export default function DriverReport() {
  const [loading, setLoading] = useState(true);
  const [drivers, setDrivers] = useState([]);
  const [allDriversForKpis, setAllDriversForKpis] = useState([]);
  const [ratings, setRatings] = useState({ distribution: [], comments: [] });
  const [globalFilter, setGlobalFilter] = useState("");
  const debouncedGlobalFilter = useDebounce(globalFilter);
  const toast = useRef(null);
  const latestPageRequestIdRef = useRef(0);
  const [driversPage, setDriversPage] = useState(1);
  const [driversTotal, setDriversTotal] = useState(0);

  const [startDate, setStartDate] = useState(() => {
    const start = new Date();
    start.setDate(start.getDate() - 30);
    return start;
  });

  const [endDate, setEndDate] = useState(() => new Date());

  const formatDate = (date) => {
    if (!date) return null;
    const parsedDate = new Date(date);
    let month = "" + (parsedDate.getMonth() + 1);
    let day = "" + parsedDate.getDate();
    const year = parsedDate.getFullYear();
    if (month.length < 2) month = "0" + month;
    if (day.length < 2) day = "0" + day;
    return [year, month, day].join("-");
  };

  const showLoadError = (error, fallbackMessage) => {
    toast.current?.show({
      severity: "error",
      summary: "Error",
      detail: getApiErrorMessage(error, fallbackMessage),
    });
  };

  const fetchPaginatedDrivers = async (pageVal, searchVal) => {
    const requestId = ++latestPageRequestIdRef.current;
    try {
      const params = { per_page: 5, page: pageVal, search: searchVal };
      if (startDate) params.start_date = formatDate(startDate);
      if (endDate) params.end_date = formatDate(endDate);

      const result = await fetchReportsDriversSummary(params);
      if (requestId !== latestPageRequestIdRef.current) return;
      setDrivers(result?.data || []);
      setDriversTotal(result?.total || 0);
    } catch (error) {
      console.error("Error al cargar conductores paginados:", error);
      showLoadError(error, "No se pudo cargar la tabla del reporte.");
    }
  };

  const loadData = async (showSpinner = false) => {
    if (showSpinner) setLoading(true);
    try {
      const params = {};
      if (startDate) params.start_date = formatDate(startDate);
      if (endDate) params.end_date = formatDate(endDate);

      const data = await fetchReportsAllSummary(params);
      setAllDriversForKpis(data.drivers || []);
      setRatings(data.ratings || { distribution: [], comments: [] });

      await fetchPaginatedDrivers(1, debouncedGlobalFilter);
      setDriversPage(1);
    } catch (error) {
      console.error("Error al cargar datos del reporte:", error);
      showLoadError(error, "No se pudieron cargar los datos del reporte.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const handleSearchChange = (searchValue) => {
    setGlobalFilter(searchValue);
    setDriversPage(1);
  };

  useEffect(() => {
    if (!loading) {
      fetchPaginatedDrivers(driversPage, debouncedGlobalFilter);
    }
  }, [driversPage, debouncedGlobalFilter]);

  const totalCompletedTrips = useMemo(() => allDriversForKpis.reduce((sum, driver) => sum + parseInt(driver.completed_trips || 0), 0), [allDriversForKpis]);
  const averageSystemScore = useMemo(() => {
    const ratedDrivers = allDriversForKpis.filter((driver) => driver.rating_count > 0);
    if (ratedDrivers.length === 0) return 5.0;
    const sum = ratedDrivers.reduce((acc, driver) => acc + parseFloat(driver.score || 0), 0);
    return (sum / ratedDrivers.length).toFixed(2);
  }, [allDriversForKpis]);

  const handleExport = async () => {
    const params = {
      start_date: startDate ? startDate.toISOString().split("T")[0] : null,
      end_date: endDate ? endDate.toISOString().split("T")[0] : null,
    };
    if (debouncedGlobalFilter) {
      params.search = debouncedGlobalFilter;
    }
    await exportDriversReport(params);
  };

  const statusTemplate = (rowData) => (
    <Tag
      value={rowData.is_active ? "Activo" : "Inactivo"}
      severity={rowData.is_active ? "success" : "danger"}
      style={{ borderRadius: "999px", padding: "0.25rem 0.6rem" }}
    />
  );

  const tableColumns = [
    { field: "name", header: "Nombre" },
    { field: "email", header: "Correo" },
    { field: "completed_trips", header: "Completados" },
    { field: "canceled_trips", header: "Cancelados" },
    { header: "Estado", body: statusTemplate }
  ];

  return (
    <div className="reports-layout" style={{ display: "flex", flexDirection: "column", gap: "1.25rem" }}>
      <Toast ref={toast} position="top-right" />
      <div className="dashboard-welcome-banner">
        <div className="welcome-banner-content">
          <h1>Reporte de Conductores</h1>
          <p>Auditoría de rendimiento, cancelaciones y calificaciones de los conductores.</p>
        </div>
        <DateRangeFilter
          startDate={startDate}
          setStartDate={setStartDate}
          endDate={endDate}
          setEndDate={setEndDate}
          onFilter={loadData}
          loading={loading}
        />
      </div>

      <div className="dashboard-grid-premium">
        <div className="stat-card-premium blue">
          <div className="stat-premium-info">
            <span>Carreras Completadas</span>
            <h2>{totalCompletedTrips}</h2>
          </div>
          <div className="stat-premium-icon"><i className="pi pi-check-circle" /></div>
        </div>
        <div className="stat-card-premium amber">
          <div className="stat-premium-info">
            <span>Calificación Promedio</span>
            <h2>{averageSystemScore} ★</h2>
          </div>
          <div className="stat-premium-icon"><i className="pi pi-star-fill" /></div>
        </div>
      </div>

      <DriverReportCharts 
        drivers={drivers}
        ratings={ratings}
        loading={loading}
      />

      <CustomDataTable
        value={drivers}
        columns={tableColumns}
        loading={loading}
        page={driversPage}
        totalRecords={driversTotal}
        onPageChange={setDriversPage}
        title="Detalle de Conductores"
        globalFilter={globalFilter}
        setGlobalFilter={handleSearchChange}
        searchPlaceholder="Buscar conductor..."
        onExport={handleExport}
        showExport={true}
      />
    </div>
  );
}
