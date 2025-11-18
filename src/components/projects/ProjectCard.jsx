import React, { useState, useEffect, useRef } from "react";
import { base44 } from "@/api/base44Client";
import { useMutation, useQueryClient, useQuery } from "@tanstack/react-query";
import { useNavigate } from "react-router-dom";
import { createPageUrl } from "@/utils";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Heart, Bookmark, MessageCircle, Share2, Eye, Users, Volume2, VolumeX, Play, Pause, X, Send } from "lucide-react";
import { toast } from "sonner";
import { motion, AnimatePresence } from "framer-motion";

export default function ProjectCard({ project, currentUser, isActive, onOverlayChange }) {
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const [showDescriptionPanel, setShowDescriptionPanel] = useState(false);
  const [showCommentsPanel, setShowCommentsPanel] = useState(false);
  const [commentText, setCommentText] = useState("");
  const [isMuted, setIsMuted] = useState(true);
  const [isPlaying, setIsPlaying] = useState(false);
  const [showPlayIcon, setShowPlayIcon] = useState(false);
  const videoRef = useRef(null);
  const hasTrackedView = useRef(false);

  const isLiked = project.likes?.includes(currentUser.email);
  const isSaved = project.saves?.includes(currentUser.email);
  const likeCount = project.likes?.length || 0;

  const isVideo = project.cover_media && (
    project.cover_media.match(/\.(mp4|mov|webm|m4v)(\?|$)/i) ||
    project.cover_media.includes('video')
  );

  const { data: comments = [] } = useQuery({
    queryKey: ['comments', project.id],
    queryFn: async () => {
      const allComments = await base44.entities.Comment.list('-created_date');
      return allComments.filter(c => c.project_id === project.id);
    },
    enabled: isActive,
  });

  useEffect(() => {
    const isAnyOverlayOpen = showDescriptionPanel || showCommentsPanel;
    onOverlayChange?.(isAnyOverlayOpen);
  }, [showDescriptionPanel, showCommentsPanel, onOverlayChange]);

  useEffect(() => {
    if (!isActive) {
      setShowDescriptionPanel(false);
      setShowCommentsPanel(false);
      setCommentText("");
    }
  }, [isActive]);

  useEffect(() => {
    if (isActive && project.id && currentUser && !hasTrackedView.current) {
      const trackView = async () => {
        try {
          const isOwner = currentUser.email === project.founder_email;
          const alreadyViewed = project.viewed_by_users?.includes(currentUser.email);

          if (!isOwner && !alreadyViewed) {
            await base44.entities.Project.update(project.id, {
              views: (project.views || 0) + 1,
              viewed_by_users: [...(project.viewed_by_users || []), currentUser.email]
            });
            queryClient.invalidateQueries(['projects']);
            hasTrackedView.current = true;
          }
        } catch (error) {
          console.error("Error tracking view:", error);
        }
      };
      trackView();
    }
  }, [isActive, project.id, currentUser, project.founder_email, project.viewed_by_users, queryClient]);

  useEffect(() => {
    if (videoRef.current) {
      if (isActive) {
        videoRef.current.currentTime = 0;
        videoRef.current.play().then(() => {
          setIsPlaying(true);
        }).catch(err => console.log("Autoplay prevented:", err));
      } else {
        videoRef.current.pause();
        videoRef.current.currentTime = 0;
        setIsPlaying(false);
      }
    }
  }, [isActive]);

  useEffect(() => {
    hasTrackedView.current = false;
  }, [project.id]);

  const toggleLikeMutation = useMutation({
    mutationFn: async () => {
      const newLikes = isLiked
        ? project.likes.filter(email => email !== currentUser.email)
        : [...(project.likes || []), currentUser.email];
      
      await base44.entities.Project.update(project.id, { likes: newLikes });
    },
    onSuccess: () => {
      queryClient.invalidateQueries(['projects']);
    },
  });

  const toggleSaveMutation = useMutation({
    mutationFn: async () => {
      const newSaves = isSaved
        ? project.saves.filter(email => email !== currentUser.email)
        : [...(project.saves || []), currentUser.email];
      
      await base44.entities.Project.update(project.id, { saves: newSaves });
    },
    onSuccess: () => {
      queryClient.invalidateQueries(['projects']);
      toast.success(isSaved ? "Removed from saved" : "Saved!");
    },
  });

  const postCommentMutation = useMutation({
    mutationFn: async (text) => {
      await base44.entities.Comment.create({
        project_id: project.id,
        user_email: currentUser.email,
        user_name: currentUser.full_name,
        comment_text: text,
        timestamp: new Date().toISOString()
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries(['comments', project.id]);
      setCommentText("");
      toast.success("Comment posted!");
    },
  });

  const handlePostComment = () => {
    if (commentText.trim()) {
      postCommentMutation.mutate(commentText);
    }
  };

  const handleMessageFounder = async () => {
    if (!currentUser?.email || !project.founder_email || typeof project.founder_email !== 'string') {
      toast.error("Unable to start conversation");
      return;
    }

    if (currentUser.email === project.founder_email) {
      toast.info("This is your own project");
      return;
    }

    try {
      const { data: conversations = [] } = await queryClient.fetchQuery({
        queryKey: ['conversations', currentUser.email],
        queryFn: async () => {
          const allConvos = await base44.entities.Conversation.list('-last_timestamp');
          return allConvos.filter(c => c.participants?.includes(currentUser.email));
        },
      });

      const existing = conversations.find(c => 
        c.participants.includes(project.founder_email) && c.participants.includes(currentUser.email)
      );
      
      if (existing) {
        navigate(`${createPageUrl("Messages")}?conversationId=${existing.id}&prefill=${encodeURIComponent(`Hi, I'm interested in your project: ${project.title || "your project"}.`)}`);
      } else {
        const newConvo = await base44.entities.Conversation.create({
          participants: [String(currentUser.email), String(project.founder_email)],
          last_message: "",
          last_timestamp: new Date().toISOString(),
          unread_by: []
        });
        
        navigate(`${createPageUrl("Messages")}?conversationId=${newConvo.id}&prefill=${encodeURIComponent(`Hi, I'm interested in your project: ${project.title || "your project"}.`)}`);
      }
    } catch (error) {
      console.error("Error creating conversation:", error);
      toast.error("Failed to start conversation");
    }
  };

  const handleShare = () => {
    if (navigator.share) {
      navigator.share({
        title: project.founder_name || "Check out this project",
        text: project.one_sentence_pitch,
      });
    } else {
      toast.success("Link copied to clipboard!");
    }
  };

  const togglePlayPause = () => {
    if (videoRef.current) {
      if (isPlaying) {
        videoRef.current.pause();
        setIsPlaying(false);
      } else {
        videoRef.current.play();
        setIsPlaying(true);
      }
      setShowPlayIcon(true);
      setTimeout(() => setShowPlayIcon(false), 800);
    }
  };

  const toggleMute = () => {
    if (videoRef.current) {
      videoRef.current.muted = !isMuted;
      setIsMuted(!isMuted);
    }
  };

  const formatTimestamp = (timestamp) => {
    const date = new Date(timestamp);
    const now = new Date();
    const diff = now - date;
    const hours = Math.floor(diff / (1000 * 60 * 60));
    const days = Math.floor(hours / 24);
    
    if (days > 0) return `${days}d ago`;
    if (hours > 0) return `${hours}h ago`;
    return 'Just now';
  };

  return (
    <div className="relative h-full w-full bg-black text-white">
      {/* Full-Screen Video/Image */}
      <div className="absolute inset-0">
        {isVideo ? (
          <div className="relative w-full h-full">
            <video
              ref={videoRef}
              src={project.cover_media}
              className="w-full h-full object-cover"
              loop
              muted={isMuted}
              playsInline
              preload="metadata"
              onPlay={() => setIsPlaying(true)}
              onPause={() => setIsPlaying(false)}
              onClick={togglePlayPause}
            />
            
            {showPlayIcon && (
              <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
                <div className="bg-black/50 rounded-full p-6 animate-fade-in-out">
                  {isPlaying ? (
                    <Pause className="w-16 h-16 text-white" fill="white" />
                  ) : (
                    <Play className="w-16 h-16 text-white" fill="white" />
                  )}
                </div>
              </div>
            )}

            <button
              onClick={(e) => {
                e.stopPropagation();
                toggleMute();
              }}
              className="absolute top-4 left-4 z-30 bg-black/50 backdrop-blur-sm rounded-full p-2 hover:bg-black/70 transition-colors"
            >
              {isMuted ? (
                <VolumeX className="w-5 h-5 text-white" />
              ) : (
                <Volume2 className="w-5 h-5 text-white" />
              )}
            </button>
          </div>
        ) : (
          project.cover_media ? (
            <img
              src={project.cover_media}
              alt="Project"
              className="w-full h-full object-cover"
            />
          ) : (
            <div className="w-full h-full bg-gradient-to-br from-purple-900 via-blue-900 to-teal-900" />
          )
        )}
        <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent" />
      </div>

      {/* Username & Description Link - Bottom Left */}
      <div className="absolute bottom-20 md:bottom-24 left-4 right-20 z-10">
        <h1 className="text-xl md:text-2xl font-bold text-white drop-shadow-[0_2px_8px_rgba(0,0,0,0.8)] mb-2">
          @{project.founder_name?.split(' ')[0] || "Anonymous"}
        </h1>
        <button
          onClick={() => setShowDescriptionPanel(true)}
          className="text-sm text-white/90 drop-shadow-[0_2px_4px_rgba(0,0,0,0.8)] hover:text-white transition-colors"
        >
          Description
        </button>
      </div>

      {/* Right Side Action Buttons */}
      <div className="absolute right-3 bottom-24 md:bottom-28 z-20 flex flex-col gap-4">
        <button
          onClick={() => toggleLikeMutation.mutate()}
          className="flex flex-col items-center gap-1"
        >
          <div className={`w-12 h-12 rounded-full flex items-center justify-center transition-all backdrop-blur-sm ${
            isLiked ? 'bg-red-500 scale-110' : 'bg-white/20 hover:bg-white/30'
          }`}>
            <Heart className={`w-6 h-6 ${isLiked ? 'fill-white' : ''}`} />
          </div>
          <span className="text-xs font-semibold drop-shadow-md">{likeCount > 0 ? likeCount : ''}</span>
        </button>

        <button
          onClick={() => setShowCommentsPanel(true)}
          className="flex flex-col items-center gap-1"
        >
          <div className="w-12 h-12 rounded-full bg-white/20 hover:bg-white/30 backdrop-blur-sm flex items-center justify-center transition-all">
            <MessageCircle className="w-6 h-6" />
          </div>
          <span className="text-xs font-semibold drop-shadow-md">{comments.length > 0 ? comments.length : ''}</span>
        </button>

        <button
          onClick={() => toggleSaveMutation.mutate()}
          className="flex flex-col items-center gap-1"
        >
          <div className={`w-12 h-12 rounded-full flex items-center justify-center transition-all backdrop-blur-sm ${
            isSaved ? 'bg-yellow-500 scale-110' : 'bg-white/20 hover:bg-white/30'
          }`}>
            <Bookmark className={`w-6 h-6 ${isSaved ? 'fill-white' : ''}`} />
          </div>
        </button>

        <button
          onClick={handleShare}
          className="flex flex-col items-center gap-1"
        >
          <div className="w-12 h-12 rounded-full bg-white/20 hover:bg-white/30 backdrop-blur-sm flex items-center justify-center transition-all">
            <Share2 className="w-6 h-6" />
          </div>
        </button>
      </div>

      {/* Description Bottom Sheet */}
      <AnimatePresence>
        {showDescriptionPanel && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setShowDescriptionPanel(false)}
              className="absolute inset-0 bg-black/60 z-40"
            />

            <motion.div
              initial={{ y: "100%" }}
              animate={{ y: 0 }}
              exit={{ y: "100%" }}
              transition={{ type: "spring", damping: 30, stiffness: 300 }}
              className="absolute bottom-0 left-0 right-0 z-50 bg-white dark:bg-gray-900 rounded-t-3xl max-h-[70vh] overflow-y-auto"
            >
              <div className="relative p-6 pb-8">
                <div className="flex items-center justify-between mb-4">
                  <h2 className="text-lg font-bold text-gray-900 dark:text-white">
                    Description
                  </h2>
                  <button
                    onClick={() => setShowDescriptionPanel(false)}
                    className="text-gray-400 hover:text-gray-600 dark:hover:text-gray-200"
                  >
                    <X className="w-6 h-6" />
                  </button>
                </div>

                <div className="space-y-4">
                  <div className="flex items-center gap-2 mb-3">
                    <span className="font-semibold text-gray-900 dark:text-white">
                      @{project.founder_name?.split(' ')[0] || "Anonymous"}
                    </span>
                    <span className="flex items-center gap-1 text-sm text-gray-500 dark:text-gray-400">
                      <Eye className="w-4 h-4" />
                      {project.views || 0}
                    </span>
                  </div>

                  {project.one_sentence_pitch && (
                    <p className="text-base text-gray-700 dark:text-gray-200 leading-relaxed">
                      {project.one_sentence_pitch}
                    </p>
                  )}

                  {(project.category || project.skills_needed?.length > 0 || project.tech_stack?.length > 0) && (
                    <div className="pt-2">
                      <div className="flex flex-wrap gap-2">
                        {project.category && (
                          <Badge className="bg-[#00C9A7] text-white">
                            {project.category}
                          </Badge>
                        )}
                        {project.skills_needed?.slice(0, 3).map((skill, idx) => (
                          <Badge key={idx} variant="outline" className="text-gray-700 dark:text-gray-300">
                            {skill}
                          </Badge>
                        ))}
                        {project.tech_stack?.slice(0, 2).map((tech, idx) => (
                          <Badge key={idx} className="bg-purple-100 text-purple-700 dark:bg-purple-900 dark:text-purple-200">
                            {tech}
                          </Badge>
                        ))}
                      </div>
                    </div>
                  )}

                  <div className="flex gap-3 pt-4">
                    <Button
                      onClick={handleMessageFounder}
                      className="flex-1 bg-[#00C9A7] hover:bg-[#00B396] text-white font-semibold"
                    >
                      <MessageCircle className="w-4 h-4 mr-2" />
                      Message Founder
                    </Button>
                    <Button
                      variant="outline"
                      className="flex-1 font-semibold"
                    >
                      Join Project
                    </Button>
                  </div>
                </div>
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>

      {/* Comments Bottom Sheet */}
      <AnimatePresence>
        {showCommentsPanel && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setShowCommentsPanel(false)}
              className="absolute inset-0 bg-black/60 z-40"
            />

            <motion.div
              initial={{ y: "100%" }}
              animate={{ y: 0 }}
              exit={{ y: "100%" }}
              transition={{ type: "spring", damping: 30, stiffness: 300 }}
              className="absolute bottom-0 left-0 right-0 z-50 bg-white dark:bg-gray-900 rounded-t-3xl h-[70vh] flex flex-col"
            >
              <div className="flex items-center justify-between p-4 border-b border-gray-200 dark:border-gray-700">
                <h2 className="text-lg font-bold text-gray-900 dark:text-white">
                  Comments ({comments.length})
                </h2>
                <button
                  onClick={() => setShowCommentsPanel(false)}
                  className="text-gray-400 hover:text-gray-600 dark:hover:text-gray-200"
                >
                  <X className="w-6 h-6" />
                </button>
              </div>

              <div className="flex-1 overflow-y-auto p-4 space-y-4">
                {comments.length === 0 ? (
                  <div className="text-center py-8 text-gray-500 dark:text-gray-400">
                    No comments yet. Be the first to comment!
                  </div>
                ) : (
                  comments.map((comment) => (
                    <div key={comment.id} className="flex gap-3">
                      <div className="w-10 h-10 rounded-full bg-gradient-to-br from-[#00C9A7] to-[#00B396] flex items-center justify-center text-white font-semibold flex-shrink-0">
                        {comment.user_name?.charAt(0) || "?"}
                      </div>
                      <div className="flex-1">
                        <div className="flex items-center gap-2 mb-1">
                          <span className="font-semibold text-sm text-gray-900 dark:text-white">
                            {comment.user_name}
                          </span>
                          <span className="text-xs text-gray-500 dark:text-gray-400">
                            {formatTimestamp(comment.timestamp || comment.created_date)}
                          </span>
                        </div>
                        <p className="text-sm text-gray-700 dark:text-gray-300">
                          {comment.comment_text}
                        </p>
                      </div>
                    </div>
                  ))
                )}
              </div>

              <div className="p-4 border-t border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-900">
                <div className="flex gap-2">
                  <Input
                    placeholder="Add a comment..."
                    value={commentText}
                    onChange={(e) => setCommentText(e.target.value)}
                    onKeyPress={(e) => e.key === 'Enter' && handlePostComment()}
                    className="flex-1"
                  />
                  <Button
                    onClick={handlePostComment}
                    disabled={!commentText.trim() || postCommentMutation.isPending}
                    className="bg-[#00C9A7] hover:bg-[#00B396]"
                  >
                    <Send className="w-4 h-4" />
                  </Button>
                </div>
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>

      <style jsx>{`
        @keyframes fade-in-out {
          0% { opacity: 0; transform: scale(0.8); }
          20% { opacity: 1; transform: scale(1); }
          80% { opacity: 1; transform: scale(1); }
          100% { opacity: 0; transform: scale(0.8); }
        }
        .animate-fade-in-out {
          animation: fade-in-out 0.8s ease-in-out;
        }
      `}</style>
    </div>
  );
}