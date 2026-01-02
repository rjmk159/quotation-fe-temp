import html2canvas from "html2canvas";
import jsPDF from "jspdf";

export async function generatePDF() {
  const element = document.getElementById("pdf-screen");

  const canvas = await html2canvas(element, { scale: 2 });

  const imgData = canvas.toDataURL("image/png");
  const pdf = new jsPDF("p", "mm", "a4");

  const pdfWidth = pdf.internal.pageSize.getWidth();
  const pdfHeight = (canvas.height * pdfWidth) / canvas.width;

  pdf.addImage(imgData, "PNG", 0, 0, pdfWidth, pdfHeight);

  // Convert PDF to Blob (important for sharing)
  const pdfBlob = pdf.output("blob");
  

  return {
    pdf,
    pdfBlob,
  };
}
