"use client";

import React from "react";
import AsyncSelect from "react-select/async";
import api from "../../../../api/index";
import { useAuth } from "../../../../components/auth/AuthContext";

interface Option {
  value: string;
  label: string;
  category?: string;
  image?: string;
}

interface Props {
  value: Option | null;
  onChange: (opt: Option | null) => void;
}

export default function AccessoriesSelect({ value, onChange }: Props) {
  const { token } = useAuth();

  // Fetch API for react-select
  const loadOptions = async (inputValue: string): Promise<Option[]> => {
    const res = await api.get(
      `/admin/accessories/select?search=${encodeURIComponent(inputValue)}`,
      { headers: { Authorization: token ? `Bearer ${token}` : "" } }
    );

    return res.data.map((acc: any) => ({
      value: acc._id,
      label: acc.name,
      category: acc.category,
      image: acc.image,
    }));
  };

  return (
    <AsyncSelect
      cacheOptions
      defaultOptions
      value={value}
      loadOptions={loadOptions}
      onChange={onChange}
      placeholder="Search accessories..."
      isClearable
      formatOptionLabel={(option: Option) => (
        <div className="flex items-center gap-2">
          {option.image && (
            <img
              src={option.image}
              alt=""
              className="w-6 h-6 rounded object-cover border"
            />
          )}
          <div>
            <div>{option.label}</div>
            {option.category && (
              <div className="text-xs text-gray-500">{option.category}</div>
            )}
          </div>
        </div>
      )}
      styles={{
        control: (base) => ({
          ...base,
          minHeight: "42px",
          borderRadius: 6,
        }),
        menu: (base) => ({
          ...base,
          zIndex: 9999,
        }),
      }}
    />
  );
}
