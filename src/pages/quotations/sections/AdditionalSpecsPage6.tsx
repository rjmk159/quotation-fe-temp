import {
  Card,
  CardContent,

} from "../../../components/ui/card";
import { Settings } from "lucide-react";

import QuotationPageDynamicTable from "./Page4_5_6/QuotationPageDynamicTable";


export function AdditionalSpecsPage() {
  return (
    <div className="space-y-6">
      <QuotationPageDynamicTable
        pageNo={6}
        pageTitle="Additional Technical Specifications"
        sampleTable={() => ({
          headers: ["Parameter", "Specification", "Value", "Unit", "Remarks"],
          rows: Array(5).fill(["", "", "", "", ""]),
        })}
      />

      {/* Specification Categories */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Card className="bg-blue-50 border-blue-200">
          <CardContent className="p-4">
            <h3 className="font-semibold text-blue-800 mb-2">
              Welding Standards
            </h3>
            <p className="text-sm text-blue-600">
              Specify welding types, strength requirements, and quality
              standards for different panel types.
            </p>
          </CardContent>
        </Card>

        <Card className="bg-green-50 border-green-200">
          <CardContent className="p-4">
            <h3 className="font-semibold text-green-800 mb-2">
              Tolerance Parameters
            </h3>
            <p className="text-sm text-green-600">
              Define dimensional tolerances, weight specifications, and accuracy
              requirements.
            </p>
          </CardContent>
        </Card>

        <Card className="bg-orange-50 border-orange-200">
          <CardContent className="p-4">
            <h3 className="font-semibold text-orange-800 mb-2">
              Component Quantities
            </h3>
            <p className="text-sm text-orange-600">
              Specify quantities for props, brackets, and other accessories with
              usage notes.
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Help Text */}
      <Card className="bg-muted/30">
        <CardContent className="p-4">
          <div className="flex items-start gap-3">
            <Settings className="h-5 w-5 mt-0.5 text-primary" />
            <div className="text-sm">
              <p className="font-medium mb-1">
                Extended Specification Guidelines
              </p>
              <ul className="list-disc list-inside space-y-1 text-muted-foreground">
                <li>
                  Continue numbering from Page 5 specifications (typically
                  starting from item 24+)
                </li>
                <li>
                  Focus on advanced technical parameters and construction
                  methodologies
                </li>
                <li>
                  Include percentage tolerances, weight specifications, and
                  quantity ratios
                </li>
                <li>
                  Add detailed remarks about performance benefits and usage
                  limitations
                </li>
              </ul>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
