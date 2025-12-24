import Papa from "papaparse";
import * as pdfjsLib from "pdfjs-dist/build/pdf";
import pdfjsWorker from "pdfjs-dist/build/pdf.worker.entry";
import mammoth from "mammoth";

pdfjsLib.GlobalWorkerOptions.workerSrc = pdfjsWorker;

export default function FileUploader({ onDataLoad }) {
  const readJSON = (file) => {
    const reader = new FileReader();
    reader.onload = () => {
      try { onDataLoad(JSON.parse(reader.result), file.name); } 
      catch { alert("Invalid JSON file"); }
    };
    reader.readAsText(file);
  };

  const readCSV = (file) => {
    Papa.parse(file, { header: true, complete: (res) => onDataLoad(res.data, file.name) });
  };

  const readDOC = async (file) => {
    const buffer = await file.arrayBuffer();
    const result = await mammoth.extractRawText({ arrayBuffer: buffer });
    console.log("DOC TEXT:", result.value);
    alert("Document read successfully (check console)");
    onDataLoad([], file.name); // DOC content not mapped to charts
  };

  const readPDF = async (file) => {
    const buffer = await file.arrayBuffer();
    const pdf = await pdfjsLib.getDocument({ data: buffer }).promise;

    let text = "";
    for (let i = 1; i <= pdf.numPages; i++) {
      const page = await pdf.getPage(i);
      const content = await page.getTextContent();
      content.items.forEach(item => (text += item.str + " "));
    }

    // Parse PDF text for chart data (format: YYYY-MM-DD sales revenue)
    const regex = /(\d{4}-\d{2}-\d{2})\s*,?\s*(\d+)\s*,?\s*(\d+)/g;
    const data = [];
    let match;
    while ((match = regex.exec(text)) !== null) {
      data.push({ date: match[1], sales: Number(match[2]), revenue: Number(match[3]) });
    }

    if (data.length === 0) alert("No chart data found in PDF (use YYYY-MM-DD sales revenue format)");
    else onDataLoad(data, file.name);
  };

  const handleFile = (e) => {
    const file = e.target.files[0];
    if (!file) return;
    const ext = file.name.split(".").pop().toLowerCase();

    if (ext === "json") readJSON(file);
    else if (ext === "csv") readCSV(file);
    else if (ext === "pdf") readPDF(file);
    else if (ext === "doc" || ext === "docx") readDOC(file);
    else alert("Unsupported file type");
  };

  return (
    <label className="upload-btn">
      Upload File
      <input type="file" accept=".json,.csv,.pdf,.doc,.docx" hidden onChange={handleFile} />
    </label>
  );
}
