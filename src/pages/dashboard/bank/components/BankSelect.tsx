"use client";

import React, { useEffect, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import Select, { MultiValue } from "react-select";
import api from "../../../../api/index";

/* ------------------------------------------------------------------ */
/* TYPES */
/* ------------------------------------------------------------------ */

export interface BankOption {
  id: string;
  name: string;
}

interface SelectOption {
  value: string;
  label: string;
  [key: string]: any;
}

interface Props {
  value?: BankOption[] | null;
  onChange: (banks: BankOption[]) => void;
  defaultFirstOptions?: boolean;
  className?: string;
}

/* ------------------------------------------------------------------ */
/* COMPONENT */
/* ------------------------------------------------------------------ */

export default function BankSelect({
  value = [],
  onChange,
  defaultFirstOptions,
  className,
}: Props) {
  const [search, setSearch] = useState("");

  const [selected, setSelected] = useState<SelectOption[]>(
    value?.map((b) => ({
      value: b.id,
      label: b.name,
      ...b
    })) ?? []
  );

  /* ---------------- FETCH OPTIONS ---------------- */

  const { data = [], isLoading } = useQuery({
    queryKey: ["bank-select", search],
    queryFn: async () => {
      const res = await api.get(`/admin/bank-details/select/all?search=${search}`);
      return res.data;
    },
  });
  const options: SelectOption[] = data.map((bank: any) => ({
    value: bank._id,
    label: bank.bankName + " - " + bank.branch,
    ...bank,
  }));

  /* ---------------- HANDLE CHANGE ---------------- */

  const handleChange = (items: MultiValue<SelectOption>) => {
    const newSelected = items as SelectOption[];
    setSelected(newSelected);

    onChange(
      newSelected.map((opt) => ({
        id: opt.value,
        name: opt.label,
        ...opt
      }))
    );
  };

  /* ---------------- DEFAULT FIRST OPTION ---------------- */

  useEffect(() => {
    if (
      defaultFirstOptions &&
      options.length > 0 &&
      selected.length === 0
    ) {
      const first = options[0];
      setSelected([first]);
      onChange([{ id: first.value, name: first.label }]);
    }
  }, [defaultFirstOptions, options]);

  /* ---------------- STYLES ---------------- */

  const styles = {
    control: (base: any) => ({
      ...base,
      borderRadius: 6,
      borderColor: "#d1d5db",
      paddingLeft: 4,
      minHeight: "38px",
    }),
  };
  /* ---------------- RENDER ---------------- */

  return (
    <Select<SelectOption, true>
      isMulti
      isClearable
      isSearchable
      isLoading={isLoading}
      options={options}
      value={selected}
      onInputChange={(val) => setSearch(val)}
      onChange={handleChange}
      placeholder="Select Bank(s)..."
      className={`react-select-container ${className ?? ""} min-w-[200px]`}
      classNamePrefix="react-select"
      styles={styles}
    />
  );
}
