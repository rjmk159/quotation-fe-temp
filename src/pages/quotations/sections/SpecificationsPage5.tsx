import DynamicTableManager from "../components/DynamicTableManager";
import QuotationPageDynamicTable from "./Page4_5_6/QuotationPageDynamicTable";


export const SpecificationsPage = () => {
  return (
    <>
      <QuotationPageDynamicTable
        pageNo={5}
        pageTitle="Technical Specifications"
        sampleTable={() => ({
          headers: ["Parameter", "Specification", "Value", "Unit", "Remarks"],
          rows: Array(5).fill(["", "", "", "", ""]),
        })}
      />
    </>
  );
};
