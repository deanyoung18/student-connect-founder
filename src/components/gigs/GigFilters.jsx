import React from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "@/components/ui/collapsible";
import { ChevronDown, X } from "lucide-react";

const SKILL_OPTIONS = [
  "Marketing", "Design", "Coding", "Social Media", "Data Analysis",
  "Content Writing", "Video Editing", "Photography", "SEO", "Sales"
];

export default function GigFilters({ filters, setFilters, onClearAll }) {
  const [isOpen, setIsOpen] = React.useState(true);

  const toggleSkill = (skill) => {
    if (filters.skills.includes(skill)) {
      setFilters({ ...filters, skills: filters.skills.filter(s => s !== skill) });
    } else {
      setFilters({ ...filters, skills: [...filters.skills, skill] });
    }
  };

  const hasActiveFilters = 
    filters.opportunityType !== "all" ||
    filters.skills.length > 0 ||
    filters.payType !== "all" ||
    filters.minPay !== "" ||
    filters.maxPay !== "" ||
    filters.timeCommitment !== "all" ||
    filters.locationType !== "all" ||
    filters.distance !== "anywhere" ||
    filters.startDate !== "all" ||
    filters.companyType !== "all" ||
    filters.experienceLevel !== "all" ||
    filters.minMatchScore !== 0;

  return (
    <Card className="shadow-sm">
      <Collapsible open={isOpen} onOpenChange={setIsOpen}>
        <CardHeader className="pb-3">
          <div className="flex items-center justify-between">
            <CardTitle className="text-lg">Filters</CardTitle>
            <div className="flex items-center gap-2">
              {hasActiveFilters && (
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={onClearAll}
                  className="text-[#00C9A7] hover:text-[#00B396]"
                >
                  Clear All
                </Button>
              )}
              <CollapsibleTrigger asChild>
                <Button variant="ghost" size="icon" className="h-8 w-8">
                  <ChevronDown className={`w-4 h-4 transition-transform ${isOpen ? "rotate-180" : ""}`} />
                </Button>
              </CollapsibleTrigger>
            </div>
          </div>
        </CardHeader>

        <CollapsibleContent>
          <CardContent className="space-y-4">
            {/* Opportunity Type */}
            <div>
              <Label className="text-sm font-medium">Opportunity Type</Label>
              <Select
                value={filters.opportunityType}
                onValueChange={(value) => setFilters({ ...filters, opportunityType: value })}
              >
                <SelectTrigger className="mt-1">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Types</SelectItem>
                  <SelectItem value="Micro-job">Micro-job</SelectItem>
                  <SelectItem value="Internship">Internship</SelectItem>
                  <SelectItem value="Startup role">Startup role</SelectItem>
                  <SelectItem value="Freelance">Freelance</SelectItem>
                  <SelectItem value="Part-time">Part-time</SelectItem>
                  <SelectItem value="Co-founder">Co-founder</SelectItem>
                </SelectContent>
              </Select>
            </div>

            {/* Skills Required */}
            <div>
              <Label className="text-sm font-medium mb-2 block">Skills Required</Label>
              <div className="flex flex-wrap gap-2">
                {SKILL_OPTIONS.map((skill) => (
                  <Badge
                    key={skill}
                    variant={filters.skills.includes(skill) ? "default" : "outline"}
                    className={`cursor-pointer ${
                      filters.skills.includes(skill) 
                        ? "bg-[#00C9A7] hover:bg-[#00B396]" 
                        : ""
                    }`}
                    onClick={() => toggleSkill(skill)}
                  >
                    {skill}
                    {filters.skills.includes(skill) && <X className="w-3 h-3 ml-1" />}
                  </Badge>
                ))}
              </div>
            </div>

            {/* Pay Type */}
            <div>
              <Label className="text-sm font-medium">Compensation</Label>
              <Select
                value={filters.payType}
                onValueChange={(value) => setFilters({ ...filters, payType: value })}
              >
                <SelectTrigger className="mt-1">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">Any</SelectItem>
                  <SelectItem value="paid">Paid only</SelectItem>
                  <SelectItem value="unpaid">Unpaid only</SelectItem>
                </SelectContent>
              </Select>
            </div>

            {/* Compensation Range */}
            {filters.payType !== "unpaid" && (
              <div>
                <Label className="text-sm font-medium mb-2 block">Pay Range ($)</Label>
                <div className="grid grid-cols-2 gap-2">
                  <Input
                    type="number"
                    placeholder="Min"
                    value={filters.minPay}
                    onChange={(e) => setFilters({ ...filters, minPay: e.target.value })}
                  />
                  <Input
                    type="number"
                    placeholder="Max"
                    value={filters.maxPay}
                    onChange={(e) => setFilters({ ...filters, maxPay: e.target.value })}
                  />
                </div>
              </div>
            )}

            {/* Time Commitment */}
            <div>
              <Label className="text-sm font-medium">Time Commitment</Label>
              <Select
                value={filters.timeCommitment}
                onValueChange={(value) => setFilters({ ...filters, timeCommitment: value })}
              >
                <SelectTrigger className="mt-1">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All</SelectItem>
                  <SelectItem value="One-time task">One-time</SelectItem>
                  <SelectItem value="<5 hours/week">&lt;5 hrs/week</SelectItem>
                  <SelectItem value="5-10 hours/week">5-10 hrs/week</SelectItem>
                  <SelectItem value="10-20 hours/week">10-20 hrs/week</SelectItem>
                  <SelectItem value="Flexible">Flexible</SelectItem>
                </SelectContent>
              </Select>
            </div>

            {/* Location Type */}
            <div>
              <Label className="text-sm font-medium">Location Type</Label>
              <Select
                value={filters.locationType}
                onValueChange={(value) => setFilters({ ...filters, locationType: value })}
              >
                <SelectTrigger className="mt-1">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All</SelectItem>
                  <SelectItem value="Remote">Remote</SelectItem>
                  <SelectItem value="Hybrid">Hybrid</SelectItem>
                  <SelectItem value="In-person">In-person</SelectItem>
                </SelectContent>
              </Select>
            </div>

            {/* Distance Filter */}
            {(filters.locationType === "Hybrid" || filters.locationType === "In-person" || filters.locationType === "all") && (
              <div>
                <Label className="text-sm font-medium">Distance From You</Label>
                <Select
                  value={filters.distance}
                  onValueChange={(value) => setFilters({ ...filters, distance: value })}
                >
                  <SelectTrigger className="mt-1">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="anywhere">Anywhere</SelectItem>
                    <SelectItem value="5">Within 5 miles</SelectItem>
                    <SelectItem value="10">Within 10 miles</SelectItem>
                    <SelectItem value="25">Within 25 miles</SelectItem>
                    <SelectItem value="50">Within 50 miles</SelectItem>
                    <SelectItem value="100">Within 100 miles</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            )}

            {/* Start Date */}
            <div>
              <Label className="text-sm font-medium">Start Date</Label>
              <Select
                value={filters.startDate}
                onValueChange={(value) => setFilters({ ...filters, startDate: value })}
              >
                <SelectTrigger className="mt-1">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">Any time</SelectItem>
                  <SelectItem value="this_week">This week</SelectItem>
                  <SelectItem value="this_month">This month</SelectItem>
                  <SelectItem value="next_month">Next month</SelectItem>
                </SelectContent>
              </Select>
            </div>

            {/* Company Type */}
            <div>
              <Label className="text-sm font-medium">Company Type</Label>
              <Select
                value={filters.companyType}
                onValueChange={(value) => setFilters({ ...filters, companyType: value })}
              >
                <SelectTrigger className="mt-1">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All</SelectItem>
                  <SelectItem value="Student-run startup">Student-run startup</SelectItem>
                  <SelectItem value="Early-stage startup">Early-stage startup</SelectItem>
                  <SelectItem value="Small business">Small business</SelectItem>
                  <SelectItem value="Campus organization">Campus organization</SelectItem>
                  <SelectItem value="Solo founder">Solo founder</SelectItem>
                </SelectContent>
              </Select>
            </div>

            {/* Experience Level */}
            <div>
              <Label className="text-sm font-medium">Experience Level</Label>
              <Select
                value={filters.experienceLevel}
                onValueChange={(value) => setFilters({ ...filters, experienceLevel: value })}
              >
                <SelectTrigger className="mt-1">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All</SelectItem>
                  <SelectItem value="No experience required">No experience required</SelectItem>
                  <SelectItem value="Beginner">Beginner</SelectItem>
                  <SelectItem value="Intermediate">Intermediate</SelectItem>
                  <SelectItem value="Advanced">Advanced</SelectItem>
                </SelectContent>
              </Select>
            </div>

            {/* Match Score */}
            <div>
              <Label className="text-sm font-medium">Minimum Match Score</Label>
              <Select
                value={filters.minMatchScore.toString()}
                onValueChange={(value) => setFilters({ ...filters, minMatchScore: parseInt(value) })}
              >
                <SelectTrigger className="mt-1">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="0">0+ (All)</SelectItem>
                  <SelectItem value="40">40+</SelectItem>
                  <SelectItem value="60">60+</SelectItem>
                  <SelectItem value="80">80+</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </CardContent>
        </CollapsibleContent>
      </Collapsible>
    </Card>
  );
}