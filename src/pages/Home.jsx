import React, { useState, useEffect } from "react";
import { base44 } from "@/api/base44Client";
import { useQuery } from "@tanstack/react-query";
import { Loader2, Users, Sparkles, ChevronDown, Filter } from "lucide-react";
import { Button } from "@/components/ui/button";
import { motion, AnimatePresence } from "framer-motion";

import BottomNav from "../components/mobile/BottomNav";
import BrowseUserCard from "../components/browse/BrowseUserCard";
import PillFilters from "../components/browse/PillFilters";

export default function Home() {
  const [currentUser, setCurrentUser] = useState(null);
  const [authChecked, setAuthChecked] = useState(false);
  const [filtersExpanded, setFiltersExpanded] = useState(false);
  const [filters, setFilters] = useState({
    roleType: "all",
    schoolLevel: "all",
    major: "",
    hasCar: "all",
    businessIndustry: "all",
  });

  useEffect(() => {
    const fetchCurrentUser = async () => {
      try {
        const user = await base44.auth.me();
        setCurrentUser(user);
        setAuthChecked(true);
      } catch (error) {
        console.error("Auth error:", error);
        setAuthChecked(true);
      }
    };
    fetchCurrentUser();
  }, []);

  const { data: users = [], isLoading } = useQuery({
    queryKey: ['users'],
    queryFn: () => base44.entities.User.list('-created_date'),
    initialData: [],
  });

  const filteredUsers = users.filter(user => {
    // Hide current user's own profile
    if (currentUser && user.email === currentUser.email) return false;
    
    if (filters.roleType !== "all" && user.role_type !== filters.roleType) return false;
    if (filters.schoolLevel !== "all" && user.school_level !== filters.schoolLevel) return false;
    if (filters.major && !user.major?.toLowerCase().includes(filters.major.toLowerCase())) return false;
    if (filters.hasCar !== "all") {
      if (filters.hasCar === "yes" && !user.has_car) return false;
      if (filters.hasCar === "no" && user.has_car) return false;
    }
    if (filters.businessIndustry !== "all" && user.business_industry !== filters.businessIndustry) return false;
    
    return true;
  });

  if (!authChecked) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-gray-50">
        <Loader2 className="w-8 h-8 text-[#00C9A7] animate-spin" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Hero Section */}
      <div className="bg-gradient-to-br from-[#00C9A7] to-[#00B396] text-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 text-center">
          <motion.div
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
          >
            <div className="flex items-center justify-center gap-3 mb-4">
              <Sparkles className="w-8 h-8" />
              <h1 className="text-4xl md:text-5xl font-bold">
                Discover Your Network
              </h1>
            </div>
            <p className="text-lg md:text-xl text-white/90 max-w-2xl mx-auto">
              Connect with student founders and talented students looking for opportunities
            </p>
          </motion.div>
        </div>
      </div>

      {/* Filter Section & Content */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Filter Toggle Button & Results Count Row */}
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 py-6 border-b border-gray-200">
          <button
            onClick={() => setFiltersExpanded(!filtersExpanded)}
            className="flex items-center gap-2 px-4 py-2 rounded-lg bg-white hover:bg-gray-50 transition-all duration-200 border border-gray-200 shadow-sm hover:shadow group"
          >
            <Filter className="w-4 h-4 text-[#6B7280]" />
            <span className="text-sm font-medium text-[#333333]">
              {filtersExpanded ? "Hide Filters" : "Show Filters"}
            </span>
            <motion.div
              animate={{ rotate: filtersExpanded ? 180 : 0 }}
              transition={{ duration: 0.3, ease: "easeInOut" }}
            >
              <ChevronDown className="w-4 h-4 text-[#6B7280]" />
            </motion.div>
          </button>

          {/* Results Count */}
          <div className="flex items-center gap-2 text-[#6B7280]">
            <Users className="w-5 h-5" />
            <p className="text-sm font-medium">
              {isLoading ? "Loading..." : `${filteredUsers.length} ${filteredUsers.length === 1 ? 'person' : 'people'} found`}
            </p>
          </div>
        </div>

        {/* Collapsible Filter Section */}
        <AnimatePresence>
          {filtersExpanded && (
            <motion.div
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: "auto", opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              transition={{ duration: 0.3, ease: "easeInOut" }}
              className="overflow-hidden border-b border-gray-200"
            >
              <div className="py-6">
                <PillFilters filters={filters} setFilters={setFilters} />
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* User Grid */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 pb-24 md:pb-8">
        {isLoading ? (
          <div className="flex items-center justify-center py-20">
            <Loader2 className="w-8 h-8 text-[#00C9A7] animate-spin" />
          </div>
        ) : filteredUsers.length === 0 ? (
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            className="text-center py-20"
          >
            <div className="bg-white rounded-3xl shadow-lg p-12 max-w-md mx-auto border border-gray-200">
              <div className="w-20 h-20 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-6">
                <Users className="w-10 h-10 text-gray-400" />
              </div>
              <h3 className="text-2xl font-bold text-[#333333] mb-3">No users found</h3>
              <p className="text-[#6B7280] mb-6 leading-relaxed">
                No users match your current filters. Try adjusting your search criteria.
              </p>
              <Button
                onClick={() => {
                  setFilters({
                    roleType: "all",
                    schoolLevel: "all",
                    major: "",
                    hasCar: "all",
                    businessIndustry: "all",
                  });
                }}
                className="bg-[#00C9A7] hover:bg-[#00B396] rounded-xl px-6"
              >
                Clear All Filters
              </Button>
            </div>
          </motion.div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <AnimatePresence mode="popLayout">
              {filteredUsers.map((user, index) => (
                <BrowseUserCard key={user.id} user={user} index={index} />
              ))}
            </AnimatePresence>
          </div>
        )}
      </div>

      {/* Bottom Navigation */}
      <BottomNav />
    </div>
  );
}