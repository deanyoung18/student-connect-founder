import React from "react";
import { useNavigate } from "react-router-dom";
import { createPageUrl } from "@/utils";
import { Sparkles, ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";

export default function SuggestedMatches({ currentUser, allUsers }) {
  const navigate = useNavigate();

  const getSuggestedMatches = () => {
    if (!currentUser || !allUsers || allUsers.length === 0) return [];

    // Filter out current user
    const otherUsers = allUsers.filter(u => u.id !== currentUser.id);

    // Calculate match score for each user
    const scoredUsers = otherUsers.map(user => {
      let score = 0;
      
      // Complementary role types (Founder + Student)
      if (
        (currentUser.role_type === "Founder" && (user.role_type === "Student" || user.role_type === "Both")) ||
        (currentUser.role_type === "Student" && (user.role_type === "Founder" || user.role_type === "Both")) ||
        (currentUser.role_type === "Both")
      ) {
        score += 5;
      }

      // Same school level
      if (currentUser.school_level === user.school_level) {
        score += 3;
      }

      // Similar age (within 3 years)
      if (Math.abs(currentUser.age - user.age) <= 3) {
        score += 2;
      }

      // Same location
      if (currentUser.location === user.location) {
        score += 4;
      }

      // Same or related industry
      if (currentUser.business_industry && user.business_industry === currentUser.business_industry) {
        score += 3;
      }

      // Matching skills
      if (currentUser.skills && user.skills) {
        const matchingSkills = currentUser.skills.filter(skill => 
          user.skills.includes(skill)
        );
        score += matchingSkills.length * 2;
      }

      return { user, score };
    });

    // Sort by score and return top 3
    return scoredUsers
      .sort((a, b) => b.score - a.score)
      .slice(0, 3)
      .filter(item => item.score > 0)
      .map(item => item.user);
  };

  const matches = getSuggestedMatches();

  if (matches.length === 0) return null;

  return (
    <div className="bg-gradient-to-br from-[#00C9A7]/5 to-purple-50 rounded-xl p-6 mb-8">
      <div className="flex items-center gap-2 mb-4">
        <Sparkles className="w-5 h-5 text-[#00C9A7]" />
        <h2 className="text-xl font-bold text-[#333333]">Suggested Matches</h2>
      </div>
      <p className="text-sm text-[#6B7280] mb-4">
        Based on your profile, you might connect well with these users
      </p>
      
      <div className="space-y-3">
        {matches.map((user) => (
          <div
            key={user.id}
            className="bg-white rounded-lg p-4 shadow-sm hover:shadow-md transition-all cursor-pointer group"
            onClick={() => navigate(`${createPageUrl("Profile")}?userId=${user.id}`)}
          >
            <div className="flex items-center gap-3">
              {user.profile_image ? (
                <img
                  src={user.profile_image}
                  alt={user.name}
                  className="w-12 h-12 rounded-full object-cover"
                />
              ) : (
                <div className="w-12 h-12 rounded-full bg-gradient-to-br from-[#00C9A7] to-[#00B396] flex items-center justify-center">
                  <span className="text-lg font-semibold text-white">
                    {user.name?.charAt(0).toUpperCase()}
                  </span>
                </div>
              )}
              
              <div className="flex-1 min-w-0">
                <h3 className="font-semibold text-[#333333] group-hover:text-[#00C9A7] transition-colors">
                  {user.name}
                </h3>
                <p className="text-sm text-[#6B7280]">
                  {user.role_type} • {user.location}
                </p>
              </div>

              <ArrowRight className="w-5 h-5 text-[#6B7280] group-hover:text-[#00C9A7] group-hover:translate-x-1 transition-all" />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}