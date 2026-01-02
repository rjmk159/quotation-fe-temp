import { useState } from "react";

import { Download, Share, Eye } from "lucide-react";
import { PageNavigation } from "./PageNavigation";
import { QuotationPreview } from "./QuotationPreview";
import { useToast } from "../../../hooks/use-toast";
import { Button } from "../../../components/ui/button";
import { UserProfileMenu } from "../../../components/ui/UserProfileMenu";
import { Card, CardContent } from "../../../components/ui/card";

import {
  Drawer,
  DrawerTrigger,
  DrawerContent,
  DrawerClose,
} from "../../../components/ui/drawer";

import logo from "../../../assets/logo.svg";
import QuotationPage1General from "../sections/Page1General";
import { ClientDetailsPage } from "../sections/ClientDetailsPage";
import { AccessoriesPage } from "../sections/AccessoriesPage3";
import TechnicalAnnexurePage from "../sections/TechnicalAnnexurePage4";
import { SpecificationsPage } from "../sections/SpecificationsPage5";
import { AdditionalSpecsPage } from "../sections/AdditionalSpecsPage6";
import { ProjectImagesPage } from "../sections/ProjectImagesPage8";
import QuotationPage2PaymentTerms from "../sections/Page2PaymentTerms";
import { useLocation, useParams } from "wouter";
import TimeLimesDetailed from "../sections/TimeLimesDetailed7";
import CategoryImagesForm from "../sections/CategoryImagesForm9";
import Page10CustomImages from "../sections/Page10CustomImages";
import { generatePDF } from "../../../utils/pdfGenerator";
import html2canvas from "html2canvas";
import jsPDF from "jspdf";
import CompanySelect from "../../dashboard/companies/components/CompanySelect";
import LetterHead from "../../../utils/LetterHead";
import { generateMultiPagePDF } from "../../../utils/generateMultiPagePDF";
import { useAuth } from "../../../components/auth/AuthContext";
import axios from "axios";
import api from "../../../api/index";

export interface QuotationData {
  // Page 1 - Client Details
  date: string;
  clientName: string;
  clientEmail: string;
  clientAddress: string;
  subject: string;
  projectName: string;
  description: string;
  unit: string;
  quantity: number;
  unitRate: number;
  igstPercent: number;

  // Page 2 - Terms & Timeline
  designDays: number;
  productionDays: number;
  transport: string;
  igstNote: string;
  supervisionNote: string;
  paymentTerms: string[];
  groovesNote: string;
  inspectionNote: string;
  bankDetails: {
    name: string;
    branch: string;
    accountNo: string;
    ifscCode: string;
  };
  gstin: string;
  website: string;
  instagram: string;
  contactPerson: string;
  phone: string;
  email: string;

  // Page 3 - Accessories
  includedAccessories: Array<{
    item: any;
    quantity: string;
  }>;
  excludedAccessories: Array<{
    item: any;
    description: string;
  }>;

  // Page 4 - Technical Annexure
  annexureDate: string;
  clientInfo: string;
  projectInfo: string;
  floorHeight: number;
  assumedData: {
    shearWallHeight: number;
    beamHeight: number;
    slabHeight: number;
  };
  salesAreaCalculations: Array<{
    srNo: number;
    componentName: string;
    length: number;
    height: number;
    area: number;
    quantity: number;
    total: number;
  }>;

  // Page 5 - Technical Specifications
  specifications: Array<{
    sno: number;
    itemDescription: string;
    specifications: string;
    remarks: string;
  }>;

  // Page 6 - Additional Specifications
  additionalSpecs: Array<{
    sno: number;
    itemDescription: string;
    specifications: string;
    remarks: string;
  }>;

  // Page 7 - Project Images
  projectImages: Array<{
    url: string;
    caption: string;
  }>;
}

