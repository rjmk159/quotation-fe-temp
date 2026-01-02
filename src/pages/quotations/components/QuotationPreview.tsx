import { QuotationData } from "./QuotationForm";

import { useSelector } from "react-redux";

interface QuotationPreviewProps {
  currentPage: number;
}

export function QuotationPreview({ currentPage }: QuotationPreviewProps) {
  const renderPreviewPage = () => {
    switch (currentPage) {
      case 1:
        return <Page1Preview />;
      case 2:
        return <Page2Preview />;
      case 3:
        return <Page3Print />;
      case 4:
        return <PageExcelPreview page="4" />;
      case 5:
        return <PageExcelPreview page="5" />;
      case 6:
        return <PageExcelPreview page="6" />;
      case 7:
        return <Page7Print />;
      case 8:
        return <Page8Print />;  
      case 9:
        return <Page9Print />;
      default:
        return <Page1Preview />;
    }
  };

  return (
    <div
      className="w-full bg-white text-black"
      style={{ aspectRatio: "210/297" }}
    >
      {renderPreviewPage()}
    </div>
  );
}

export function Page1Preview() {
  const data = useSelector((state: any) => state.quotation);
  const master = data.master || {};
  const main = data.pages[1]["main"] || {};
  const items = data.pages[1]["items"] || [];

  return (
    <div className="text-sm leading-relaxed">
      {/* Header Info */}
      <div className="mb-4">
        <p>
          <strong>Date:</strong> {new Date(master.date).toDateString()}
        </p>
        <p>
          <strong>To:</strong>
        </p>
        <p>{master.clientName}</p>
        <p>{master.clientAddress}</p>
      </div>

      <p className="font-semibold mb-3">Subject: {master.subject}</p>

      {/* Descriptions */}
      <p className="whitespace-pre-line mb-4">{main?.description1}</p>

      <p className="whitespace-pre-line mb-6">{main?.description2}</p>

      {/* Pricing Table */}
      <table className="w-full border text-xs text-left border-collapse">
        <thead className="bg-gray-100">
          <tr>
            <th className="border p-2">Description</th>
            <th className="border p-2">Qty</th>
            <th className="border p-2">Rate</th>
            <th className="border p-2">Amount</th>
          </tr>
        </thead>
        <tbody>
          {items.map((it: any, i: number) => (
            <tr key={i}>
              <td className="border p-2 valign-middle">{it.description}</td>
              <td className="border p-2 valign-middle">
                {it.quantity} {it.unit}
              </td>
              <td className="border p-2 valign-middle">
                {it.unitRate.toFixed(2)}
              </td>
              <td className="border p-2 text-right">
                {(it.quantity * it.unitRate).toFixed(2)}
              </td>
            </tr>
          ))}
        </tbody>
      </table>

      {/* Totals */}
      <div className="mt-4 text-right">
        <p>Subtotal: Rs. {master.subtotal}</p>
        <p>
          IGST ({master.igstPercent}%): Rs. {master.igstAmount}
        </p>
        <p className="font-semibold">Total: Rs. {master.totalAmount}</p>
        <p className="text-xs">({master.totalAmountInWords})</p>
      </div>
    </div>
  );
}

type TermRow = {
  percent: number;
  label: string;
};

type WingRow = {
  srNo?: number;
  description?: string;
  area?: number;
};

