
import React from "react";
import { useNavigate } from "react-router-dom";
import { createPageUrl } from "@/utils";
import { MapPin, GraduationCap, Car, Briefcase, BadgeCheck } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { motion } from "framer-motion";

export default function BrowseUserCard({ user, index }) {
  const navigate = useNavigate();

  const handleViewProfile = () => {
    navigate(`${createPageUrl("Profile")}?userId=${user.id}`);
  };

  const getInitials = (name) => {
    if (!name) return "?";
    const parts = name.split(" ");
    if (parts.length >= 2) {
      return `${parts[0][0]}${parts[1][0]}`.toUpperCase();
    }
    return name.charAt(0).toUpperCase();
  };

  const getRoleBadgeColor = (role) => {
    if (role === "Founder") return "bg-purple-100 text-purple-800 border-purple-200";
    if (role === "Student") return "bg-blue-100 text-blue-800 border-blue-200";
    return "bg-[#00C9A7]/10 text-[#00C9A7] border-[#00C9A7]/30";
  };

  const truncateBio = (text, maxLength = 120) => {
    if (!text) return "";
    if (text.length <= maxLength) return text;
    return text.substring(0, maxLength).trim() + "...";
  };

  const profilePhoto = user.mainProfilePhoto || user.profile_image;

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -20 }}
      transition={{ duration: 0.3, delay: index * 0.05 }}
    >
      <Card className="hover:shadow-[0_8px_24px_rgba(0,0,0,0.12)] transition-all duration-300 border border-gray-200 bg-white h-full flex flex-col">
        <CardHeader className="pb-4">
          <div className="flex items-start gap-4">
            {/* Profile Image */}
            {profilePhoto ? (
              <img
                src={profilePhoto}
                alt={user.name}
                className="w-20 h-20 rounded-full object-cover border-2 border-[#00C9A7]/30 flex-shrink-0"
              />
            ) : (
              <div className="w-20 h-20 rounded-full bg-gradient-to-br from-[#00C9A7] to-[#00B396] flex items-center justify-center flex-shrink-0">
                <span className="text-2xl font-bold text-white">
                  {getInitials(user.name)}
                </span>
              </div>
            )}

            {/* User Info */}
            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-2 mb-1">
                <h3 className="text-xl font-bold text-[#333333] truncate">
                  {user.name}
                </h3>
                {(user.verified_student || user.verified_founder) && (
                  <BadgeCheck className="w-5 h-5 text-[#00C9A7] flex-shrink-0 fill-[#00C9A7]/20" />
                )}
              </div>

              <div className="flex items-center gap-2 text-sm text-[#6B7280] mb-2">
                {user.age && <span>{user.age}</span>}
                {user.age && user.location && <span>•</span>}
                {user.location && (
                  <div className="flex items-center gap-1">
                    <MapPin className="w-3 h-3" />
                    <span className="truncate">{user.location}</span>
                  </div>
                )}
              </div>

              <Badge className={`${getRoleBadgeColor(user.role_type)} border text-xs`}>
                {user.role_type}
              </Badge>
            </div>
          </div>
        </CardHeader>

        <CardContent className="space-y-4 flex-grow flex flex-col">
          {/* Education / Business Info */}
          <div className="space-y-2">
            {user.school_level && (
              <div className="flex items-center gap-2 text-sm text-[#6B7280]">
                <GraduationCap className="w-4 h-4 text-[#00C9A7] flex-shrink-0" />
                <span>{user.school_level}</span>
                {user.major && <span className="truncate">• {user.major}</span>}
              </div>
            )}

            {user.has_car && (user.role_type === "Student" || user.role_type === "Both") && (
              <div className="flex items-center gap-2 text-sm text-green-700">
                <Car className="w-4 h-4 flex-shrink-0" />
                <span>Has a car</span>
              </div>
            )}

            {user.business_industry && (user.role_type === "Founder" || user.role_type === "Both") && (
              <div className="flex items-center gap-2 text-sm text-[#6B7280]">
                <Briefcase className="w-4 h-4 text-[#00C9A7] flex-shrink-0" />
                <span className="truncate">{user.business_industry}</span>
                {user.business_name && <span className="truncate">• {user.business_name}</span>}
              </div>
            )}
          </div>

          {/* Bio Preview */}
          {user.extra_details && (
            <p className="text-sm text-[#6B7280] leading-relaxed line-clamp-3">
              {truncateBio(user.extra_details)}
            </p>
          )}

          {/* Skills */}
          {user.skills && user.skills.length > 0 && (
            <div className="flex flex-wrap gap-2 mt-auto pt-2">
              {user.skills.slice(0, 3).map((skill, idx) => (
                <Badge key={idx} variant="outline" className="text-xs">
                  {skill}
                </Badge>
              ))}
              {user.skills.length > 3 && (
                <Badge variant="outline" className="text-xs text-[#6B7280]">
                  +{user.skills.length - 3} more
                </Badge>
              )}
            </div>
          )}

          {/* View Profile Button */}
          <Button
            onClick={handleViewProfile}
            className="w-full bg-[#00C9A7] hover:bg-[#00B396] text-white font-semibold mt-4"
          >
            View Profile
          </Button>
        </CardContent>
      </Card>
    </motion.div>
  );
}
