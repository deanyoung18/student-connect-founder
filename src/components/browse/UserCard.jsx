import React from "react";
import { useNavigate } from "react-router-dom";
import { createPageUrl } from "@/utils";
import { MapPin, Briefcase, GraduationCap, Car, BadgeCheck } from "lucide-react";
import { Badge } from "@/components/ui/badge";

export default function UserCard({ user }) {
  const navigate = useNavigate();

  const getRoleBadgeColor = (role) => {
    if (role === "Founder") return "bg-purple-100 text-purple-800 border-purple-200";
    if (role === "Student") return "bg-blue-100 text-blue-800 border-blue-200";
    return "bg-[#00C9A7]/10 text-[#00C9A7] border-[#00C9A7]/30";
  };

  return (
    <div
      onClick={() => navigate(`${createPageUrl("Profile")}?userId=${user.id}`)}
      className="bg-white rounded-xl shadow-[0_4px_12px_rgba(0,0,0,0.10)] p-6 hover:shadow-[0_8px_24px_rgba(0,0,0,0.15)] transition-all duration-300 cursor-pointer group"
    >
      <div className="flex items-start gap-4">
        {/* Profile Image */}
        <div className="flex-shrink-0">
          {user.profile_image ? (
            <img
              src={user.profile_image}
              alt={user.name}
              className="w-20 h-20 rounded-full object-cover border-2 border-[#00C9A7]/20"
            />
          ) : (
            <div className="w-20 h-20 rounded-full bg-gradient-to-br from-[#00C9A7] to-[#00B396] flex items-center justify-center">
              <span className="text-2xl font-semibold text-white">
                {user.name?.charAt(0).toUpperCase()}
              </span>
            </div>
          )}
        </div>

        {/* User Info */}
        <div className="flex-1 min-w-0">
          <div className="flex items-start justify-between gap-2">
            <div>
              <h3 className="text-xl font-bold text-[#333333] group-hover:text-[#00C9A7] transition-colors flex items-center gap-2">
                {user.name}
                {(user.verified_student || user.verified_founder) && (
                  <BadgeCheck className="w-5 h-5 text-[#00C9A7] fill-[#00C9A7]/20" />
                )}
              </h3>
              <p className="text-sm text-[#6B7280] mt-1">
                {user.age} • {user.location}
              </p>
            </div>
          </div>

          {/* Badges and Details */}
          <div className="flex flex-wrap gap-2 mt-3">
            <Badge className={`${getRoleBadgeColor(user.role_type)} border font-medium`}>
              {user.role_type}
            </Badge>
            
            {user.school_level && (
              <Badge variant="outline" className="gap-1">
                <GraduationCap className="w-3 h-3" />
                {user.school_level}
              </Badge>
            )}

            {user.business_industry && (user.role_type === "Founder" || user.role_type === "Both") && (
              <Badge variant="outline" className="gap-1">
                <Briefcase className="w-3 h-3" />
                {user.business_industry}
              </Badge>
            )}

            {user.has_car && (user.role_type === "Student" || user.role_type === "Both") && (
              <Badge variant="outline" className="gap-1 bg-green-50 text-green-700 border-green-200">
                <Car className="w-3 h-3" />
                Has Car
              </Badge>
            )}
          </div>

          {/* Business Name or Major */}
          {user.business_name && (user.role_type === "Founder" || user.role_type === "Both") && (
            <p className="text-sm text-[#333333] mt-3 font-medium">
              🚀 {user.business_name}
            </p>
          )}

          {user.major && (
            <p className="text-sm text-[#6B7280] mt-2">
              Major: {user.major}
            </p>
          )}

          {/* Skills Preview */}
          {user.skills && user.skills.length > 0 && (
            <div className="flex flex-wrap gap-1 mt-3">
              {user.skills.slice(0, 3).map((skill, idx) => (
                <span
                  key={idx}
                  className="px-2 py-1 text-xs bg-gray-100 text-gray-700 rounded-md"
                >
                  {skill}
                </span>
              ))}
              {user.skills.length > 3 && (
                <span className="px-2 py-1 text-xs text-[#6B7280]">
                  +{user.skills.length - 3} more
                </span>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}