const initialData: QuotationData = {
  date: new Date().toLocaleDateString("en-GB"),
  clientName: "",
  clientEmail: "",
  clientAddress: "",
  subject: "",
  projectName: "",
  description: "",
  unit: "sqmtr",
  quantity: 0,
  unitRate: 0,
  igstPercent: 18,
  designDays: 30,
  productionDays: 45,
  transport: "",
  igstNote: "",
  supervisionNote: "",
  paymentTerms: [],
  groovesNote: "",
  inspectionNote: "",
  bankDetails: {
    name: "",
    branch: "",
    accountNo: "",
    ifscCode: "",
  },
  gstin: "",
  website: "",
  instagram: "",
  contactPerson: "",
  phone: "",
  email: "",
  includedAccessories: [],
  excludedAccessories: [],
  annexureDate: new Date().toLocaleDateString("en-US"),
  clientInfo: "",
  projectInfo: "",
  floorHeight: 3400,
  assumedData: {
    shearWallHeight: 3400,
    beamHeight: 8500,
    slabHeight: 150,
  },
  salesAreaCalculations: [],
  specifications: [],
  additionalSpecs: [],
  projectImages: [],
};

export function QuotationForm() {
  const params = useParams<{ id: string; page: string }>();
  const page = params?.page ? parseInt(params.page, 10) : 1;
  const [selectedCompany, setSelectedCompany] = useState<{} | null>(null);
  const [zoom, setZoom] = useState(1); // 1 = 100%

  const [, navigate] = useLocation();
  if (page < 1 || page > 10) {
    navigate("/not-found");
  }
  const [currentPage, setCurrentPage] = useState(page || 1);
  const [showPreview, setShowPreview] = useState(false);
  const [pdfUrl, setPdfUrl] = useState<string | null>(null);
  const { token } = useAuth();

  const [quotationData, setQuotationData] =
    useState<QuotationData>(initialData);
  const { toast } = useToast();

  const updateData = (updates: Partial<QuotationData>) => {
    setQuotationData((prev) => ({ ...prev, ...updates }));
  };

  const handlePageChange = (pageId: number) => {
    setCurrentPage(pageId);
    navigate(`/quotations/${params.id}/page/${pageId}`);
  };

  const handleGeneratePDF = async () => {
    const element = document.getElementById("pdf-screen");
    if (!element) {
      return;
    }

    const canvas = await html2canvas(element, {
      scale: 1, // sharper
    });

    const imgData = canvas.toDataURL("image/png");
    const pdf = new jsPDF("p", "mm", "a4");

    const pdfWidth = pdf.internal.pageSize.getWidth();
    const pdfHeight = (canvas.height * pdfWidth) / canvas.width;

    pdf.addImage(imgData, "PNG", 0, 0, pdfWidth, pdfHeight);
    pdf.save("document.pdf");
    toast({
      title: "PDF Generated",
      description: "Your quotation PDF has been generated successfully.",
    });
  };

  // const handleGeneratePDF = async () => {
  //   await generateMultiPagePDF({
  //     headerId: "pdf-company-header",
  //     contentId: "pdf-content",
  //     filename: "Quotation.pdf",
  //   });

  //   toast({
  //     title: "PDF Generated",
  //     description: "Your quotation PDF has been generated successfully.",
  //   });
  // };
  const handleWhatsAppShare = () => {
    const message = `Professional Quotation for ${
      quotationData.projectName
    }\nClient: ${quotationData.clientName}\nTotal: ${(
      quotationData.quantity *
      quotationData.unitRate *
      (1 + quotationData.igstPercent / 100)
    ).toFixed(2)}`;
    const whatsappUrl = `https://wa.me/?text=${encodeURIComponent(message)}`;
    window.open(whatsappUrl, "_blank");
  };

  const renderCurrentPage = () => {
    const pageProps = { data: quotationData, updateData };

    switch (currentPage) {
      case 1:
        return <QuotationPage1General />;
      case 2:
        return <QuotationPage2PaymentTerms />;
      case 3:
        return <AccessoriesPage />;
      case 4:
        return <TechnicalAnnexurePage />;
      case 5:
        return <SpecificationsPage />;
      case 6:
        return <AdditionalSpecsPage />;
      case 7:
        return <TimeLimesDetailed />;
      case 8:
        return <ProjectImagesPage />;
      case 9:
        return <CategoryImagesForm {...pageProps} />;
      case 10:
        return <Page10CustomImages {...pageProps} />;
      default:
        return <ClientDetailsPage {...pageProps} />;
    }
  };

  return (
    <div className="h-screen flex bg-background">
      {/* Left Sidebar - Navigation */}
      <div className="w-64 border-r border-border bg-card">
        <div className="p-4 border-b border-border">
          <div className="flex items-center gap-2 mb-2">
            <img
              src={logo}
              alt="Logo"
              className="h-8 w-8 p-1 rounded-full border border-border"
            />
            <h1 className="text-lg font-semibold">Quotation Generator</h1>
          </div>
          <p className="text-sm text-muted-foreground">
            Professional A4 Quotations
          </p>
        </div>
        <PageNavigation
          currentPage={currentPage}
          onPageChange={handlePageChange}
        />
      </div>

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col">
        {/* Top Action Bar */}
        <div className="flex items-center justify-between p-4 border-b border-border bg-card">
          <div className="flex items-center gap-4">
            <h2 className="text-xl font-semibold">Page {currentPage} of 9</h2>
          </div>
          <div className="flex items-center gap-2 w-[50%] justify-end">
            <Drawer
              open={showPreview}
              onOpenChange={setShowPreview}
              direction="left"
            >
              <DrawerTrigger asChild>
                {/* <Button>Open Drawer</Button> */}
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => setShowPreview(!showPreview)}
                  data-testid="button-toggle-preview"
                >
                  <Eye className="h-4 w-4 mr-2" />
                  {showPreview ? "Hide Preview" : "Show Preview"}
                </Button>
              </DrawerTrigger>

              <DrawerContent className="w-[60%] h-full">
                <div className="flex items-center gap-2 p-2 pb-4 border-b mb-4">
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() => setZoom((z) => Math.min(z + 0.1, 2))}
                  >
                    +
                  </Button>

                  <span className="text-sm w-12 text-center">
                    {(zoom * 100).toFixed(0)}%
                  </span>

                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() => setZoom((z) => Math.max(z - 0.1, 0.5))}
                  >
                    –
                  </Button>

                  <Button size="sm" variant="ghost" onClick={() => setZoom(1)}>
                    Reset
                  </Button>
                  <Button
                    // variant="outline"
                    size="sm"
                    onClick={handleGeneratePDF}
                    data-testid="button-generate-pdf"
                  >
                    <Download className="h-4 w-4 mr-2" />
                    Generate PDF
                  </Button>
                  <DrawerClose asChild>
                    <Button variant="outline" size="sm">
                      Cancel
                    </Button>
                  </DrawerClose>
                </div>
                <div className="overflow-auto h-full p-4 bg-gray-100">
                  <div
                    id="pdf-screen"
                    style={{
                      transform: `scale(${zoom})`,
                      transformOrigin: "top center",
                      transition: "transform 0.2s ease",
                      width: "210mm",
                      margin: "0 auto",
                      minHeight: "297mm",
                    }}
                    className="shadow-lg bg-white mx-auto"
                  >
                    {selectedCompany && (
                      <LetterHead
                        name={(selectedCompany as any)?.name || "Company Name"}
                        {...selectedCompany}
                      >
                        <div
                          id="pdf-content"
                          style={{
                            padding: "15mm",
                            fontSize: "0.9rem",
                            lineHeight: "1.5rem",
                            backgroundColor: "white",
                          }}
                        >
                          <QuotationPreview currentPage={currentPage} />
                        </div>
                      </LetterHead>
                    )}
                  </div>
                </div>
              </DrawerContent>
            </Drawer>

            {/* <Button
              size="sm"
              onClick={handleWhatsAppShare}
              data-testid="button-whatsapp-share"
            >
              <Share className="h-4 w-4 mr-2" />
              Share on WhatsApp
            </Button> */}
            <CompanySelect
              defaultFirstOptions
              onChange={(company) => {
                setSelectedCompany(company);
              }}
            />
            <UserProfileMenu />
          </div>
        </div>

        {/* Content Area */}
        <div className="flex-1 flex overflow-hidden">
          {/* Form Editor */}
          <div className={"w-full"}>
            <div className="p-6 overflow-y-auto h-full">
              <Card>
                <CardContent className="p-6">{renderCurrentPage()}</CardContent>
              </Card>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
