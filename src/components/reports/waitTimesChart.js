import { formatUtcDayMonth } from "../../utils/dateUtils";

export const WAIT_TIMES_CHART_SUBTITLE =
  "Promedio en minutos desde la solicitud hasta la aceptación, y desde la aceptación hasta que el pasajero aborda.";

// Two series share this chart, so it shows the legend the other report charts hide.
export const WAIT_TIMES_CHART_OPTIONS = {
  responsive: true,
  maintainAspectRatio: false,
  plugins: { legend: { display: true, position: "bottom" } },
  scales: {
    x: { grid: { display: false } },
    y: { grid: { color: "#f1f5f9" } },
  },
};

const buildBarSeries = (label, data, color, fillColor) => ({
  label,
  data,
  backgroundColor: fillColor,
  borderColor: color,
  borderWidth: 1,
  borderRadius: 6,
});

/**
 * Wait until acceptance and until physical pickup per day (thesis: time to digital acceptance vs. pickup).
 */
export function buildWaitTimesChartData(waitTimes) {
  return {
    labels: waitTimes.map((item) => (item.date ? formatUtcDayMonth(item.date) : "—")),
    datasets: [
      buildBarSeries(
        "Tiempo de Atención Promedio (min)",
        waitTimes.map((item) => parseFloat(item.avg_wait_minutes)),
        "#f59e0b",
        "rgba(245, 158, 11, 0.8)",
      ),
      buildBarSeries(
        "Hasta la Recogida Promedio (min)",
        waitTimes.map((item) => parseFloat(item.avg_pickup_minutes)),
        "#14b8a6",
        "rgba(20, 184, 166, 0.8)",
      ),
    ],
  };
}
