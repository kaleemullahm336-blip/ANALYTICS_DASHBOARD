import { useState } from "react";
import dayjs from "dayjs";
import jsPDF from "jspdf";
import autoTable from "jspdf-autotable";

import { rawData } from "../data/data";
import KpiCard from "./KpiCard";
import Charts from "./Charts";
import FileUploader from "./FileUploader";

export default function Dashboard() {
  const [startDate, setStartDate] = useState("2025-12-01");
  const [endDate, setEndDate] = useState("2025-12-31");
  const [chartData, setChartData] = useState(rawData);
  const [uploadedFile, setUploadedFile] = useState(null);

  const filteredData = chartData.filter(item =>
    dayjs(item.date).isAfter(dayjs(startDate).subtract(1, "day")) &&
    dayjs(item.date).isBefore(dayjs(endDate).add(1, "day"))
  );

  const totalSales = filteredData.reduce((sum, item) => sum + Number(item.sales || 0), 0);
  const totalRevenue = filteredData.reduce((sum, item) => sum + Number(item.revenue || 0), 0);

  const exportPDF = () => {
    const doc = new jsPDF();
    doc.setFontSize(18);
    doc.text("Analytics Report", 14, 20);
    doc.setFontSize(12);
    doc.text(`From: ${startDate}`, 14, 30);
    doc.text(`To: ${endDate}`, 14, 38);
    doc.text(`Total Sales: ${totalSales}`, 14, 50);
    doc.text(`Total Revenue: $${totalRevenue}`, 14, 58);

    const tableData = filteredData.map(item => [item.date, item.sales, item.revenue]);
    autoTable(doc, { startY: 70, head: [["Date", "Sales", "Revenue"]], body: tableData, theme: "grid" });
    doc.save("analytics-report.pdf");
  };

  const handleFileLoad = (data, fileName) => {
    setChartData(data);
    setUploadedFile(fileName);
  };

  return (
    <div className="dashboard">
      <h2>Business Performance</h2>

      {/* Filters + Export + Upload */}
      <div className="filters">
        <div className="date-filters">
          <label>
            Start Date
            <input type="date" value={startDate} onChange={e => setStartDate(e.target.value)} />
          </label>
          <label>
            End Date
            <input type="date" value={endDate} onChange={e => setEndDate(e.target.value)} />
          </label>
        </div>

        <button onClick={exportPDF} className="action-btn">Export PDF</button>
        <FileUploader onDataLoad={(data, fileName) => handleFileLoad(data, fileName)} className="action-btn" />

        {uploadedFile && <span className="file-name">Uploaded: {uploadedFile}</span>}
      </div>

      {/* KPI Cards */}
      <div className="kpi-row">
        <KpiCard title="Total Sales" value={totalSales} />
        <KpiCard title="Total Revenue" value={`$${totalRevenue}`} />
      </div>

      {/* Charts */}
      <Charts data={filteredData} />
    </div>
  );
}
