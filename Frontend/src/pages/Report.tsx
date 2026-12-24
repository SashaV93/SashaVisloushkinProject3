import { BarElement, CategoryScale, Chart, LinearScale, Tooltip } from "chart.js";
import { useEffect, useState } from "react";
import { Bar } from "react-chartjs-2";
import { api, getErrorMessage } from "../api";
import type { ReportRow } from "../types";

Chart.register(BarElement, CategoryScale, LinearScale, Tooltip);

export default function Report() {
    const [rows, setRows] = useState<ReportRow[] | null>(null);
    const [error, setError] = useState("");

    useEffect(() => {
        api.getReport().then(setRows, err => setError(getErrorMessage(err)));
    }, []);

    async function downloadCsv() {
        try {
            const url = URL.createObjectURL(await api.getReportCsv());
            const link = document.createElement("a");
            link.href = url;
            link.download = "Vacation Likes.csv";
            link.click();
            URL.revokeObjectURL(url);
        }
        catch (err) {
            setError(getErrorMessage(err));
        }
    }

    return (
        <>
            <div className="title-row">
                <h1 className="page-title">Vacations report</h1>
                <button className="button primary" onClick={downloadCsv}>Download CSV</button>
            </div>
            {error && <p className="error" role="alert">{error}</p>}
            {!rows && !error && <p className="status">Loading…</p>}
            {rows && (
                <div className="chart">
                    <div style={{ minWidth: rows.length * 48 }}>
                        <Bar
                            aria-label="Number of likes for each vacation"
                            data={{
                                labels: rows.map(row => row.destination),
                                datasets: [{
                                    label: "Likes",
                                    data: rows.map(row => row.likes),
                                    backgroundColor: "#1b7f95",
                                    borderRadius: 4,
                                    maxBarThickness: 48
                                }]
                            }}
                            options={{
                                maintainAspectRatio: false,
                                scales: {
                                    x: { title: { display: true, text: "Destination" }, grid: { display: false }, ticks: { autoSkip: false } },
                                    y: { title: { display: true, text: "Likes" }, beginAtZero: true, ticks: { precision: 0 } }
                                }
                            }}
                        />
                    </div>
                </div>
            )}
        </>
    );
}
