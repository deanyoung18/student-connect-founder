import React from "react";
import { useNavigate } from "react-router-dom";
import { createPageUrl } from "@/utils";
import { ChevronRight, Car, BadgeCheck } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { motion } from "framer-motion";

export default function MobileUserCard({ user, index }) {
  const navigate = useNavigate();

  const getRoleBadgeColor = (role) => {
    if (role === "Founder") return "bg-purple-100 text-purple-800 border-purple-200";
    if (role === "Student") return "bg-blue-100 text-blue-800 border-blue-200";
    return "bg-[#00C9A7]/10 text-[#00C9A7] border-[#00C9A7]/30";
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: index * 0.05, duration: 0.3 }}
      onClick={() => navigate(`${createPageUrl("Profile")}?userId=${user.id}`)}
      className="bg-white border-b border-gray-100 active:bg-gray-50 transition-colors"
      style={{ minHeight: "44px" }}
    >
      <div className="p-4 flex items-center gap-3">
        {/* Avatar */}
        <div className="flex-shrink-0">
          {user.profile_image ? (
            <img
              src={user.profile_image}
              alt={user.name}
              className="w-14 h-14 rounded-full object-cover border-2 border-[#00C9A7]/20"
            />
          ) : (
            <div className="w-14 h-14 rounded-full bg-gradient-to-br from-[#00C9A7] to-[#00B396] flex items-center justify-center">
              <span className="text-xl font-semibold text-white">
                {user.name?.charAt(0).toUpperCase()}
              </span>
            </div>
          )}
        </div>

        {/* User Info */}
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-1 mb-1">
            <h3 className="text-base font-bold text-[#333333] truncate">
              {user.name}
            </h3>
            {(user.verified_student || user.verified_founder) && (
              <BadgeCheck className="w-4 h-4 text-[#00C9A7] flex-shrink-0 fill-[#00C9A7]/20" />
            )}
          </div>
          
          <p className="text-sm text-[#6B7280] mb-2">
            {user.age} • {user.location}
          </p>

          <div className="flex flex-wrap gap-1.5">
            <Badge className={`${getRoleBadgeColor(user.role_type)} border text-xs px-2 py-0.5`}>
              {user.role_type}
            </Badge>
            
            {user.has_car && (user.role_type === "Student" || user.role_type === "Both") && (
              <Badge variant="outline" className="gap-1 bg-green-50 text-green-700 border-green-200 text-xs px-2 py-0.5">
                <Car className="w-3 h-3" />
                Car
              </Badge>
            )}

            {user.business_name && (user.role_type === "Founder" || user.role_type === "Both") && (
              <span className="text-xs text-[#6B7280] truncate">
                🚀 {user.business_name}
              </span>
            )}
          </div>
        </div>

        {/* Arrow */}
        <ChevronRight className="w-5 h-5 text-[#6B7280] flex-shrink-0" />
      </div>
    </motion.div>
  );
}