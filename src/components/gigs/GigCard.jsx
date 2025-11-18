import React, { useState, useEffect } from "react";
import { base44 } from "@/api/base44Client";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useNavigate } from "react-router-dom";
import { createPageUrl } from "@/utils";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { 
  MapPin, 
  Clock, 
  DollarSign, 
  Calendar, 
  Building2, 
  Briefcase,
  ChevronDown,
  ChevronUp,
  MessageSquare
} from "lucide-react";
import { format } from "date-fns";
import { motion, AnimatePresence } from "framer-motion";
import { toast } from "sonner";

export default function GigCard({ gig, isExpanded, onToggleExpand }) {
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const [currentUser, setCurrentUser] = useState(null);
  
  useEffect(() => {
    const fetchUser = async () => {
      try {
        const user = await base44.auth.me();
        setCurrentUser(user);
      } catch (error) {
        console.error("Auth error:", error);
      }
    };
    fetchUser();
  }, []);
  
  const { data: posterUser } = useQuery({
    queryKey: ['user', gig.posted_by_email],
    queryFn: async () => {
      if (!gig.posted_by_email) return null;
      const users = await base44.entities.User.filter({ email: gig.posted_by_email });
      return users[0] || null;
    },
    enabled: !!gig.posted_by_email,
  });

  const { data: conversations = [] } = useQuery({
    queryKey: ['conversations', currentUser?.email],
    queryFn: async () => {
      if (!currentUser) return [];
      const allConvos = await base44.entities.Conversation.list('-last_timestamp');
      return allConvos.filter(c => c.participants?.includes(currentUser.email));
    },
    enabled: !!currentUser,
  });

  const { data: interests = [] } = useQuery({
    queryKey: ['interests', currentUser?.email, gig.id],
    queryFn: async () => {
      if (!currentUser) return [];
      const allInterests = await base44.entities.Interest.filter({
        interested_user_email: currentUser.email,
        target_gig_id: gig.id,
        is_active: true
      });
      return allInterests;
    },
    enabled: !!currentUser,
  });

  const hasExpressedInterest = interests.length > 0;

  const expressInterestMutation = useMutation({
    mutationFn: async () => {
      if (!currentUser) {
        throw new Error("User not authenticated");
      }

      if (hasExpressedInterest) {
        throw new Error("ALREADY_INTERESTED");
      }

      console.log("Creating interest record...");
      // Create Interest record
      const interest = await base44.entities.Interest.create({
        interested_user_email: String(currentUser.email),
        interested_user_name: String(currentUser.full_name || currentUser.name || "Anonymous"),
        target_gig_id: String(gig.id),
        creator_email: String(gig.posted_by_email),
        is_active: true
      });
      console.log("Interest created:", interest);

      console.log("Updating gig...");
      // Update gig's interested users array
      const interestedUsers = gig.interested_users || [];
      await base44.entities.Gig.update(gig.id, {
        interested_users: [...interestedUsers, String(currentUser.email)]
      });
      console.log("Gig updated");

      console.log("Creating notification...");
      // Create notification
      const notification = await base44.entities.Notification.create({
        recipient_email: String(gig.posted_by_email),
        source_type: "Gig",
        source_id: String(gig.id),
        title: "Someone is interested in your gig",
        body: `${currentUser.full_name || currentUser.name || "Someone"} is interested in your gig: ${gig.title}. Tap to view.`,
        is_read: false,
        action_user_email: String(currentUser.email),
        action_user_name: String(currentUser.full_name || currentUser.name || "Anonymous")
      });
      console.log("Notification created:", notification);

      return { interest, notification };
    },
    onSuccess: (data) => {
      console.log("Success! Data:", data);
      queryClient.invalidateQueries({ queryKey: ['gigs'] });
      queryClient.invalidateQueries({ queryKey: ['interests'] });
      queryClient.invalidateQueries({ queryKey: ['notifications'] });
      queryClient.invalidateQueries({ queryKey: ['unread-notifications-desktop'] });
      toast.success("Your interest has been sent to the gig creator.");
    },
    onError: (error) => {
      console.error("Interest mutation error:", error);
      if (error.message === "ALREADY_INTERESTED") {
        toast.info("You already expressed interest in this gig.");
      } else {
        toast.error(`Failed to send interest: ${error.message || "Please try again."}`);
      }
    },
  });

  const handleMessage = async (e) => {
    e.stopPropagation();
    
    if (!currentUser?.email || !gig.posted_by_email || typeof gig.posted_by_email !== 'string') {
      toast.error("Unable to start conversation");
      return;
    }

    if (currentUser.email === gig.posted_by_email) {
      toast.info("This is your own gig");
      return;
    }

    try {
      // Check if conversation already exists
      const existing = conversations.find(c => 
        c.participants.includes(gig.posted_by_email) && c.participants.includes(currentUser.email)
      );
      
      if (existing) {
        // Navigate to existing conversation
        navigate(`${createPageUrl("Messages")}?conversationId=${existing.id}&prefill=${encodeURIComponent(`Hi, I'm interested in your gig: ${gig.title}.`)}`);
      } else {
        // Create new conversation
        const newConvo = await base44.entities.Conversation.create({
          participants: [String(currentUser.email), String(gig.posted_by_email)],
          last_message: "",
          last_timestamp: new Date().toISOString(),
          unread_by: []
        });
        
        // Navigate to new conversation with prefill
        navigate(`${createPageUrl("Messages")}?conversationId=${newConvo.id}&prefill=${encodeURIComponent(`Hi, I'm interested in your gig: ${gig.title}.`)}`);
      }
    } catch (error) {
      console.error("Error creating conversation:", error);
      toast.error("Failed to start conversation");
    }
  };

  const handleViewProfile = (e) => {
    e.stopPropagation();
    if (posterUser?.id) {
      navigate(`${createPageUrl("Profile")}?userId=${posterUser.id}`);
    }
  };

  const handleInterest = (e) => {
    e.stopPropagation();
    
    if (!currentUser) {
      toast.error("Please wait while we load your profile");
      return;
    }
    
    if (!gig.posted_by_email) {
      toast.error("Gig poster information is missing");
      return;
    }
    
    if (currentUser.email === gig.posted_by_email) {
      toast.info("This is your own gig");
      return;
    }
    
    expressInterestMutation.mutate();
  };

  const handleCardClick = () => {
    onToggleExpand(gig.id);
  };

  const profilePhoto = posterUser?.mainProfilePhoto || posterUser?.profile_image;
  const expectedLength = gig.expected_length || gig.opportunity_type;
  const posterName = posterUser?.full_name || posterUser?.name || gig.posted_by_name || "Anonymous";
  const posterAge = posterUser?.age;

  const displaySummary = gig.summary || (gig.description?.length > 100 
    ? gig.description.substring(0, 100) + "..." 
    : gig.description);

  const shouldHideTimeCommitment = expectedLength === "One-time gig (1 day)" && gig.time_commitment === "One-time task";

  const revokeInterestMutation = useMutation({
    mutationFn: async () => {
      if (!currentUser || interests.length === 0) return;

      // Set interest as inactive
      await base44.entities.Interest.update(interests[0].id, {
        is_active: false
      });

      // Remove from gig's interested users array
      const interestedUsers = gig.interested_users || [];
      await base44.entities.Gig.update(gig.id, {
        interested_users: interestedUsers.filter(email => email !== currentUser.email)
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['gigs'] });
      queryClient.invalidateQueries({ queryKey: ['interests'] });
      toast.success("Interest revoked");
    },
  });

  return (
    <div className="bg-white rounded-xl shadow-[0_4px_12px_rgba(0,0,0,0.10)] hover:shadow-[0_8px_24px_rgba(0,0,0,0.15)] transition-all overflow-hidden">
      {/* CONDENSED VIEW */}
      <div 
        onClick={handleCardClick}
        className="p-6 cursor-pointer"
      >
        <div className="flex gap-4">
          {/* Left: Profile Picture + View Profile Link */}
          <div className="flex flex-col items-center gap-2 flex-shrink-0">
            {profilePhoto ? (
              <img
                src={profilePhoto}
                alt={posterName}
                className="w-10 h-10 sm:w-12 sm:h-12 rounded-full object-cover border-2 border-gray-200"
              />
            ) : (
              <div className="w-10 h-10 sm:w-12 sm:h-12 bg-gradient-to-br from-[#00C9A7] to-[#00B396] rounded-full flex items-center justify-center">
                <span className="text-base sm:text-lg font-bold text-white">
                  {posterName?.charAt(0).toUpperCase() || "?"}
                </span>
              </div>
            )}
            {!isExpanded && (
              <button
                onClick={handleViewProfile}
                className="text-[9px] sm:text-[10px] text-[#00C9A7] hover:text-[#00B396] font-medium hover:underline transition-colors"
              >
                View Profile
              </button>
            )}
          </div>

          {/* Center: Main Content */}
          <div className="flex-1 min-w-0">
            <div className="flex items-start justify-between gap-4 mb-2">
              <div className="flex-1 min-w-0">
                <h3 className="text-lg sm:text-xl font-bold text-[#333333] mb-1 line-clamp-2">
                  {gig.title}
                </h3>
                {!isExpanded && displaySummary && (
                  <p className="text-sm text-[#6B7280] mb-1 line-clamp-1">
                    {displaySummary}
                  </p>
                )}
                {!isExpanded && (
                  <p className="text-xs text-[#6B7280]">
                    Posted by {posterName}{posterAge ? `, ${posterAge}` : ""}
                  </p>
                )}
              </div>

              {/* Right: Interest Button (Desktop) */}
              {!isExpanded && (
                <div className="hidden sm:block flex-shrink-0">
                  {gig.active && (
                    <>
                      {hasExpressedInterest ? (
                        <Button
                          onClick={(e) => { e.stopPropagation(); revokeInterestMutation.mutate(); }}
                          disabled={revokeInterestMutation.isPending}
                          variant="outline"
                          className="text-red-600 hover:text-red-700"
                        >
                          Revoke Interest
                        </Button>
                      ) : (
                        <Button
                          onClick={handleInterest}
                          disabled={expressInterestMutation.isPending}
                          className="bg-[#00C9A7] hover:bg-[#00B396]"
                        >
                          I'm Interested
                        </Button>
                      )}
                    </>
                  )}
                </div>
              )}
            </div>

            {/* Tags/Badges Row */}
            {!isExpanded && (
              <div className="flex flex-wrap gap-2 mt-3">
                {gig.industry && (
                  <Badge variant="outline" className="text-xs">
                    {gig.industry}
                  </Badge>
                )}

                {gig.paymentType && (
                  <Badge variant="outline" className="text-xs gap-1">
                    <DollarSign className="w-3 h-3" />
                    {gig.paymentType}
                    {gig.paymentAmount && ` · $${gig.paymentAmount}`}
                  </Badge>
                )}

                {gig.location_type && (
                  <Badge 
                    variant="outline" 
                    className={`text-xs ${gig.location_type === "Remote" ? "bg-green-50 text-green-700 border-green-200" : ""}`}
                  >
                    {gig.location_type}
                  </Badge>
                )}

                {expectedLength && (
                  <Badge variant="outline" className="text-xs bg-purple-50 text-purple-700 border-purple-200">
                    {expectedLength}
                  </Badge>
                )}

                {gig.time_commitment && !shouldHideTimeCommitment && (
                  <Badge variant="outline" className="text-xs gap-1">
                    <Clock className="w-3 h-3" />
                    {gig.time_commitment}
                  </Badge>
                )}

                {gig.start_date && (
                  <Badge variant="outline" className="text-xs gap-1">
                    <Calendar className="w-3 h-3" />
                    Starts {format(new Date(gig.start_date), "MMM d")}
                  </Badge>
                )}

                {gig.company_type && (
                  <Badge variant="outline" className="text-xs">
                    {gig.company_type}
                  </Badge>
                )}
              </div>
            )}

            {/* Interest Button (Mobile) */}
            {!isExpanded && (
              <div className="sm:hidden mt-3">
                {gig.active && (
                  <>
                    {hasExpressedInterest ? (
                      <Button
                        onClick={(e) => { e.stopPropagation(); revokeInterestMutation.mutate(); }}
                        disabled={revokeInterestMutation.isPending}
                        variant="outline"
                        className="w-full text-red-600 hover:text-red-700"
                      >
                        Revoke Interest
                      </Button>
                    ) : (
                      <Button
                        onClick={handleInterest}
                        disabled={expressInterestMutation.isPending}
                        className="w-full bg-[#00C9A7] hover:bg-[#00B396]"
                      >
                        I'm Interested
                      </Button>
                    )}
                  </>
                )}
              </div>
            )}
          </div>
        </div>

        {/* Expand/Collapse Indicator */}
        <div className="flex items-center justify-center mt-4 text-[#6B7280]">
          {isExpanded ? (
            <ChevronUp className="w-5 h-5" />
          ) : (
            <ChevronDown className="w-5 h-5" />
          )}
        </div>
      </div>

      {/* EXPANDED VIEW */}
      <AnimatePresence>
        {isExpanded && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.25, ease: "easeInOut" }}
            className="overflow-hidden border-t border-gray-200"
          >
            <div className="p-6 space-y-6">
              {/* A. Poster Header */}
              <div className="flex items-start justify-between gap-4 pb-4 border-b border-gray-100">
                <div className="flex items-start gap-4">
                  {profilePhoto ? (
                    <img
                      src={profilePhoto}
                      alt={posterName}
                      className="w-14 h-14 sm:w-16 sm:h-16 rounded-full object-cover border-2 border-gray-200"
                    />
                  ) : (
                    <div className="w-14 h-14 sm:w-16 sm:h-16 bg-gradient-to-br from-[#00C9A7] to-[#00B396] rounded-full flex items-center justify-center">
                      <span className="text-2xl font-bold text-white">
                        {posterName?.charAt(0).toUpperCase() || "?"}
                      </span>
                    </div>
                  )}
                  <div>
                    <h4 className="text-lg font-bold text-[#333333]">
                      {posterName}{posterAge ? `, ${posterAge}` : ""}
                    </h4>
                    <p className="text-sm text-[#6B7280]">
                      Posted by {posterName}
                    </p>
                    {posterUser?.created_date && (
                      <p className="text-xs text-[#6B7280] mt-1">
                        Member since {format(new Date(posterUser.created_date), "yyyy")}
                      </p>
                    )}
                  </div>
                </div>
                <Button
                  variant="outline"
                  onClick={handleViewProfile}
                  className="flex-shrink-0"
                >
                  View Profile
                </Button>
              </div>

              {/* B. Description Section */}
              <div>
                <h5 className="text-sm font-semibold text-[#333333] mb-2">Description</h5>
                <p className="text-[#6B7280] whitespace-pre-wrap leading-relaxed max-h-64 overflow-y-auto">
                  {gig.description}
                </p>
              </div>

              {/* C. Detailed Gig Info Section */}
              <div>
                <h5 className="text-sm font-semibold text-[#333333] mb-3">Gig Details</h5>
                <div className="grid sm:grid-cols-2 gap-3">
                  {gig.industry && (
                    <div className="flex items-start gap-2">
                      <Briefcase className="w-4 h-4 text-[#00C9A7] mt-0.5 flex-shrink-0" />
                      <div className="flex-1 min-w-0">
                        <p className="text-xs text-[#6B7280]">Industry</p>
                        <p className="text-sm font-medium text-[#333333]">{gig.industry}</p>
                      </div>
                    </div>
                  )}

                  {gig.paymentType && (
                    <div className="flex items-start gap-2">
                      <DollarSign className="w-4 h-4 text-[#00C9A7] mt-0.5 flex-shrink-0" />
                      <div className="flex-1 min-w-0">
                        <p className="text-xs text-[#6B7280]">Payment Type</p>
                        <p className="text-sm font-medium text-[#333333]">{gig.paymentType}</p>
                      </div>
                    </div>
                  )}

                  {gig.paymentAmount && (
                    <div className="flex items-start gap-2">
                      <DollarSign className="w-4 h-4 text-[#00C9A7] mt-0.5 flex-shrink-0" />
                      <div className="flex-1 min-w-0">
                        <p className="text-xs text-[#6B7280]">Compensation</p>
                        <p className="text-sm font-medium text-[#333333]">${gig.paymentAmount}</p>
                      </div>
                    </div>
                  )}

                  {expectedLength && (
                    <div className="flex items-start gap-2">
                      <Clock className="w-4 h-4 text-[#00C9A7] mt-0.5 flex-shrink-0" />
                      <div className="flex-1 min-w-0">
                        <p className="text-xs text-[#6B7280]">Expected Length</p>
                        <p className="text-sm font-medium text-[#333333]">{expectedLength}</p>
                      </div>
                    </div>
                  )}

                  {gig.time_commitment && (
                    <div className="flex items-start gap-2">
                      <Clock className="w-4 h-4 text-[#00C9A7] mt-0.5 flex-shrink-0" />
                      <div className="flex-1 min-w-0">
                        <p className="text-xs text-[#6B7280]">Time Commitment</p>
                        <p className="text-sm font-medium text-[#333333]">{gig.time_commitment}</p>
                      </div>
                    </div>
                  )}

                  {gig.location_type && (
                    <div className="flex items-start gap-2">
                      <MapPin className="w-4 h-4 text-[#00C9A7] mt-0.5 flex-shrink-0" />
                      <div className="flex-1 min-w-0">
                        <p className="text-xs text-[#6B7280]">Location Type</p>
                        <p className="text-sm font-medium text-[#333333]">{gig.location_type}</p>
                      </div>
                    </div>
                  )}

                  {gig.location_address && (
                    <div className="flex items-start gap-2">
                      <MapPin className="w-4 h-4 text-[#00C9A7] mt-0.5 flex-shrink-0" />
                      <div className="flex-1 min-w-0">
                        <p className="text-xs text-[#6B7280]">Location</p>
                        <p className="text-sm font-medium text-[#333333]">{gig.location_address}</p>
                      </div>
                    </div>
                  )}

                  {gig.start_date && (
                    <div className="flex items-start gap-2">
                      <Calendar className="w-4 h-4 text-[#00C9A7] mt-0.5 flex-shrink-0" />
                      <div className="flex-1 min-w-0">
                        <p className="text-xs text-[#6B7280]">Start Date</p>
                        <p className="text-sm font-medium text-[#333333]">
                          {format(new Date(gig.start_date), "MMMM d, yyyy")}
                        </p>
                      </div>
                    </div>
                  )}

                  {gig.experience_level && (
                    <div className="flex items-start gap-2">
                      <Briefcase className="w-4 h-4 text-[#00C9A7] mt-0.5 flex-shrink-0" />
                      <div className="flex-1 min-w-0">
                        <p className="text-xs text-[#6B7280]">Experience Level</p>
                        <p className="text-sm font-medium text-[#333333]">{gig.experience_level}</p>
                      </div>
                    </div>
                  )}

                  {gig.company_type && (
                    <div className="flex items-start gap-2">
                      <Building2 className="w-4 h-4 text-[#00C9A7] mt-0.5 flex-shrink-0" />
                      <div className="flex-1 min-w-0">
                        <p className="text-xs text-[#6B7280]">Company Type</p>
                        <p className="text-sm font-medium text-[#333333]">{gig.company_type}</p>
                      </div>
                    </div>
                  )}

                  {gig.company_name && (
                    <div className="flex items-start gap-2">
                      <Building2 className="w-4 h-4 text-[#00C9A7] mt-0.5 flex-shrink-0" />
                      <div className="flex-1 min-w-0">
                        <p className="text-xs text-[#6B7280]">Company Name</p>
                        <p className="text-sm font-medium text-[#333333]">{gig.company_name}</p>
                      </div>
                    </div>
                  )}
                </div>
              </div>

              {/* D. Action Buttons Section */}
              {gig.active && (
                <div className="pt-4 border-t border-gray-100">
                  <div className="flex flex-col sm:flex-row gap-3">
                    {hasExpressedInterest ? (
                      <Button
                        onClick={(e) => { e.stopPropagation(); revokeInterestMutation.mutate(); }}
                        disabled={revokeInterestMutation.isPending}
                        variant="outline"
                        className="flex-1 sm:flex-none sm:min-w-[180px] text-base py-6 text-red-600 hover:text-red-700"
                      >
                        Revoke Interest
                      </Button>
                    ) : (
                      <Button
                        onClick={handleInterest}
                        disabled={expressInterestMutation.isPending}
                        className="flex-1 sm:flex-none sm:min-w-[180px] bg-[#00C9A7] hover:bg-[#00B396] text-base py-6"
                      >
                        I'm Interested
                      </Button>
                    )}
                    <Button
                      onClick={handleMessage}
                      variant="outline"
                      className="flex-1 sm:flex-none sm:min-w-[180px] text-base py-6 gap-2"
                    >
                      <MessageSquare className="w-4 h-4" />
                      Message
                    </Button>
                  </div>
                </div>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}