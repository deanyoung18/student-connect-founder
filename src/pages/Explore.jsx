import React from "react";
import { useNavigate } from "react-router-dom";
import { createPageUrl } from "@/utils";
import { Users, Briefcase } from "lucide-react";
import { motion } from "framer-motion";

export default function Explore() {
  const navigate = useNavigate();

  const options = [
    {
      id: "browse",
      label: "Browse People",
      icon: Users,
      path: createPageUrl("Home"),
      gradient: "from-[#00C9A7] to-[#00B396]",
    },
    {
      id: "gigs",
      label: "Gigs",
      icon: Briefcase,
      path: createPageUrl("Gigs"),
      gradient: "from-[#2979FF] to-[#00C9A7]",
    },
  ];

  return (
    <div className="min-h-screen bg-gradient-to-b from-gray-50 to-white pb-24 px-4">
      <div className="max-w-md mx-auto pt-12 pb-8">
        {/* Header Section */}
        <div className="text-center mb-10">
          <h1 className="text-4xl font-bold text-[#333333] mb-3 leading-tight">
            Explore Opportunities
          </h1>
          <p className="text-base text-[#6E7B85]">
            Discover people and gigs around you
          </p>
        </div>

        {/* Options Cards */}
        <div className="space-y-5">
          {options.map((option, index) => {
            const Icon = option.icon;
            return (
              <motion.div
                key={option.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.1, duration: 0.3 }}
                whileTap={{ scale: 0.97 }}
                onClick={() => navigate(option.path)}
                className="cursor-pointer"
              >
                <div className="bg-white rounded-[20px] shadow-[0_4px_16px_rgba(0,0,0,0.08)] hover:shadow-[0_6px_20px_rgba(0,0,0,0.12)] transition-all duration-300 overflow-hidden">
                  <div className="flex items-center gap-5 p-6">
                    <div className={`w-16 h-16 rounded-2xl bg-gradient-to-br ${option.gradient} flex items-center justify-center flex-shrink-0 shadow-lg`}>
                      <Icon className="w-8 h-8 text-white" strokeWidth={2.5} />
                    </div>
                    <div className="flex-1">
                      <h3 className="text-xl font-semibold text-[#333333] mb-0.5">
                        {option.label}
                      </h3>
                    </div>
                    <svg 
                      className="w-6 h-6 text-[#6E7B85] flex-shrink-0" 
                      fill="none" 
                      viewBox="0 0 24 24" 
                      stroke="currentColor"
                    >
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                    </svg>
                  </div>
                </div>
              </motion.div>
            );
          })}
        </div>
      </div>
    </div>
  );
}