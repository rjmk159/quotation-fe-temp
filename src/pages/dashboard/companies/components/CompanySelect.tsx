"use client";

import React, { useEffect } from "react";
import { useQuery } from "@tanstack/react-query";
import Select from "react-select";
import api from "../../../../api/index";

interface Props {
  value?: { id: string; name: string } | null;
  onChange: (category: { id: string; name: string } | null) => void;
  defaultFirstOptions?: boolean;
}

export default function CompanySelect({
  value,
  onChange,
  defaultFirstOptions,
  className,
}: Props & { className?: string }) {
  const [search, setSearch] = React.useState("");
  const [selected, setSelected] = React.useState<{
    value: string;
    label: string;
  } | null>(value ? { value: value.id, label: value.name } : null);

  const handleChange = (company: { id: string; name: string } | null) => {
    setSelected(
      company ? { value: company.id, label: company.name, ...company } : null
    );
    onChange(company);
  };

  const { data = [], isLoading } = useQuery({
    queryKey: ["company-select", search],
    queryFn: async () =>
      api
        .get(`/admin/companies/select?search=${search}`)
        .then((res) => res.data)
        .catch((error) => [console.log(error)]),
  });

  const options = data.map((company: any) => ({
    value: company?._id,
    label: company?.name,
    ...company,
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
      borderColor: "#d1d5db",
      paddingLeft: 4,
      minHeight: "38px",
    }),
  };

  useEffect(() => { 

    if(defaultFirstOptions && options.length > 0 && !selected){
      handleChange({ id: options[0].value, name: options[0].label });
    }
  }, [selected, options, defaultFirstOptions]);

  return (
    <Select<SelectOption>
      isClearable
      isSearchable
      isLoading={isLoading}
      options={options}
      value={selected}
      onInputChange={(val: string) => setSearch(val)}
      onChange={(option: SelectOption | null) => {
        handleChange(
          option ? { id: option.value, name: option.label, ...option } : null
        );
      }}
      placeholder="Select Company..."
      className={`react-select-container ${className} min-w-[200px]`}
      classNamePrefix="react-select"
      styles={styles}
    />
  );
}
