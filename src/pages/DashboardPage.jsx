import { useMemo, useRef, useState } from "react";
import { Card } from "primereact/card";
import { Toast } from "primereact/toast";
import DashboardLiveMap from "../components/DashboardLiveMap";
import DashboardStatsGrid from "../components/dashboard/DashboardStatsGrid";
import DashboardSidePanel from "../components/dashboard/DashboardSidePanel";
import DashboardWelcomeBanner from "./dashboard/components/DashboardWelcomeBanner";
import DashboardMonitorHeader from "./dashboard/components/DashboardMonitorHeader";
import { useAuth } from "../context/AuthContext";
import { useDashboardData } from "./dashboard/hooks/useDashboardData";
import { useDashboardRealtime } from "./dashboard/hooks/useDashboardRealtime";
import { useDisconnectActions } from "./dashboard/hooks/useDisconnectActions";
import { CAMPUS_CENTER } from "./dashboard/dashboardConstants";

const PAGE_STYLE = { display: "flex", flexDirection: "column", gap: "1.25rem" };

const MONITOR_CARD_STYLE = {
  borderRadius: "1.25rem",
  border: "1px solid var(--border-color)",
  padding: "0.75rem 0.5rem",
  boxShadow: "0 4px 20px rgba(0,0,0,0.01)",
};

const MAP_CARD_STYLE = {
  border: "1px solid var(--border-color)",
  borderRadius: "1.25rem",
  overflow: "hidden",
  padding: 0,
};

function isDriverTrackable(driver) {
  return driver.is_online && driver.latitude !== null && driver.longitude !== null;
}

function selectOfflineDrivers(allDrivers, activeDrivers, selectedShiftId) {
  const activeIds = new Set(activeDrivers.map((driver) => driver.id));
  return allDrivers.filter((driver) => {
    if (activeIds.has(driver.id)) return false;
    return selectedShiftId ? driver.shift_id === selectedShiftId : driver.is_in_shift;
  });
}

function sumCancellations(cancellations) {
  return cancellations.reduce((total, item) => total + parseInt(item.count || 0), 0);
}

function averageWaitMinutes(waitTimes) {
  if (waitTimes.length === 0) return "0.0";
  const totalMinutes = waitTimes.reduce((total, item) => total + parseFloat(item.avg_wait_minutes || 0), 0);
  return (totalMinutes / waitTimes.length).toFixed(1);
}

export default function DashboardPage() {
  const { user, echo } = useAuth();
  const toastRef = useRef(null);
  const [selectedShiftId, setSelectedShiftId] = useState(null);
  const { data, actions } = useDashboardData({ user, toastRef });
  const { handleApproveDisconnect, handleRejectDisconnect } = useDisconnectActions({ toastRef });
  useDashboardRealtime({ echo, canManageDisconnects: data.canManageDisconnects, actions });

  const activeDrivers = useMemo(() => data.drivers.filter(isDriverTrackable), [data.drivers]);
  const offlineDrivers = useMemo(
    () => selectOfflineDrivers(data.allDrivers, activeDrivers, selectedShiftId),
    [data.allDrivers, activeDrivers, selectedShiftId],
  );
  const totalCancellations = useMemo(() => sumCancellations(data.cancellations), [data.cancellations]);
  const avgWaitTime = useMemo(() => averageWaitMinutes(data.waitTimes), [data.waitTimes]);

  return (
    <div className="dashboard-layout" style={PAGE_STYLE}>
      <Toast ref={toastRef} position="top-right" />
      <DashboardWelcomeBanner />

      <DashboardStatsGrid
        stats={data.stats}
        statsLoading={data.statsLoading}
        activeDriversCount={activeDrivers.length}
        totalCancellations={totalCancellations}
        avgWaitTime={avgWaitTime}
      />

      <Card style={MONITOR_CARD_STYLE}>
        <DashboardMonitorHeader lastUpdate={data.lastUpdate} />
        <div className="dashboard-monitor-grid">
          <div className="dashboard-map-card" style={MAP_CARD_STYLE}>
            <DashboardLiveMap drivers={activeDrivers} destinations={data.destinations} center={CAMPUS_CENTER} />
          </div>
          <DashboardSidePanel
            activeDrivers={activeDrivers}
            offlineDrivers={offlineDrivers}
            disconnectRequests={data.disconnectRequests}
            approvedDisconnects={data.approvedDisconnects}
            canManageDisconnects={data.canManageDisconnects}
            handleApproveDisconnect={handleApproveDisconnect}
            handleRejectDisconnect={handleRejectDisconnect}
            shifts={data.shifts}
            selectedShiftId={selectedShiftId}
            setSelectedShiftId={setSelectedShiftId}
          />
        </div>
      </Card>
    </div>
  );
}
