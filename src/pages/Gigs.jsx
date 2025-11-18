import React, { useState, useEffect } from "react";
import { base44 } from "@/api/base44Client";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Plus, Briefcase, Loader2, ArrowUpDown } from "lucide-react";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { toast } from "sonner";
import GigSearchBar from "../components/gigs/GigSearchBar";
import GigFilters from "../components/gigs/GigFilters";
import GigCard from "../components/gigs/GigCard";
import GigPostDialog from "../components/gigs/GigPostDialog";

export default function Gigs() {
  const [currentUser, setCurrentUser] = useState(null);
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [searchTerm, setSearchTerm] = useState("");
  const [sortBy, setSortBy] = useState("newest");
  const [expandedGigId, setExpandedGigId] = useState(null);
  const queryClient = useQueryClient();

  const [filters, setFilters] = useState({
    opportunityType: "all",
    skills: [],
    payType: "all",
    minPay: "",
    maxPay: "",
    timeCommitment: "all",
    locationType: "all",
    distance: "anywhere",
    startDate: "all",
    companyType: "all",
    experienceLevel: "all",
    minMatchScore: 0,
  });

  useEffect(() => {
    const fetchUser = async () => {
      try {
        const user = await base44.auth.me();
        setCurrentUser(user);
      } catch (error) {
        console.error("Auth error:", error);
      }
    };
    fetchUser();
  }, []);

  const { data: gigs = [], isLoading } = useQuery({
    queryKey: ['gigs'],
    queryFn: () => base44.entities.Gig.list('-created_date'),
    initialData: [],
  });

  const handleToggleExpand = (gigId) => {
    if (expandedGigId === gigId) {
      setExpandedGigId(null);
    } else {
      setExpandedGigId(gigId);
    }
  };

  const handleClearFilters = () => {
    setFilters({
      opportunityType: "all",
      skills: [],
      payType: "all",
      minPay: "",
      maxPay: "",
      timeCommitment: "all",
      locationType: "all",
      distance: "anywhere",
      startDate: "all",
      companyType: "all",
      experienceLevel: "all",
      minMatchScore: 0,
    });
    setSearchTerm("");
  };

  const getStartDateRange = (filterValue) => {
    const now = new Date();
    const endOfWeek = new Date(now);
    endOfWeek.setDate(now.getDate() + (7 - now.getDay()));
    
    const endOfMonth = new Date(now.getFullYear(), now.getMonth() + 1, 0);
    const endOfNextMonth = new Date(now.getFullYear(), now.getMonth() + 2, 0);

    switch (filterValue) {
      case "this_week":
        return { start: now, end: endOfWeek };
      case "this_month":
        return { start: now, end: endOfMonth };
      case "next_month":
        return { start: endOfMonth, end: endOfNextMonth };
      default:
        return null;
    }
  };

  const filteredGigs = gigs.filter(gig => {
    if (gig.active === false) return false;

    if (searchTerm) {
      const search = searchTerm.toLowerCase();
      const matchesSearch = 
        gig.title?.toLowerCase().includes(search) ||
        gig.description?.toLowerCase().includes(search) ||
        gig.company_name?.toLowerCase().includes(search);
      if (!matchesSearch) return false;
    }

    if (filters.opportunityType !== "all" && gig.opportunity_type !== filters.opportunityType) {
      return false;
    }

    if (filters.skills.length > 0) {
      const hasMatchingSkill = filters.skills.some(skill => 
        gig.skills_required?.includes(skill)
      );
      if (!hasMatchingSkill) return false;
    }

    if (filters.payType === "paid" && !gig.is_paid) return false;
    if (filters.payType === "unpaid" && gig.is_paid) return false;

    if (filters.minPay && gig.compensation_amount < parseFloat(filters.minPay)) return false;
    if (filters.maxPay && gig.compensation_amount > parseFloat(filters.maxPay)) return false;

    if (filters.timeCommitment !== "all" && gig.time_commitment !== filters.timeCommitment) {
      return false;
    }

    if (filters.locationType !== "all" && gig.location_type !== filters.locationType) {
      return false;
    }

    if (filters.startDate !== "all" && gig.start_date) {
      const dateRange = getStartDateRange(filters.startDate);
      if (dateRange) {
        const gigDate = new Date(gig.start_date);
        if (gigDate < dateRange.start || gigDate > dateRange.end) return false;
      }
    }

    if (filters.companyType !== "all" && gig.company_type !== filters.companyType) {
      return false;
    }

    if (filters.experienceLevel !== "all" && gig.experience_level !== filters.experienceLevel) {
      return false;
    }

    if (gig.match_score !== undefined && gig.match_score < filters.minMatchScore) {
      return false;
    }

    return true;
  });

  const sortedGigs = [...filteredGigs].sort((a, b) => {
    switch (sortBy) {
      case "newest":
        return new Date(b.created_date) - new Date(a.created_date);
      case "highest_pay":
        return (b.compensation_amount || 0) - (a.compensation_amount || 0);
      case "best_match":
        return (b.match_score || 0) - (a.match_score || 0);
      case "soonest_start":
        if (!a.start_date) return 1;
        if (!b.start_date) return -1;
        return new Date(a.start_date) - new Date(b.start_date);
      default:
        return 0;
    }
  });

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-8">
          <div>
            <h1 className="text-3xl md:text-4xl font-bold text-[#333333] mb-2">
              Gigs & Opportunities
            </h1>
            <p className="text-lg text-[#6B7280]">
              Find micro-jobs, internships, and startup opportunities
            </p>
          </div>

          <Button 
            onClick={() => setIsDialogOpen(true)}
            className="bg-[#00C9A7] hover:bg-[#00B396] gap-2"
          >
            <Plus className="w-5 h-5" />
            Post a Gig
          </Button>
        </div>

        <div className="mb-6">
          <GigSearchBar searchTerm={searchTerm} setSearchTerm={setSearchTerm} />
        </div>

        <div className="grid lg:grid-cols-4 gap-6">
          <div className="lg:col-span-1">
            <GigFilters 
              filters={filters} 
              setFilters={setFilters}
              onClearAll={handleClearFilters}
            />
          </div>

          <div className="lg:col-span-3">
            <div className="flex items-center justify-between mb-6">
              <p className="text-sm text-[#6B7280]">
                {isLoading ? "Loading..." : `${sortedGigs.length} ${sortedGigs.length === 1 ? 'gig' : 'gigs'} found`}
              </p>

              <div className="flex items-center gap-2">
                <ArrowUpDown className="w-4 h-4 text-[#6B7280]" />
                <Select value={sortBy} onValueChange={setSortBy}>
                  <SelectTrigger className="w-[180px]">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="newest">Newest first</SelectItem>
                    <SelectItem value="highest_pay">Highest pay</SelectItem>
                    <SelectItem value="best_match">Best match</SelectItem>
                    <SelectItem value="soonest_start">Soonest start</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>

            {isLoading ? (
              <div className="flex items-center justify-center py-20">
                <Loader2 className="w-8 h-8 text-[#00C9A7] animate-spin" />
              </div>
            ) : sortedGigs.length === 0 ? (
              <div className="text-center py-20">
                <Briefcase className="w-16 h-16 text-[#6B7280] mx-auto mb-4 opacity-50" />
                <h3 className="text-xl font-semibold text-[#333333] mb-2">
                  No gigs match these filters
                </h3>
                <p className="text-[#6B7280] mb-4">Try adjusting your search!</p>
                <Button
                  variant="outline"
                  onClick={handleClearFilters}
                  className="mt-2"
                >
                  Clear All Filters
                </Button>
              </div>
            ) : (
              <div className="space-y-6">
                {sortedGigs.map((gig) => (
                  <GigCard 
                    key={gig.id} 
                    gig={gig}
                    isExpanded={expandedGigId === gig.id}
                    onToggleExpand={handleToggleExpand}
                  />
                ))}
              </div>
            )}
          </div>
        </div>
      </div>

      <GigPostDialog
        isOpen={isDialogOpen}
        onClose={() => setIsDialogOpen(false)}
        currentUser={currentUser}
      />
    </div>
  );
}