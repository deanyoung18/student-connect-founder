import React from "react";
import { X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";

export default function MobileFilterPanel({ isOpen, onClose, filters, setFilters }) {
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
    <Sheet open={isOpen} onOpenChange={onClose}>
      <SheetContent side="bottom" className="h-[85vh] overflow-y-auto">
        <SheetHeader className="border-b pb-4">
          <div className="flex items-center justify-between">
            <SheetTitle className="text-xl font-bold text-[#333333]">Filter Users</SheetTitle>
            {hasActiveFilters && (
              <Button
                variant="ghost"
                size="sm"
                onClick={clearFilters}
                className="text-red-600 hover:text-red-700"
              >
                Reset All
              </Button>
            )}
          </div>
        </SheetHeader>

        <div className="space-y-6 pt-6 pb-8">
          {/* Role Type */}
          <div className="space-y-2">
            <Label htmlFor="roleType" className="text-base font-semibold text-[#333333]">
              Role Type
            </Label>
            <Select value={filters.roleType} onValueChange={(value) => setFilters({ ...filters, roleType: value })}>
              <SelectTrigger id="roleType" className="h-12 text-base">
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
            <Label htmlFor="schoolLevel" className="text-base font-semibold text-[#333333]">
              School Level
            </Label>
            <Select value={filters.schoolLevel} onValueChange={(value) => setFilters({ ...filters, schoolLevel: value })}>
              <SelectTrigger id="schoolLevel" className="h-12 text-base">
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
            <Label htmlFor="major" className="text-base font-semibold text-[#333333]">
              Major / Field of Study
            </Label>
            <Input
              id="major"
              placeholder="e.g., Computer Science"
              value={filters.major}
              onChange={(e) => setFilters({ ...filters, major: e.target.value })}
              className="h-12 text-base"
            />
          </div>

          {/* Has Car (conditional) */}
          {showHasCarFilter && (
            <div className="space-y-2">
              <Label htmlFor="hasCar" className="text-base font-semibold text-[#333333]">
                Has Car
              </Label>
              <Select value={filters.hasCar} onValueChange={(value) => setFilters({ ...filters, hasCar: value })}>
                <SelectTrigger id="hasCar" className="h-12 text-base">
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
              <Label htmlFor="businessIndustry" className="text-base font-semibold text-[#333333]">
                Business Industry
              </Label>
              <Select value={filters.businessIndustry} onValueChange={(value) => setFilters({ ...filters, businessIndustry: value })}>
                <SelectTrigger id="businessIndustry" className="h-12 text-base">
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

        <div className="sticky bottom-0 bg-white pt-4 pb-6 border-t">
          <Button
            onClick={onClose}
            className="w-full h-12 text-base bg-[#00C9A7] hover:bg-[#00B396]"
          >
            Apply Filters
          </Button>
        </div>
      </SheetContent>
    </Sheet>
  );
}