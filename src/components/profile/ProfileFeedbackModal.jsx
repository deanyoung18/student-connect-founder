import React, { useState } from "react";
import { base44 } from "@/api/base44Client";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Loader2, CheckCircle, AlertCircle, Lightbulb } from "lucide-react";
import { toast } from "sonner";

export default function ProfileFeedbackModal({ isOpen, onClose, userProfile, onRefresh }) {
  const [isGenerating, setIsGenerating] = useState(false);

  const feedbackPoints = userProfile?.profile_feedback_points || [];
  const summary = userProfile?.profile_feedback_summary || "";

  const generateFeedback = async () => {
    setIsGenerating(true);
    try {
      // Prepare profile data for AI analysis
      const profileData = {
        name: userProfile?.name || "Not provided",
        profile_image: userProfile?.profile_image ? "Yes" : "No",
        age: userProfile?.age || "Not provided",
        location: userProfile?.location || "Not provided",
        role_type: userProfile?.role_type || "Not provided",
        bio: userProfile?.extra_details || "Not provided",
        skills: userProfile?.skills?.length > 0 ? userProfile.skills.join(", ") : "None",
        school_level: userProfile?.school_level || "Not provided",
        major: userProfile?.major || "Not provided",
        business_name: userProfile?.business_name || "Not provided",
        has_external_links: !!(userProfile?.linkedin_url || userProfile?.portfolio_url || userProfile?.website_url || userProfile?.instagram_url),
        profile_score: userProfile?.profile_score || 0,
      };

      const prompt = `You are a professional profile coach. Analyze this user profile and provide constructive, actionable feedback.

Profile Details:
- Name: ${profileData.name}
- Has Profile Photo: ${profileData.profile_image}
- Age: ${profileData.age}
- Location: ${profileData.location}
- Role Type: ${profileData.role_type}
- Bio/About: ${profileData.bio}
- Skills: ${profileData.skills}
- Education Level: ${profileData.school_level}
- Major: ${profileData.major}
- Business: ${profileData.business_name}
- Has External Links: ${profileData.has_external_links}
- Current Score: ${profileData.profile_score}/100

Provide:
1. A single encouraging summary sentence about their profile (positive tone, actionable)
2. 3-6 specific bullet point suggestions for improvement (each one short sentence, actionable, helpful)

Focus on what's missing or could be improved. Be specific but encouraging. Don't mention things they already have.`;

      const response = await base44.integrations.Core.InvokeLLM({
        prompt: prompt,
        response_json_schema: {
          type: "object",
          properties: {
            summary: {
              type: "string",
              description: "One encouraging sentence summarizing their profile strength"
            },
            feedback_points: {
              type: "array",
              items: { type: "string" },
              description: "3-6 specific actionable suggestions for improvement"
            }
          },
          required: ["summary", "feedback_points"]
        }
      });

      // Update user profile with new feedback
      await base44.entities.User.update(userProfile.id, {
        profile_feedback_summary: response.summary,
        profile_feedback_points: response.feedback_points,
        profile_last_evaluated: new Date().toISOString()
      });

      toast.success("Feedback generated successfully!");
      if (onRefresh) onRefresh();

    } catch (error) {
      console.error("Error generating feedback:", error);
      toast.error("Could not generate feedback. Please try again.");
    }
    setIsGenerating(false);
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-2xl max-h-[80vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2 text-2xl">
            <Lightbulb className="w-6 h-6 text-[#00C9A7]" />
            Profile Improvement Suggestions
          </DialogTitle>
          <DialogDescription>
            Get AI-powered insights to strengthen your profile and stand out
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-6 py-4">
          {isGenerating ? (
            <div className="flex flex-col items-center justify-center py-12">
              <Loader2 className="w-12 h-12 text-[#00C9A7] animate-spin mb-4" />
              <p className="text-[#6B7280]">Analyzing your profile...</p>
            </div>
          ) : feedbackPoints.length === 0 ? (
            <div className="text-center py-8">
              <AlertCircle className="w-16 h-16 text-[#6B7280] mx-auto mb-4 opacity-50" />
              <p className="text-[#6B7280] mb-4">
                No feedback available yet. Generate personalized suggestions based on your current profile.
              </p>
              <Button
                onClick={generateFeedback}
                className="bg-[#00C9A7] hover:bg-[#00B396]"
              >
                <Lightbulb className="w-4 h-4 mr-2" />
                Generate Feedback
              </Button>
            </div>
          ) : (
            <>
              {/* Summary */}
              {summary && (
                <div className="p-4 bg-[#00C9A7]/10 border-l-4 border-[#00C9A7] rounded-r-lg">
                  <p className="text-[#333333] font-medium italic">"{summary}"</p>
                </div>
              )}

              {/* Feedback Points */}
              <div>
                <h4 className="font-semibold text-[#333333] mb-3 flex items-center gap-2">
                  <CheckCircle className="w-5 h-5 text-[#00C9A7]" />
                  Action Items
                </h4>
                <ul className="space-y-3">
                  {feedbackPoints.map((point, idx) => (
                    <li key={idx} className="flex items-start gap-3 p-3 bg-gray-50 rounded-lg hover:bg-gray-100 transition-colors">
                      <span className="flex-shrink-0 w-6 h-6 bg-[#00C9A7] text-white rounded-full flex items-center justify-center text-sm font-semibold">
                        {idx + 1}
                      </span>
                      <span className="text-[#333333] text-sm leading-relaxed">{point}</span>
                    </li>
                  ))}
                </ul>
              </div>

              {/* Refresh Button */}
              <div className="pt-4 border-t">
                <Button
                  onClick={generateFeedback}
                  variant="outline"
                  className="w-full border-[#00C9A7] text-[#00C9A7] hover:bg-[#00C9A7] hover:text-white"
                  disabled={isGenerating}
                >
                  <Lightbulb className="w-4 h-4 mr-2" />
                  Refresh Feedback
                </Button>
              </div>
            </>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
}