"use client";

import React from "react";
import { useQuery } from "@tanstack/react-query";
import Select from "react-select";
import api from "../../../../api/index";


interface Props {
  value?: { id: string; name: string } | null;
  onChange: (category: { id: string; name: string } | null) => void;
}

export default function CategorySelect({ value, onChange, className }: Props & { className?: string }) {


  const [search, setSearch] = React.useState("");
  const [selected, setSelected] = React.useState<{ value: string; label: string } | null>(
    value ? { value: value.id, label: value.name } : null
  );

  const handleChange = (category: { id: string; name: string } | null) => {
    setSelected(category ? { value: category.id, label: category.name, ...category } : null);
    onChange(category);
  }

  const { data = [], isLoading } = useQuery({
    queryKey: ["category-select", search],
    queryFn: async () =>
      api
        .get(`/admin/categories/select?search=${search}`)
        .then((res) =>  res.data).catch((error) => [console.log(error)]),
  });

  const options = data.map((cat: any) => ({
    value: cat?._id,
    label: cat?.name,
    ...cat
  }));



  interface Category {
    _id: string;
    name: string;
  }

  interface SelectOption {
    value: string;
    label: string;
  }

  interface SelectStyles {
    control: (base: any) => any;
  }

  const styles: SelectStyles = {
    control: (base) => ({
      ...base,
      borderRadius: 6,
      margin:0,
      borderColor: "#d1d5db",
      paddingLeft: 4,
      minHeight: "38px",
    }),
  };

  return (
    <>
    <Select<SelectOption>
      isClearable
      isSearchable
      isLoading={isLoading}
      options={options}
      value={selected}
      onInputChange={(val: string) => setSearch(val)}
      onChange={(option: SelectOption | null) =>
        handleChange(option ? { id: option.value, name: option.label, ...option } : null)
      }
      placeholder="Select Category..."
      className={`react-select-container ${className} min-w-[200px]`}
      classNamePrefix="react-select"
      styles={styles}
    />
    </>
  );
}
