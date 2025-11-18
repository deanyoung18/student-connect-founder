import React, { useState, useRef, useEffect } from "react";
import { base44 } from "@/api/base44Client";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useNavigate } from "react-router-dom";
import { createPageUrl } from "@/utils";
import { Dialog, DialogContent } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { X, ArrowLeft, Upload, Loader2, Volume2, VolumeX, Play, Pause, RefreshCw } from "lucide-react";
import { toast } from "sonner";
import { motion, AnimatePresence } from "framer-motion";

const CATEGORY_OPTIONS = ["Tech", "Social Impact", "E-commerce", "Health", "Education", "Creative", "Other"];

export default function AddProjectFlow({ isOpen, onClose, currentUser, editingProject }) {
  const queryClient = useQueryClient();
  const navigate = useNavigate();
  const [flowStep, setFlowStep] = useState("upload");
  const [uploading, setUploading] = useState(false);
  const [isMediaVideo, setIsMediaVideo] = useState(false);
  const [isPreviewPlaying, setIsPreviewPlaying] = useState(false);
  const [isPreviewMuted, setIsPreviewMuted] = useState(true);
  const previewVideoRef = useRef(null);
  const fileInputRef = useRef(null);

  const [formData, setFormData] = useState({
    cover_media: "",
    one_sentence_pitch: "",
    category: "Tech",
  });

  useEffect(() => {
    if (editingProject) {
      setFormData({
        cover_media: editingProject.cover_media || "",
        one_sentence_pitch: editingProject.one_sentence_pitch || "",
        category: editingProject.category || "Tech",
      });
      
      if (editingProject.cover_media) {
        const isVideo = editingProject.cover_media.match(/\.(mp4|mov|webm|m4v)(\?|$)/i);
        setIsMediaVideo(!!isVideo);
        setFlowStep("caption");
      }
    }
  }, [editingProject, isOpen]);

  const saveProjectMutation = useMutation({
    mutationFn: (projectData) => {
      if (editingProject) {
        return base44.entities.Project.update(editingProject.id, projectData);
      } else {
        return base44.entities.Project.create(projectData);
      }
    },
    onSuccess: (newProject) => {
      queryClient.invalidateQueries(['projects']);
      queryClient.invalidateQueries(['user-projects']);
      setFlowStep("upload");
      handleClose();
      toast.success(editingProject ? "Project updated! ✓" : "Project posted! 🚀");
      
      if (!editingProject) {
        setTimeout(() => {
          navigate(createPageUrl("Projects"));
        }, 500);
      }
    },
    onError: (error) => {
      console.error("Project save error:", error);
      setFlowStep("caption");
      toast.error("Failed to save project. Please try again.");
    },
  });

  const handleClose = () => {
    setFlowStep("upload");
    setIsMediaVideo(false);
    setFormData({
      cover_media: "",
      one_sentence_pitch: "",
      category: "Tech",
    });
    onClose();
  };

  const handleMediaUpload = async (e) => {
    const file = e.target.files[0];
    if (!file) return;

    const isVideo = file.type.startsWith('video/');
    setIsMediaVideo(isVideo);

    setUploading(true);
    try {
      const { file_url } = await base44.integrations.Core.UploadFile({ file });
      setFormData({ ...formData, cover_media: file_url });
      setFlowStep("preview");
      toast.success(`${isVideo ? 'Video' : 'Image'} uploaded!`);
    } catch (error) {
      toast.error("Failed to upload media");
    }
    setUploading(false);
  };

  const handleReplaceMedia = () => {
    setFormData({ ...formData, cover_media: "" });
    setIsMediaVideo(false);
    setFlowStep("upload");
    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  };

  const togglePreviewPlayPause = () => {
    if (previewVideoRef.current) {
      if (isPreviewPlaying) {
        previewVideoRef.current.pause();
      } else {
        previewVideoRef.current.play();
      }
      setIsPreviewPlaying(!isPreviewPlaying);
    }
  };

  const togglePreviewMute = () => {
    if (previewVideoRef.current) {
      previewVideoRef.current.muted = !isPreviewMuted;
      setIsPreviewMuted(!isPreviewMuted);
    }
  };

  const handlePublish = () => {
    if (!formData.cover_media) {
      toast.error("Please add media");
      return;
    }
    if (!formData.one_sentence_pitch) {
      toast.error("Please add a description");
      return;
    }

    if (!currentUser?.email) {
      toast.error("User not authenticated");
      return;
    }

    setFlowStep("uploading");

    const dataToSave = editingProject ? {
      ...formData,
    } : {
      title: formData.one_sentence_pitch.substring(0, 50) || "Untitled Project",
      cover_media: formData.cover_media,
      one_sentence_pitch: formData.one_sentence_pitch,
      category: formData.category,
      founder_email: String(currentUser.email),
      founder_name: String(currentUser.full_name || currentUser.name || "Anonymous"),
      likes: [],
      saves: [],
      viewed_by_users: [],
      views: 0,
      interested_count: 0,
    };

    saveProjectMutation.mutate(dataToSave);
  };

  return (
    <Dialog open={isOpen} onOpenChange={handleClose}>
      <DialogContent className="max-w-3xl max-h-[95vh] p-0 overflow-hidden">
        <AnimatePresence mode="wait">
          {/* STEP 1: UPLOAD */}
          {flowStep === "upload" && (
            <motion.div
              key="upload"
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              transition={{ duration: 0.2 }}
              className="p-8"
            >
              <div className="flex items-center justify-between mb-6">
                <h2 className="text-2xl font-bold text-[#333333]">
                  {editingProject ? "Replace Media" : "Create New Project"}
                </h2>
                <button onClick={handleClose} className="text-[#6B7280] hover:text-[#333333]">
                  <X className="w-6 h-6" />
                </button>
              </div>

              <input
                ref={fileInputRef}
                type="file"
                accept="image/*,video/mp4,video/mov,video/webm,video/x-m4v,video/*"
                onChange={handleMediaUpload}
                className="hidden"
                id="media-upload-input"
                disabled={uploading}
              />

              <label htmlFor="media-upload-input">
                <div className="relative border-2 border-dashed border-gray-300 rounded-3xl p-16 text-center hover:border-[#00C9A7] hover:bg-gray-50/50 transition-all cursor-pointer group">
                  {uploading ? (
                    <>
                      <Loader2 className="w-20 h-20 mx-auto mb-6 text-[#00C9A7] animate-spin" />
                      <p className="text-xl font-semibold text-[#333333]">Uploading...</p>
                    </>
                  ) : (
                    <>
                      <div className="w-20 h-20 mx-auto mb-6 bg-gray-100 rounded-full flex items-center justify-center group-hover:bg-[#00C9A7]/10 transition-colors">
                        <Upload className="w-10 h-10 text-gray-400 group-hover:text-[#00C9A7] transition-colors" />
                      </div>
                      <p className="text-xl font-semibold text-[#333333] mb-3">
                        Tap to upload a video or image for your Project
                      </p>
                      <p className="text-sm text-[#6B7280]">
                        or drag and drop to upload
                      </p>
                      <p className="text-xs text-[#6B7280] mt-4">
                        Supports: JPG, PNG, MP4, MOV, WEBM, M4V
                      </p>
                    </>
                  )}
                </div>
              </label>
            </motion.div>
          )}

          {/* STEP 2: PREVIEW */}
          {flowStep === "preview" && formData.cover_media && (
            <motion.div
              key="preview"
              initial={{ opacity: 0, x: 50 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -50 }}
              transition={{ duration: 0.3 }}
              className="relative h-[85vh]"
            >
              <button
                onClick={handleClose}
                className="absolute top-4 right-4 z-50 bg-black/50 backdrop-blur-sm text-white rounded-full p-2 hover:bg-black/70 transition-colors"
              >
                <X className="w-6 h-6" />
              </button>

              <div className="relative w-full h-full bg-black flex items-center justify-center">
                {isMediaVideo ? (
                  <>
                    <video
                      ref={previewVideoRef}
                      src={formData.cover_media}
                      className="w-full h-full object-contain"
                      loop
                      muted={isPreviewMuted}
                      playsInline
                      autoPlay
                      onPlay={() => setIsPreviewPlaying(true)}
                      onPause={() => setIsPreviewPlaying(false)}
                    />
                    
                    <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
                      <button
                        onClick={togglePreviewPlayPause}
                        className="bg-black/50 backdrop-blur-sm rounded-full p-6 hover:bg-black/70 transition-colors pointer-events-auto"
                      >
                        {isPreviewPlaying ? (
                          <Pause className="w-10 h-10 text-white" />
                        ) : (
                          <Play className="w-10 h-10 text-white" />
                        )}
                      </button>
                    </div>

                    <button
                      onClick={togglePreviewMute}
                      className="absolute top-4 left-4 bg-black/50 backdrop-blur-sm rounded-full p-3 hover:bg-black/70 transition-colors"
                    >
                      {isPreviewMuted ? (
                        <VolumeX className="w-5 h-5 text-white" />
                      ) : (
                        <Volume2 className="w-5 h-5 text-white" />
                      )}
                    </button>

                    <div className="absolute bottom-0 left-0 right-0 h-1 bg-gray-800">
                      <div className="h-full bg-[#00C9A7] animate-progress" style={{ width: '100%' }} />
                    </div>
                  </>
                ) : (
                  <img
                    src={formData.cover_media}
                    alt="Project preview"
                    className="w-full h-full object-contain"
                  />
                )}

                <div className="absolute bottom-8 left-1/2 -translate-x-1/2 flex gap-4">
                  <Button
                    onClick={handleReplaceMedia}
                    variant="outline"
                    className="bg-white/90 backdrop-blur-sm hover:bg-white gap-2"
                  >
                    <RefreshCw className="w-4 h-4" />
                    Replace Media
                  </Button>
                  <Button
                    onClick={() => setFlowStep("caption")}
                    className="bg-[#00C9A7] hover:bg-[#00B396] gap-2"
                  >
                    Continue
                  </Button>
                </div>
              </div>
            </motion.div>
          )}

          {/* STEP 3: CAPTION */}
          {flowStep === "caption" && (
            <motion.div
              key="caption"
              initial={{ opacity: 0, x: 50 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -50 }}
              transition={{ duration: 0.3 }}
              className="p-8 max-h-[85vh] overflow-y-auto"
            >
              <div className="flex items-center justify-between mb-6">
                <Button variant="ghost" size="icon" onClick={() => setFlowStep("preview")}>
                  <ArrowLeft className="w-5 h-5" />
                </Button>
                <h2 className="text-xl font-bold text-[#333333]">Project Details</h2>
                <button onClick={handleClose} className="text-[#6B7280] hover:text-[#333333]">
                  <X className="w-6 h-6" />
                </button>
              </div>

              <div className="mb-6 rounded-2xl overflow-hidden bg-gray-100 relative h-48">
                {isMediaVideo ? (
                  <video
                    src={formData.cover_media}
                    className="w-full h-full object-cover"
                    muted
                    loop
                    autoPlay
                    playsInline
                  />
                ) : (
                  <img
                    src={formData.cover_media}
                    alt="Preview"
                    className="w-full h-full object-cover"
                  />
                )}
              </div>

              <div className="space-y-5">
                <div>
                  <label className="text-sm font-medium text-[#333333] mb-2 block">
                    Description *
                  </label>
                  <Textarea
                    placeholder="What's your project about? Tell us more..."
                    value={formData.one_sentence_pitch}
                    onChange={(e) => setFormData({ ...formData, one_sentence_pitch: e.target.value })}
                    className="h-24 resize-none"
                  />
                </div>

                <div>
                  <label className="text-sm font-medium text-[#333333] mb-2 block">
                    Category
                  </label>
                  <div className="flex flex-wrap gap-2">
                    {CATEGORY_OPTIONS.map((category) => (
                      <Badge
                        key={category}
                        variant={formData.category === category ? "default" : "outline"}
                        className={`cursor-pointer px-4 py-2 text-sm ${
                          formData.category === category 
                            ? "bg-[#00C9A7] hover:bg-[#00B396]" 
                            : "hover:bg-gray-100"
                        }`}
                        onClick={() => setFormData({ ...formData, category })}
                      >
                        {category}
                      </Badge>
                    ))}
                  </div>
                </div>

                <div className="flex gap-3 pt-6">
                  <Button
                    onClick={handlePublish}
                    disabled={!formData.one_sentence_pitch}
                    className="flex-1 bg-[#00C9A7] hover:bg-[#00B396] h-12 text-base font-semibold"
                  >
                    {editingProject ? "Update Project" : "Post Project"}
                  </Button>
                </div>
              </div>
            </motion.div>
          )}

          {/* STEP 4: UPLOADING */}
          {flowStep === "uploading" && (
            <motion.div
              key="uploading"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="p-16 flex flex-col items-center justify-center min-h-[400px]"
            >
              <Loader2 className="w-16 h-16 text-[#00C9A7] animate-spin mb-6" />
              <p className="text-xl font-semibold text-[#333333] mb-2">
                {saveProjectMutation.isPending ? "Uploading your project..." : "Finalizing..."}
              </p>
              <p className="text-sm text-[#6B7280]">This will only take a moment</p>
            </motion.div>
          )}
        </AnimatePresence>
      </DialogContent>

      <style>{`
        @keyframes progress {
          0% { width: 0%; }
          100% { width: 100%; }
        }
        .animate-progress {
          animation: progress 3s linear infinite;
        }
      `}</style>
    </Dialog>
  );
}