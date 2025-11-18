import React from "react";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Button } from "@/components/ui/button";
import { Filter, X } from "lucide-react";
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "@/components/ui/collapsible";

export default function FilterPanel({ filters, setFilters }) {
  const [isOpen, setIsOpen] = React.useState(true);

  const clearFilters = () => {
    setFilters({
      roleType: "all",
      schoolLevel: "all",
      major: "",
      hasCar: "all",
      businessIndustry: "all",
    });
  };

  const hasActiveFilters = 
    filters.roleType !== "all" ||
    filters.schoolLevel !== "all" ||
    filters.major !== "" ||
    filters.hasCar !== "all" ||
    filters.businessIndustry !== "all";

  const showHasCarFilter = filters.roleType === "Student" || filters.roleType === "Both" || filters.roleType === "all";
  const showBusinessIndustryFilter = filters.roleType === "Founder" || filters.roleType === "Both" || filters.roleType === "all";

  return (
    <div className="bg-white rounded-xl shadow-[0_4px_12px_rgba(0,0,0,0.10)] p-6 mb-8">
      <Collapsible open={isOpen} onOpenChange={setIsOpen}>
        <div className="flex items-center justify-between mb-4">
          <CollapsibleTrigger asChild>
            <Button variant="ghost" className="flex items-center gap-2 text-lg font-semibold text-[#333333] hover:text-[#00C9A7]">
              <Filter className="w-5 h-5" />
              Filters
            </Button>
          </CollapsibleTrigger>
          {hasActiveFilters && (
            <Button
              variant="ghost"
              size="sm"
              onClick={clearFilters}
              className="text-[#6B7280] hover:text-red-600 gap-1"
            >
              <X className="w-4 h-4" />
              Clear All
            </Button>
          )}
        </div>

        <CollapsibleContent>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5 gap-4">
            {/* Role Type */}
            <div className="space-y-2">
              <Label htmlFor="roleType" className="text-sm font-medium text-[#333333]">
                Role Type
              </Label>
              <Select value={filters.roleType} onValueChange={(value) => setFilters({ ...filters, roleType: value })}>
                <SelectTrigger id="roleType">
                  <SelectValue placeholder="All Roles" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Roles</SelectItem>
                  <SelectItem value="Founder">Founder</SelectItem>
                  <SelectItem value="Student">Student</SelectItem>
                  <SelectItem value="Both">Both</SelectItem>
                </SelectContent>
              </Select>
            </div>

            {/* School Level */}
            <div className="space-y-2">
              <Label htmlFor="schoolLevel" className="text-sm font-medium text-[#333333]">
                School Level
              </Label>
              <Select value={filters.schoolLevel} onValueChange={(value) => setFilters({ ...filters, schoolLevel: value })}>
                <SelectTrigger id="schoolLevel">
                  <SelectValue placeholder="All Levels" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Levels</SelectItem>
                  <SelectItem value="Middle School">Middle School</SelectItem>
                  <SelectItem value="High School">High School</SelectItem>
                  <SelectItem value="Undergrad">Undergrad</SelectItem>
                  <SelectItem value="Graduate">Graduate</SelectItem>
                  <SelectItem value="Out of College">Out of College</SelectItem>
                </SelectContent>
              </Select>
            </div>

            {/* Major */}
            <div className="space-y-2">
              <Label htmlFor="major" className="text-sm font-medium text-[#333333]">
                Major
              </Label>
              <Input
                id="major"
                placeholder="e.g., Computer Science"
                value={filters.major}
                onChange={(e) => setFilters({ ...filters, major: e.target.value })}
                className="border-gray-300"
              />
            </div>

            {/* Has Car (conditional) */}
            {showHasCarFilter && (
              <div className="space-y-2">
                <Label htmlFor="hasCar" className="text-sm font-medium text-[#333333]">
                  Has Car
                </Label>
                <Select value={filters.hasCar} onValueChange={(value) => setFilters({ ...filters, hasCar: value })}>
                  <SelectTrigger id="hasCar">
                    <SelectValue placeholder="Doesn't Matter" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">Doesn't Matter</SelectItem>
                    <SelectItem value="yes">Yes</SelectItem>
                    <SelectItem value="no">No</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            )}

            {/* Business Industry (conditional) */}
            {showBusinessIndustryFilter && (
              <div className="space-y-2">
                <Label htmlFor="businessIndustry" className="text-sm font-medium text-[#333333]">
                  Business Industry
                </Label>
                <Select value={filters.businessIndustry} onValueChange={(value) => setFilters({ ...filters, businessIndustry: value })}>
                  <SelectTrigger id="businessIndustry">
                    <SelectValue placeholder="All Industries" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All Industries</SelectItem>
                    <SelectItem value="Cleaning & Home Services">Cleaning & Home Services</SelectItem>
                    <SelectItem value="E-commerce">E-commerce</SelectItem>
                    <SelectItem value="Technology / Software / AI">Technology / Software / AI</SelectItem>
                    <SelectItem value="Food & Beverage">Food & Beverage</SelectItem>
                    <SelectItem value="Events / Entertainment">Events / Entertainment</SelectItem>
                    <SelectItem value="Media / Production">Media / Production</SelectItem>
                    <SelectItem value="Fitness / Health / Wellness">Fitness / Health / Wellness</SelectItem>
                    <SelectItem value="Other">Other</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            )}
          </div>
        </CollapsibleContent>
      </Collapsible>
    </div>
  );
}