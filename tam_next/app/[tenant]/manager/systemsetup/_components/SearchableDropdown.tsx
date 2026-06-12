"use client";

import { useEffect, useRef, useState } from "react";

export interface SchemaItem {
  psCode: string;
  psName: string;
  psLogo?: string;
}

export interface SearchableDropdownProps {
  // fieldKey: keyof SchemaItem;
  value: string;
  onChange: (v: string) => void;
  schemaData: SchemaItem[];
  isLoading: boolean;
  onSearchChange: (v: string) => void;
}

export function SearchableDropdown({
  // fieldKey,
  value,
  onChange,
  schemaData,
  isLoading,
  onSearchChange,
}: SearchableDropdownProps) {
  const [open, setOpen] = useState(false);
  const [search, setSearch] = useState("");
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener("mousedown", handler);
    return () => document.removeEventListener("mousedown", handler);
  }, []);

  // const options: string[] = [
  //   ...new Set(
  //     schemaData
  //       .map((item) => item[fieldKey])
  //       .filter((v): v is string => typeof v === "string" && v.trim() !== "")
  //   ),
  // ];

  const options = [
  ...new Map(
    schemaData.map((item) => [
      item.psCode,
      {
        label: item.psName,
        value: item.psCode,
      },
    ])
  ).values(),
];

const filteredOptions = search.trim()
? options.filter((opt) =>
    opt.label.toLowerCase().includes(search.toLowerCase())
  )
: options;

  const handleSearch = (v: string) => {
    setSearch(v);
    onSearchChange(v);
  };

  const handleSelect = (v: string) => {
    onChange(v === value ? "" : v);
    setSearch("");
    onSearchChange("");
    setOpen(false);
  };

  return (
    <div ref={ref} className="relative w-full">
      <button
        type="button"
        onClick={() => setOpen((p) => !p)}
        className="w-full flex items-center justify-between rounded-md border border-torus-border-line bg-torus-bg-card px-3 py-2 text-[0.75vw] text-torus-text outline-none"
      >
        <span className={value ? "text-torus-text" : "text-torus-text/40"}>
          {value || "Select…"}
        </span>
        <svg
          className={`w-3 h-3 transition-transform ${open ? "rotate-180" : ""}`}
          viewBox="0 0 10 6"
          fill="none"
        >
          <path d="M1 1l4 4 4-4" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
        </svg>
      </button>

      {open && (
        <div className="absolute z-50 mt-1 w-full rounded-md border border-torus-border-line bg-torus-bg-card shadow-lg">
          <div className="p-1.5 border-b border-torus-border-line">
            <input
              autoFocus
              value={search}
              onChange={(e) => handleSearch(e.target.value)}
              placeholder="Search…"
              className="w-full rounded-sm bg-torus-bg px-2 py-1 text-[0.75vw] text-torus-text outline-none"
            />
          </div>
          <ul className="max-h-[12vh] overflow-y-auto">
            {isLoading ? (
              <li className="px-3 py-2 text-[0.7vw] text-torus-text/50">Loading…</li>
            ) : filteredOptions.length === 0 ? (
              <li className="px-3 py-2 text-[0.7vw] text-torus-text/50">No options</li>
            ) : (
              filteredOptions.map((opt) => (
                <li
                  key={opt.value}
                  onClick={() => handleSelect(opt.value)}
                  className={`cursor-pointer px-3 py-2 text-[0.75vw] hover:bg-torus-accent-color/10 flex items-center justify-between ${
                    value === opt.value
                      ? "bg-torus-accent-color/20 font-medium"
                      : "text-torus-text"
                  }`}
                >
                  {opt.label}

                  {value === opt.value && (
                    <svg
                      className="w-3 h-3 text-torus-accent-color"
                      viewBox="0 0 12 12"
                      fill="none"
                    >
                      <path
                        d="M2 6l3 3 5-5"
                        stroke="currentColor"
                        strokeWidth="1.5"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      />
                    </svg>
                  )}
                </li>
              ))
            )}
          </ul>
        </div>
      )}
    </div>
  );
}
