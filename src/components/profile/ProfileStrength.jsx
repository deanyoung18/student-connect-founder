import React, { useState } from "react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Card, CardContent } from "@/components/ui/card";
import { Sparkles, TrendingUp } from "lucide-react";
import ProfileFeedbackModal from "./ProfileFeedbackModal";

export default function ProfileStrength({ userProfile, onRefresh }) {
  const [isFeedbackOpen, setIsFeedbackOpen] = useState(false);

  const score = userProfile?.profile_score || 0;
  const label = userProfile?.profile_score_label || "Needs Work";
  const completionPercent = userProfile?.profile_completion_percent || 0;

  const getLabelColor = (label) => {
    switch (label) {
      case "Excellent":
        return "bg-green-500 text-white border-green-600";
      case "Good":
        return "bg-blue-500 text-white border-blue-600";
      case "Fair":
        return "bg-yellow-500 text-white border-yellow-600";
      case "Needs Work":
        return "bg-red-500 text-white border-red-600";
      default:
        return "bg-gray-500 text-white border-gray-600";
    }
  };

  const getProgressColor = (score) => {
    if (score >= 85) return "bg-green-500";
    if (score >= 70) return "bg-blue-500";
    if (score >= 50) return "bg-yellow-500";
    return "bg-red-500";
  };

  return (
    <>
      <Card className="mb-6 border-2 border-[#00C9A7]/20 shadow-lg">
        <CardContent className="p-6">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-2">
              <TrendingUp className="w-5 h-5 text-[#00C9A7]" />
              <h3 className="text-lg font-semibold text-[#333333]">Profile Strength</h3>
            </div>
            <div className="flex items-center gap-3">
              <Badge className={`${getLabelColor(label)} text-sm px-3 py-1 font-semibold`}>
                {label}
              </Badge>
              <span className="text-2xl font-bold text-[#333333]">{score}/100</span>
            </div>
          </div>

          <div className="space-y-2">
            <div className="flex items-center justify-between text-sm text-[#6B7280]">
              <span>Profile Completion</span>
              <span className="font-semibold">{completionPercent}%</span>
            </div>
            <div className="relative">
              <Progress value={completionPercent} className="h-3" />
              <div
                className={`absolute top-0 left-0 h-3 rounded-full transition-all duration-500 ${getProgressColor(score)}`}
                style={{ width: `${completionPercent}%` }}
              />
            </div>
          </div>

          <Button
            onClick={() => setIsFeedbackOpen(true)}
            variant="outline"
            className="w-full mt-4 border-[#00C9A7] text-[#00C9A7] hover:bg-[#00C9A7] hover:text-white gap-2"
          >
            <Sparkles className="w-4 h-4" />
            Get Profile Feedback
          </Button>

          {userProfile?.profile_feedback_summary && (
            <div className="mt-4 p-3 bg-[#00C9A7]/5 border border-[#00C9A7]/20 rounded-lg">
              <p className="text-sm text-[#333333] italic">
                "{userProfile.profile_feedback_summary}"
              </p>
            </div>
          )}
        </CardContent>
      </Card>

      <ProfileFeedbackModal
        isOpen={isFeedbackOpen}
        onClose={() => setIsFeedbackOpen(false)}
        userProfile={userProfile}
        onRefresh={onRefresh}
      />
    </>
  );
}