import React from "react";
import { X } from "lucide-react";
import { Badge } from "@/components/ui/badge";

export default function FilterChips({ filters, setFilters }) {
  const activeFilters = [];

  if (filters.roleType !== "all") {
    activeFilters.push({ key: "roleType", label: `Role: ${filters.roleType}` });
  }
  if (filters.schoolLevel !== "all") {
    activeFilters.push({ key: "schoolLevel", label: `Level: ${filters.schoolLevel}` });
  }
  if (filters.major) {
    activeFilters.push({ key: "major", label: `Major: ${filters.major}` });
  }
  if (filters.hasCar !== "all") {
    activeFilters.push({ key: "hasCar", label: `Has Car: ${filters.hasCar}` });
  }
  if (filters.businessIndustry !== "all") {
    activeFilters.push({ key: "businessIndustry", label: `Industry: ${filters.businessIndustry}` });
  }

  if (activeFilters.length === 0) return null;

  const removeFilter = (key) => {
    const newFilters = { ...filters };
    if (key === "major") {
      newFilters[key] = "";
    } else {
      newFilters[key] = "all";
    }
    setFilters(newFilters);
  };

  return (
    <div className="bg-white border-b border-gray-200 px-4 py-3">
      <div className="flex items-center gap-2 overflow-x-auto pb-1 scrollbar-hide">
        <span className="text-xs text-[#6B7280] flex-shrink-0">Active Filters:</span>
        {activeFilters.map((filter) => (
          <Badge
            key={filter.key}
            variant="secondary"
            className="flex-shrink-0 bg-[#00C9A7]/10 text-[#00C9A7] border-[#00C9A7]/30 gap-1 pr-1"
          >
            {filter.label}
            <button
              onClick={(e) => {
                e.stopPropagation();
                removeFilter(filter.key);
              }}
              className="ml-1 hover:bg-[#00C9A7]/20 rounded-full p-0.5"
            >
              <X className="w-3 h-3" />
            </button>
          </Badge>
        ))}
      </div>
    </div>
  );
}