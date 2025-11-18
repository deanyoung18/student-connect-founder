import React from "react";
import { motion } from "framer-motion";
import { Users, Rocket, Briefcase, Code, Building, Palette, TrendingUp, DollarSign } from "lucide-react";

const CATEGORIES = [
  { id: "all", label: "All People", icon: Users },
  { id: "founders", label: "Founders", icon: Rocket, roleFilter: "Founder" },
  { id: "students", label: "Students", icon: Users, roleFilter: "Student" },
  { id: "tech", label: "Tech", icon: Code, industryFilter: "Technology / Software / AI" },
  { id: "business", label: "Business", icon: Building },
  { id: "design", label: "Design", icon: Palette },
  { id: "marketing", label: "Marketing", icon: TrendingUp },
  { id: "ecommerce", label: "E-commerce", icon: DollarSign, industryFilter: "E-commerce" },
];

export default function CategoryTabs({ activeCategory, onCategoryChange }) {
  return (
    <div className="bg-white border-b border-gray-200 sticky top-0 z-40">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center gap-2 overflow-x-auto hide-scrollbar py-4">
          {CATEGORIES.map((category) => {
            const Icon = category.icon;
            const isActive = activeCategory === category.id;
            
            return (
              <button
                key={category.id}
                onClick={() => onCategoryChange(category)}
                className="relative flex items-center gap-2 px-4 py-2 rounded-full whitespace-nowrap transition-all duration-200 flex-shrink-0"
                style={{
                  backgroundColor: isActive ? "#00C9A7" : "#F3F4F6",
                  color: isActive ? "white" : "#6B7280",
                }}
              >
                <Icon className="w-4 h-4" />
                <span className="font-medium text-sm">{category.label}</span>
                
                {isActive && (
                  <motion.div
                    layoutId="activeTab"
                    className="absolute inset-0 bg-[#00C9A7] rounded-full -z-10"
                    transition={{ type: "spring", bounce: 0.2, duration: 0.6 }}
                  />
                )}
              </button>
            );
          })}
        </div>
      </div>

      <style>{`
        .hide-scrollbar::-webkit-scrollbar {
          display: none;
        }
        .hide-scrollbar {
          -ms-overflow-style: none;
          scrollbar-width: none;
        }
      `}</style>
    </div>
  );
}