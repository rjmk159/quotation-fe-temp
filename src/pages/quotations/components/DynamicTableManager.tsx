"use client";

import React, { useEffect, useState } from "react";
import * as XLSX from "xlsx";
import {
  UploadCloud,
  FileSpreadsheet,
  Plus,
  Minus,
  RotateCw,
  Settings,
} from "lucide-react";

import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "../../../components/ui/card";
import { Input } from "../../../components/ui/input";
import { Button } from "../../../components/ui/button";
import { useDispatch } from "react-redux";
import { set } from "date-fns";
import { setQuotationPage } from "../store/quotationSlice";

interface TableSection {
  title: string;
  headers: string[];
  rows: any[][];
  fileName: string;
}

interface DynamicTableManagerProps {
  title: string;
  sectionKey: string;
  data: any;
  updateData: (updates: any) => void;
  sampleTable?: () => { headers: string[]; rows: any[][] };
}

const MAX_ROWS = 100;
const MAX_COLS = 8;

export default function DynamicTableManager({
  title,
  sectionKey,
  data,
  updateData,
  sampleTable,
}: DynamicTableManagerProps) {
  const section: TableSection = data[sectionKey] || {
    title: "",
    headers: [],
    rows: [],
    fileName: "",
  };

  const [sheetTitle, setSheetTitle] = useState(section.title);
  const [headers, setHeaders] = useState<string[]>(section.headers);
  const [rows, setRows] = useState<any[][]>(section.rows);
  const [fileName, setFileName] = useState(section.fileName);
  const [dragActive, setDragActive] = useState(false);
  const dispatch = useDispatch();

  useEffect(() => {
    setSheetTitle(section.title);
    setHeaders(section.headers);
    setRows(section.rows);
    setFileName(section.fileName);
    dispatch(setQuotationPage({ page: "4", data: section }));
  }, [section]);

  // ---------------------------
  // Helpers
  // ---------------------------
  const updateSection = (
    newTitle: string,
    newHeaders: string[],
    newRows: any[][],
    newFileName: string
  ) => {
    updateData({
      [sectionKey]: {
        title: newTitle,
        headers: newHeaders,
        rows: newRows,
        fileName: newFileName,
      },
    });
  };

  // ---------------------------
  // Upload XLS / CSV
  // ---------------------------
  const handleFileUpload = (file?: File) => {
    if (!file) return;

    setFileName(file.name);

    const reader = new FileReader();
    reader.onload = (evt) => {
      const workbook = XLSX.read(evt.target?.result, {
        type: "binary",
      });

      const sheetName = workbook.SheetNames[0];
      const worksheet = workbook.Sheets[sheetName];

      const allRows: any[][] = XLSX.utils.sheet_to_json(worksheet, {
        header: 1,
        raw: false,
        defval: "",
      });

      const limited = allRows
        .slice(0, MAX_ROWS + 1)
        .map((r) => r.slice(0, MAX_COLS));

      const extractedHeaders = limited[0] || [];
      const bodyRows = limited.slice(1);

      setSheetTitle(sheetName);
      setHeaders(extractedHeaders);
      setRows(bodyRows);

      updateSection(sheetName, extractedHeaders, bodyRows, file.name);
    };

    reader.readAsBinaryString(file);
  };

  const onDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setDragActive(false);
    const file = e.dataTransfer.files?.[0];
    handleFileUpload(file);
  };

  // ---------------------------
  // Editing
  // ---------------------------
  const updateHeader = (index: number, value: string) => {
    const updated = [...headers];
    updated[index] = value;
    setHeaders(updated);
    updateSection(sheetTitle, updated, rows, fileName);
  };

  const updateCell = (r: number, c: number, value: string) => {
    const updated = [...rows];
    updated[r][c] = value;
    setRows(updated);
    updateSection(sheetTitle, headers, updated, fileName);
  };

  const addRow = () => {
    if (rows.length >= MAX_ROWS) return;
    const empty = Array(headers.length).fill("");
    const updated = [...rows, empty];
    setRows(updated);
    updateSection(sheetTitle, headers, updated, fileName);
  };

  const addColumn = () => {
    if (headers.length >= MAX_COLS) return;
    const newHeaders = [...headers, `Column ${headers.length + 1}`];
    const updatedRows = rows.map((r) => [...r, ""]);
    setHeaders(newHeaders);
    setRows(updatedRows);
    updateSection(sheetTitle, newHeaders, updatedRows, fileName);
  };

  const removeRow = (i: number) => {
    const updated = rows.filter((_, idx) => idx !== i);
    setRows(updated);
    updateSection(sheetTitle, headers, updated, fileName);
  };

  const removeColumn = (colIndex: number) => {
    const newHeaders = headers.filter((_, i) => i !== colIndex);
    const updatedRows = rows.map((r) => r.filter((_, i) => i !== colIndex));
    setHeaders(newHeaders);
    setRows(updatedRows);
    updateSection(sheetTitle, newHeaders, updatedRows, fileName);
  };

  const resetAll = () => {
    setHeaders([]);
    setRows([]);
    setSheetTitle("");
    setFileName("");
    updateSection("", [], [], "");
  };

  const createSample = () => {
    if (!sampleTable) return;
    const sample = sampleTable();
    setHeaders(sample.headers);
    setRows(sample.rows);
    setSheetTitle(`${title} (Manual)`);
    setFileName("");
    updateSection(`${title} (Manual)`, sample.headers, sample.rows, "");
  };

  return (
    <div className="space-y-8">
      <h2 className="text-2xl font-semibold">{title}</h2>

      {/* Upload Section */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <UploadCloud className="h-5 w-5" />
            Upload XLS / CSV
          </CardTitle>
        </CardHeader>

        <CardContent className="space-y-4">
          <div
            onDragOver={(e) => {
              e.preventDefault();
              setDragActive(true);
            }}
            onDragLeave={() => setDragActive(false)}
            onDrop={onDrop}
            onClick={() => document.getElementById("table-upload")?.click()}
            className={`border-2 border-dashed rounded-lg p-6 text-center cursor-pointer transition
              ${
                dragActive
                  ? "border-yellow-500 bg-yellow-50"
                  : "border-gray-300"
              }`}
          >
            <input
              id="table-upload"
              type="file"
              accept=".xls,.xlsx,.csv"
              hidden
              onChange={(e) => handleFileUpload(e.target.files?.[0])}
            />
            <UploadCloud className="mx-auto h-8 w-8 text-gray-400 mb-2" />
            <p className="text-sm font-medium">
              Drag & drop spreadsheet or click to upload
            </p>
            <p className="text-xs text-gray-500 mt-1">
              Max {MAX_ROWS} rows × {MAX_COLS} columns
            </p>
          </div>

          {fileName && (
            <div className="flex items-center justify-between border rounded-lg p-3 bg-gray-50">
              <div className="flex items-center gap-2 text-green-600 text-sm">
                <FileSpreadsheet size={16} />
                {fileName}
              </div>
              <Button size="sm" variant="ghost" onClick={resetAll}>
                <RotateCw size={14} className="mr-1" />
                Reset
              </Button>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Table */}
      {headers.length > 0 ? (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center justify-between">
              <div>
                <p className="text-xs text-muted-foreground">Sheet</p>
                <p className="font-semibold">{sheetTitle}</p>
              </div>

              <div className="flex gap-2">
                <Button size="sm" variant="outline" onClick={addColumn}>
                  <Plus size={14} className="mr-1" />
                  Column
                </Button>
                <Button size="sm" onClick={addRow}>
                  <Plus size={14} className="mr-1" />
                  Row
                </Button>
              </div>
            </CardTitle>
          </CardHeader>

          <CardContent className="overflow-x-auto p-0">
            <table className="w-full border-collapse">
              <thead className="bg-yellow-100">
                <tr>
                  {headers.map((h, i) => (
                    <th key={i} className="border p-2">
                      <Input
                        value={h}
                        onChange={(e) => updateHeader(i, e.target.value)}
                      />
                      <Button
                        size="sm"
                        variant="ghost"
                        className="mt-1 h-6 w-6"
                        onClick={() => removeColumn(i)}
                      >
                        <Minus size={12} />
                      </Button>
                    </th>
                  ))}
                  <th className="border p-2 text-xs">Remove</th>
                </tr>
              </thead>

              <tbody>
                {rows.map((row, rIndex) => (
                  <tr
                    key={rIndex}
                    className="border-b hover:bg-gray-50 transition"
                  >
                    {row.map((cell, cIndex) => (
                      <td key={cIndex} className="border p-1">
                        <Input
                          value={cell}
                          onChange={(e) =>
                            updateCell(rIndex, cIndex, e.target.value)
                          }
                        />
                      </td>
                    ))}
                    <td className="p-2 text-center">
                      <Button
                        size="sm"
                        variant="ghost"
                        onClick={() => removeRow(rIndex)}
                      >
                        <Minus size={14} />
                      </Button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </CardContent>
        </Card>
      ) : (
        <div className="text-center py-20 border rounded-lg bg-gray-50">
          <Settings className="h-16 w-16 mx-auto mb-4 opacity-40" />
          <p className="text-xl font-semibold mb-2">No {title} added yet</p>
          <p className="text-sm text-muted-foreground mb-6 max-w-md mx-auto">
            Upload a spreadsheet or manually create a table to define structured
            specifications and parameters.
          </p>
          <Button onClick={createSample}>
            <Plus className="h-4 w-4 mr-2" />
            Add First {title}
          </Button>
        </div>
      )}
    </div>
  );
}
