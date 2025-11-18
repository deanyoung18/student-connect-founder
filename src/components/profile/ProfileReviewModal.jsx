import React from "react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { CheckCircle } from "lucide-react";

export default function ProfileReviewModal({ isOpen, onClose, userProfile }) {
  const score = userProfile?.profile_score || 0;
  const label = userProfile?.profile_rating_label || "Needs Work";
  const summary = userProfile?.profile_feedback_summary || "";
  const feedbackPoints = userProfile?.profile_feedback_points || [];

  const getLabelColor = (label) => {
    switch (label) {
      case "Excellent":
        return "bg-green-500 text-white";
      case "Good":
        return "bg-blue-500 text-white";
      case "Fair":
        return "bg-yellow-500 text-white";
      case "Needs Work":
        return "bg-red-500 text-white";
      default:
        return "bg-gray-500 text-white";
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-2xl max-h-[80vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="text-2xl font-bold">Your AI Profile Review</DialogTitle>
        </DialogHeader>

        <div className="space-y-6 py-4">
          {/* Score & Label */}
          <div className="flex items-center gap-4 p-4 bg-gray-50 rounded-lg">
            <div className="text-center">
              <div className="text-4xl font-bold text-[#333333]">{score}</div>
              <div className="text-sm text-[#6B7280]">out of 100</div>
            </div>
            <div className="flex-1">
              <Badge className={`${getLabelColor(label)} text-lg px-4 py-2`}>
                {label}
              </Badge>
            </div>
          </div>

          {/* Summary */}
          {summary && (
            <div className="p-4 bg-[#00C9A7]/10 border-l-4 border-[#00C9A7] rounded-r-lg">
              <p className="text-[#333333] leading-relaxed">{summary}</p>
            </div>
          )}

          {/* Feedback Points */}
          {feedbackPoints.length > 0 && (
            <div>
              <h4 className="font-semibold text-[#333333] mb-3 flex items-center gap-2">
                <CheckCircle className="w-5 h-5 text-[#00C9A7]" />
                Suggestions to Improve Your Profile
              </h4>
              <ul className="space-y-3">
                {feedbackPoints.map((point, idx) => (
                  <li key={idx} className="flex items-start gap-3 p-3 bg-gray-50 rounded-lg">
                    <span className="flex-shrink-0 w-6 h-6 bg-[#00C9A7] text-white rounded-full flex items-center justify-center text-sm font-semibold">
                      {idx + 1}
                    </span>
                    <span className="text-[#333333] leading-relaxed">{point}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}

          {/* Close Button */}
          <div className="pt-4 border-t">
            <Button
              onClick={onClose}
              className="w-full bg-[#00C9A7] hover:bg-[#00B396]"
            >
              Close Review
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}