export default function Page2Preview() {
  const page = useSelector((state: any) => state.quotation.pages[2]) || {};
  const master = useSelector((state: any) => state.quotation.master) || {};
  const terms = page?.terms || [];
  const wings = page?.wings || [];
  const totalAmount = master?.totalAmount || 0;

  const totalPercent = terms.reduce(
    (sum: number, t: TermRow) => sum + (t.percent || 0),
    0
  );

  const wingsSumTotal = wings.reduce(
    (sum: number, w: WingRow) => sum + (w.area || 0),
    0
  );

  return (
    <div className="text-sm leading-relaxed space-y-8">
      {/* ================= TABLE 2 ================= */}
      <section>
        <h3 className="font-semibold mb-2">Payment Terms</h3>

        <table className="w-full border text-xs text-left">
          <thead className="bg-neutral-100">
            <tr>
              <th className="border p-2 w-16">%</th>
              <th className="border p-2 w-32">Amount (₹)</th>
              <th className="border p-2">Description</th>
            </tr>
          </thead>
          <tbody>
            {terms.map((t: TermRow, i: number) => {
              const amount = (totalAmount * (t.percent || 0)) / 100;

              return (
                <tr key={i} className="text-left">
                  <td className="border p-2 text-center">{t.percent}%</td>
                  <td className="border p-2 text-right">
                    ₹ {amount.toFixed(2)}
                  </td>
                  <td className="border p-2">{t.label}</td>
                </tr>
              );
            })}

            {terms.length === 0 && (
              <tr>
                <td
                  colSpan={3}
                  className="border p-3 text-center text-muted-foreground"
                >
                  No payment terms defined.
                </td>
              </tr>
            )}
          </tbody>
        </table>

        <div className="mt-2 text-xs text-right">
          <strong>Total:</strong> {totalPercent}%
        </div>
      </section>

      {/* ================= TABLE 3 ================= */}
      {wings && (
        <section>
          <h3 className="font-semibold mb-2">Wings / Area</h3>
          {wings.length > 0 ? (
            <table className="w-full border text-xs text-left">
              <thead className="bg-neutral-100">
                <tr>
                  <th className="border p-2 w-16 text-center">Sr. No.</th>
                  <th className="border p-2">Description</th>
                  <th className="border p-2 w-32 text-right">Area</th>
                </tr>
              </thead>

              <tbody>
                {wings.map((w: WingRow, i: number) => (
                  <tr key={i}>
                    <td className="border p-2 text-center">
                      {w.srNo ?? i + 1}
                    </td>
                    <td className="border p-2">{w.description}</td>
                    <td className="border p-2 text-right">
                      {w.area?.toFixed(2)}
                    </td>
                  </tr>
                ))}
                <tr>
                  <td className="border p-2 font-medium" colSpan={2}>
                    Sum Total
                  </td>
                  <td className="border p-2 font-semibold text-right">
                    {wingsSumTotal ? wingsSumTotal.toFixed(2) : ""}
                  </td>
                </tr>
              </tbody>
            </table>
          ) : (
            <p className="text-xs italic text-gray-500">
              No wings/area data available.
            </p>
          )}
          <table className="w-full border text-xs mt-2">
            <tbody>
              {page.wingsApproximate && (
                <tr>
                  <td className="border p-2 font-medium">Approximate</td>
                  <td className="border p-2" colSpan={2}>
                    {page.wingsApproximate}
                  </td>
                </tr>
              )}

              {page.wingsNote && (
                <tr>
                  <td className="border p-2 font-medium">Note</td>
                  <td className="border p-2" colSpan={2}>
                    {page.wingsNote}
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </section>
      )}

      {/* ================= DESCRIPTION 3 ================= */}
      {page.description3 && (
        <section>
          <h3 className="font-semibold mb-2">Additional Notes</h3>
          <p className="whitespace-pre-line">{page.description3}</p>
        </section>
      )}
    </div>
  );
}

export const Page3Print = () => {
  const page = useSelector((state: any) => state.quotation.pages?.[3]) || {};
  const included = page?.includedAccessories || [];
  const excluded = page?.excludedAccessories || [];

  return (
    <div className="text-sm leading-relaxed space-y-10">
      {/* ================= INCLUDED ACCESSORIES ================= */}
      <section>
        <h3 className="font-semibold text-green-700 mb-3">
          Included Accessories
        </h3>

        <table className="w-full border text-xs">
          <thead className="bg-neutral-100">
            <tr>
              <th className="border p-2 w-16 text-center">Sr. No.</th>
              <th className="border p-2">Accessory</th>
              <th className="border p-2 w-32 text-center">Quantity</th>
            </tr>
          </thead>
          <tbody>
            {included.map((acc: any, i: number) => (
              <tr key={i}>
                <td className="border p-2 text-center">{i + 1}</td>
                <td className="border p-2">
                  {acc.item?.label || "—"}
                  {acc.item?.category && (
                    <span className="block text-[10px] text-muted-foreground">
                      Category: {acc.item.category}
                    </span>
                  )}
                </td>
                <td className="border p-2 text-center">
                  {acc.quantity || "—"}
                </td>
              </tr>
            ))}

            {included.length === 0 && (
              <tr>
                <td
                  colSpan={3}
                  className="border p-3 text-center text-muted-foreground"
                >
                  No included accessories specified.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </section>

      {/* ================= EXCLUDED ACCESSORIES ================= */}
      <section>
        <h3 className="font-semibold text-red-600 mb-3">
          Excluded Accessories
        </h3>

        <table className="w-full border text-xs">
          <thead className="bg-neutral-100">
            <tr>
              <th className="border p-2 w-16 text-center">Sr. No.</th>
              <th className="border p-2">Accessory</th>
              <th className="border p-2">Description</th>
            </tr>
          </thead>
          <tbody>
            {excluded.map((acc: any, i: number) => (
              <tr key={i}>
                <td className="border p-2 text-center">{i + 1}</td>
                <td className="border p-2">
                  {acc.item?.label || "—"}
                  {acc.item?.category && (
                    <span className="block text-[10px] text-muted-foreground">
                      Category: {acc.item.category}
                    </span>
                  )}
                </td>
                <td className="border p-2">{acc.description || "—"}</td>
              </tr>
            ))}

            {excluded.length === 0 && (
              <tr>
                <td
                  colSpan={3}
                  className="border p-3 text-center text-muted-foreground"
                >
                  No excluded accessories specified.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </section>
    </div>
  );
};

export const PageExcelPreview = ({ page }: { page: string }) => {
  const ROWS_PER_PAGE = 25;
  const data = useSelector((state: any) => state.quotation);

  const pageData = data.pages[page] || {};
  const section = pageData?.dynamicTableSection || {};
  const title = pageData?.title || "";
  const headers = pageData?.headers || [];
  const rows = pageData?.rows || [];

  if (!headers.length || !rows.length) {
    return (
      <div className="text-sm text-muted-foreground">No data available.</div>
    );
  }

  // Split rows into printable pages
  const pages: any[][] = [];
  for (let i = 0; i < rows.length; i += ROWS_PER_PAGE) {
    pages.push(rows.slice(i, i + ROWS_PER_PAGE));
  }

  return (
    <div className="space-y-8">
      {pages.map((pageRows, pageIndex) => (
        <div key={pageIndex} className="print-page space-y-4">
          {/* ================= HEADER ================= */}
          <div className="border-b pb-2">
            <h3 className="font-semibold text-sm uppercase">{title}</h3>
            {section.fileName && (
              <p className="text-xs text-muted-foreground">
                Source: {section.fileName}
              </p>
            )}
          </div>

          {/* ================= TABLE ================= */}
          <table className="w-full border-collapse text-xs">
            <thead>
              <tr>
                {headers.map((h: string, i: number) => (
                  <th
                    key={i}
                    className="border px-2 py-1 bg-gray-100 font-semibold text-left"
                  >
                    {h}
                  </th>
                ))}
              </tr>
            </thead>

            <tbody>
              {pageRows.map((row, rIndex) => (
                <tr key={rIndex}>
                  {row.map((cell: any, cIndex: number) => (
                    <td key={cIndex} className="border px-2 py-1 align-top">
                      {cell ?? ""}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>

          {/* ================= FOOTER ================= */}
          <div className="flex justify-between text-[10px] text-muted-foreground pt-2">
            <span>
              Rows {pageIndex * ROWS_PER_PAGE + 1}–
              {Math.min((pageIndex + 1) * ROWS_PER_PAGE, rows.length)} of{" "}
              {rows.length}
            </span>
            <span>
              Page {pageIndex + 1} of {pages.length}
            </span>
          </div>

          {/* Page break */}
          {pageIndex < pages.length - 1 && <div className="page-break" />}
        </div>
      ))}
    </div>
  );
};

export const Page7Print = () => {
  const page = useSelector((state: any) => state.quotation.pages?.[7]) || {};
  console.log("Rendering QuotationPreview for page:", page);
  const timeline = page?.timeline || {};
  const transport = page?.transport || [];
  const guarantee = page?.guarantee || [];
  const supervision = page?.supervision || [];
  const banks = page?.banks || [];
  console.log("Page 7 Data:", banks);
  return (
    <div className="text-sm leading-relaxed space-y-10">
      {/* ================= PROJECT TIMELINE ================= */}
      <section>
        <h3 className="font-semibold mb-3 uppercase">Project Timeline</h3>

        <table className="w-full border text-xs">
          <thead className="bg-neutral-100">
            <tr>
              <th className="border p-2 text-left">Milestone</th>
              <th className="border p-2 w-40 text-center">Duration</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td className="border p-2">Shell plan submission</td>
              <td className="border p-2 text-center">
                {timeline.shellPlanDays ?? 3} days
              </td>
            </tr>
            <tr>
              <td className="border p-2">
                Dispatch start after shell plan confirmation
              </td>
              <td className="border p-2 text-center">
                {timeline.dispatchStartDays ?? 20} days
              </td>
            </tr>
            <tr>
              <td className="border p-2">Order completion</td>
              <td className="border p-2 text-center">
                {timeline.orderCompletionDays ?? "[number]"} days
              </td>
            </tr>
          </tbody>
        </table>
      </section>

      {/* ================= TRANSPORT DETAILS ================= */}
      {transport.length > 0 && (
        <section>
          <h3 className="font-semibold mb-3 uppercase">Transport Details</h3>
          <ul className="list-disc pl-6 space-y-1">
            {transport.map((t: any, i: number) => (
              <li key={i}>{t.text}</li>
            ))}
          </ul>
        </section>
      )}

      {/* ================= GUARANTEE & WARRANTY ================= */}
      {guarantee.length > 0 && (
        <section>
          <h3 className="font-semibold mb-3 uppercase">Guarantee & Warranty</h3>
          <ul className="list-disc pl-6 space-y-1">
            {guarantee.map((g: any, i: number) => (
              <li key={i}>{g.text}</li>
            ))}
          </ul>
        </section>
      )}

      {/* ================= SITE SUPERVISION ================= */}
      {supervision.length > 0 && (
        <section>
          <h3 className="font-semibold mb-3 uppercase">Site Supervision</h3>
          <ul className="list-disc pl-6 space-y-1">
            {supervision.map((s: any, i: number) => (
              <li key={i}>{s.text}</li>
            ))}
          </ul>
        </section>
      )}

      {/* ================= BANK DETAILS ================= */}
      {banks.length > 0 && (
        <section>
          <h3 className="font-semibold mb-3 uppercase">Bank Details</h3>

          <table className="w-full border text-xs">
            <thead className="bg-neutral-100">
              <tr>
                <th className="border p-2 text-left">Bank</th>
                <th className="border p-2 text-left">Branch</th>
                <th className="border p-2 text-left">Account No.</th>
                <th className="border p-2 text-left">IFSC</th>
                <th className="border p-2 text-left">Account Holder</th>
              </tr>
            </thead>
            <tbody>
              {banks.map((b: any, i: number) => (
                <tr key={i}>
                  <td className="border p-2">{b.name}</td>
                  <td className="border p-2">{b.branch || "—"}</td>
                  <td className="border p-2">{b.accountNumber || "—"}</td>
                  <td className="border p-2">{b.ifsc || "—"}</td>
                  <td className="border p-2">{b.accountHolderName || "—"}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </section>
      )}
    </div>
  );
};

"use client";

import React from "react";

type ProjectImage =
  | {
      type: "file";
      preview?: string;
      caption: string;
    }
  | {
      type: "external";
      url: string;
      caption: string;
    };

export const Page8Print = () => {
  const page = useSelector((state: any) => state.quotation.pages?.[8]) || {};
  const images = page?.images || [];

  if (!images.length) {
    return (
      <div className="text-sm text-muted-foreground">
        No project images provided.
      </div>
    );
  }

  return (
    <div className="space-y-8 text-sm">
      {/* ================= HEADER ================= */}
      <div className="border-b pb-2">
        <h2 className="text-base font-semibold uppercase">
          Project Reference Images
        </h2>
      </div>

      {/* ================= IMAGE GRID ================= */}
      <div className="grid grid-cols-2 gap-6">
        {images.map((img: ProjectImage, index: number) => {
          const src =
            img.type === "file" ? img.preview : img.url;

          if (!src) return null;

          return (
            <div
              key={index}
              className="border rounded-md overflow-hidden break-inside-avoid"
            >
              {/* Image */}
              <div className="aspect-video bg-gray-100">
                <img
                  src={src}
                  alt={img.caption || `Project Image ${index + 1}`}
                  className="w-full h-full object-cover"
                />
              </div>

              {/* Caption only (NO URL SHOWN) */}
              {img.caption && (
                <div className="p-2">
                  <p className="text-xs font-medium">
                    {img.caption}
                  </p>
                </div>
              )}
            </div>
          );
        })}
      </div>

      {/* ================= PAGE BREAK ================= */}
      <div className="page-break" />
    </div>
  );
}


export const Page9Print = () => {
  const page = useSelector((state: any) => state.quotation.pages?.[8]) || {};
  const categories = page?.categories || [];
  console.log("Page 9 Categories:", categories);
  if (!categories.length) {
    return (
      <div className="text-sm text-muted-foreground">
        No predefined images available.
      </div>
    );
  }

  return (
    <div className="space-y-12 text-sm">
      {categories.map((cat: any, catIndex: number) => (
        <section key={cat.categoryId} className="space-y-6">
          {/* ================= CATEGORY HEADER ================= */}
          <h3 className="text-base font-semibold uppercase border-b pb-1">
            {cat.categoryName}
          </h3>

          {/* ================= IMAGE GRID ================= */}
          <div className="grid grid-cols-2 gap-6">
            {cat.images.map((img: any, imgIndex: number) => (
              <div
                key={`${cat.categoryId}-${imgIndex}`}
                className="border rounded-md overflow-hidden break-inside-avoid"
              >
                {/* Image */}
                <div className="aspect-video bg-gray-100">
                  <img
                    src={img.imageUrl}
                    alt={img.caption || `Image ${imgIndex + 1}`}
                    className="w-full h-full object-cover"
                  />
                </div>

                {/* Caption & Description */}
                <div className="p-3 space-y-1">
                  {img.caption && <p className="font-medium">{img.caption}</p>}
                  {img.description && (
                    <p className="text-xs text-muted-foreground">
                      {img.description}
                    </p>
                  )}
                </div>
              </div>
            ))}
          </div>

          {/* Page break between categories */}
          {catIndex < categories.length - 1 && <div className="page-break" />}
        </section>
      ))}
    </div>
  );
};
