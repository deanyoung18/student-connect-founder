import React, { useState } from "react";
import { Filter, X, ChevronDown } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuCheckboxItem,
  DropdownMenuTrigger,
  DropdownMenuSeparator,
} from "@/components/ui/dropdown-menu";
import { Input } from "@/components/ui/input";
import { motion, AnimatePresence } from "framer-motion";

export default function PillFilters({ filters, setFilters }) {
  const [showMajorInput, setShowMajorInput] = useState(false);

  const hasActiveFilters = 
    filters.roleType !== "all" || 
    filters.schoolLevel !== "all" || 
    filters.major !== "" || 
    filters.hasCar !== "all" || 
    filters.businessIndustry !== "all";

  const clearAllFilters = () => {
    setFilters({
      roleType: "all",
      schoolLevel: "all",
      major: "",
      hasCar: "all",
      businessIndustry: "all",
    });
    setShowMajorInput(false);
  };

  const getActiveFilterLabel = (filterType) => {
    switch (filterType) {
      case "roleType":
        return filters.roleType !== "all" ? filters.roleType : null;
      case "schoolLevel":
        return filters.schoolLevel !== "all" ? filters.schoolLevel : null;
      case "hasCar":
        return filters.hasCar === "yes" ? "Has Car" : filters.hasCar === "no" ? "No Car" : null;
      case "businessIndustry":
        return filters.businessIndustry !== "all" ? filters.businessIndustry : null;
      default:
        return null;
    }
  };

  return (
    <div className="flex items-center gap-3 flex-wrap justify-center">
      {/* Filter Icon */}
      <div className="flex items-center gap-2 text-[#6B7280]">
        <Filter className="w-4 h-4" />
        <span className="text-sm font-medium">Filters:</span>
      </div>

      {/* Role Type Filter */}
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <Button
            variant="outline"
            className={`rounded-full px-4 py-2 h-9 text-sm font-medium transition-all ${
              getActiveFilterLabel("roleType")
                ? "bg-[#00C9A7] text-white border-[#00C9A7] hover:bg-[#00B396]"
                : "bg-white hover:bg-gray-50"
            }`}
          >
            {getActiveFilterLabel("roleType") || "Role Type"}
            <ChevronDown className="w-3.5 h-3.5 ml-2" />
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="start" className="w-48">
          <DropdownMenuCheckboxItem
            checked={filters.roleType === "all"}
            onCheckedChange={() => setFilters({ ...filters, roleType: "all" })}
          >
            All Roles
          </DropdownMenuCheckboxItem>
          <DropdownMenuSeparator />
          <DropdownMenuCheckboxItem
            checked={filters.roleType === "Founder"}
            onCheckedChange={() => setFilters({ ...filters, roleType: "Founder" })}
          >
            Founder
          </DropdownMenuCheckboxItem>
          <DropdownMenuCheckboxItem
            checked={filters.roleType === "Student"}
            onCheckedChange={() => setFilters({ ...filters, roleType: "Student" })}
          >
            Student
          </DropdownMenuCheckboxItem>
          <DropdownMenuCheckboxItem
            checked={filters.roleType === "Both"}
            onCheckedChange={() => setFilters({ ...filters, roleType: "Both" })}
          >
            Both
          </DropdownMenuCheckboxItem>
        </DropdownMenuContent>
      </DropdownMenu>

      {/* School Level Filter */}
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <Button
            variant="outline"
            className={`rounded-full px-4 py-2 h-9 text-sm font-medium transition-all ${
              getActiveFilterLabel("schoolLevel")
                ? "bg-[#00C9A7] text-white border-[#00C9A7] hover:bg-[#00B396]"
                : "bg-white hover:bg-gray-50"
            }`}
          >
            {getActiveFilterLabel("schoolLevel") || "School Level"}
            <ChevronDown className="w-3.5 h-3.5 ml-2" />
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="start" className="w-48">
          <DropdownMenuCheckboxItem
            checked={filters.schoolLevel === "all"}
            onCheckedChange={() => setFilters({ ...filters, schoolLevel: "all" })}
          >
            All Levels
          </DropdownMenuCheckboxItem>
          <DropdownMenuSeparator />
          {["Middle School", "High School", "Undergrad", "Graduate", "Out of College"].map((level) => (
            <DropdownMenuCheckboxItem
              key={level}
              checked={filters.schoolLevel === level}
              onCheckedChange={() => setFilters({ ...filters, schoolLevel: level })}
            >
              {level}
            </DropdownMenuCheckboxItem>
          ))}
        </DropdownMenuContent>
      </DropdownMenu>

      {/* Major Search */}
      {!showMajorInput ? (
        <Button
          variant="outline"
          onClick={() => setShowMajorInput(true)}
          className={`rounded-full px-4 py-2 h-9 text-sm font-medium transition-all ${
            filters.major
              ? "bg-[#00C9A7] text-white border-[#00C9A7] hover:bg-[#00B396]"
              : "bg-white hover:bg-gray-50"
          }`}
        >
          {filters.major || "Major"}
          {filters.major && <X className="w-3.5 h-3.5 ml-2" onClick={(e) => {
            e.stopPropagation();
            setFilters({ ...filters, major: "" });
          }} />}
        </Button>
      ) : (
        <motion.div
          initial={{ width: 0, opacity: 0 }}
          animate={{ width: "auto", opacity: 1 }}
          className="relative"
        >
          <Input
            placeholder="Search major..."
            value={filters.major}
            onChange={(e) => setFilters({ ...filters, major: e.target.value })}
            onBlur={() => !filters.major && setShowMajorInput(false)}
            autoFocus
            className="rounded-full px-4 h-9 text-sm w-40"
          />
        </motion.div>
      )}

      {/* Has Car Filter - Only show if Student is selected */}
      {(filters.roleType === "Student" || filters.roleType === "Both" || filters.roleType === "all") && (
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button
              variant="outline"
              className={`rounded-full px-4 py-2 h-9 text-sm font-medium transition-all ${
                getActiveFilterLabel("hasCar")
                  ? "bg-[#00C9A7] text-white border-[#00C9A7] hover:bg-[#00B396]"
                  : "bg-white hover:bg-gray-50"
              }`}
            >
              {getActiveFilterLabel("hasCar") || "Has Car"}
              <ChevronDown className="w-3.5 h-3.5 ml-2" />
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="start" className="w-40">
            <DropdownMenuCheckboxItem
              checked={filters.hasCar === "all"}
              onCheckedChange={() => setFilters({ ...filters, hasCar: "all" })}
            >
              All
            </DropdownMenuCheckboxItem>
            <DropdownMenuSeparator />
            <DropdownMenuCheckboxItem
              checked={filters.hasCar === "yes"}
              onCheckedChange={() => setFilters({ ...filters, hasCar: "yes" })}
            >
              Has Car
            </DropdownMenuCheckboxItem>
            <DropdownMenuCheckboxItem
              checked={filters.hasCar === "no"}
              onCheckedChange={() => setFilters({ ...filters, hasCar: "no" })}
            >
              No Car
            </DropdownMenuCheckboxItem>
          </DropdownMenuContent>
        </DropdownMenu>
      )}

      {/* Business Industry Filter - Only show if Founder is selected */}
      {(filters.roleType === "Founder" || filters.roleType === "Both" || filters.roleType === "all") && (
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button
              variant="outline"
              className={`rounded-full px-4 py-2 h-9 text-sm font-medium transition-all ${
                getActiveFilterLabel("businessIndustry")
                  ? "bg-[#00C9A7] text-white border-[#00C9A7] hover:bg-[#00B396]"
                  : "bg-white hover:bg-gray-50"
              }`}
            >
              {getActiveFilterLabel("businessIndustry") || "Industry"}
              <ChevronDown className="w-3.5 h-3.5 ml-2" />
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="start" className="w-56">
            <DropdownMenuCheckboxItem
              checked={filters.businessIndustry === "all"}
              onCheckedChange={() => setFilters({ ...filters, businessIndustry: "all" })}
            >
              All Industries
            </DropdownMenuCheckboxItem>
            <DropdownMenuSeparator />
            {[
              "Cleaning & Home Services",
              "E-commerce",
              "Technology / Software / AI",
              "Food & Beverage",
              "Events / Entertainment",
              "Media / Production",
              "Fitness / Health / Wellness",
              "Other",
            ].map((industry) => (
              <DropdownMenuCheckboxItem
                key={industry}
                checked={filters.businessIndustry === industry}
                onCheckedChange={() => setFilters({ ...filters, businessIndustry: industry })}
              >
                {industry}
              </DropdownMenuCheckboxItem>
            ))}
          </DropdownMenuContent>
        </DropdownMenu>
      )}

      {/* Clear All Button */}
      {hasActiveFilters && (
        <motion.div
          initial={{ scale: 0, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          exit={{ scale: 0, opacity: 0 }}
        >
          <Button
            variant="ghost"
            onClick={clearAllFilters}
            className="rounded-full px-4 py-2 h-9 text-sm font-medium text-red-600 hover:text-red-700 hover:bg-red-50"
          >
            <X className="w-3.5 h-3.5 mr-1" />
            Clear All
          </Button>
        </motion.div>
      )}
    </div>
  );
}