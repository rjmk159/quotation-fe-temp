import DynamicTableManager from "../components/DynamicTableManager";
import QuotationPageDynamicTable from "./Page4_5_6/QuotationPageDynamicTable";

export default function TechnicalAnnexurePage() {
  return (
    <QuotationPageDynamicTable
      pageNo={4}
      pageTitle="Technical Annexure"
      sampleTable={() => ({
        headers: ["Parameter", "Specification", "Value", "Unit", "Remarks"],
        rows: Array(5).fill(["", "", "", "", ""]),
      })}
    />
  );
}
