import React, { useState, useRef, useEffect } from "react";
import { Dialog, DialogContent } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { X, Play, Pause, Volume2, VolumeX, Heart, Eye, Bookmark } from "lucide-react";
import { Badge } from "@/components/ui/badge";

export default function ProjectViewerModal({ isOpen, onClose, project }) {
  const [isPlaying, setIsPlaying] = useState(false);
  const [isMuted, setIsMuted] = useState(true);
  const videoRef = useRef(null);

  const isVideo = project?.cover_media && project.cover_media.match(/\.(mp4|mov|webm|m4v)(\?|$)/i);

  useEffect(() => {
    if (isOpen && videoRef.current && isVideo) {
      videoRef.current.play();
      setIsPlaying(true);
    }
  }, [isOpen, isVideo]);

  const togglePlayPause = () => {
    if (videoRef.current) {
      if (isPlaying) {
        videoRef.current.pause();
      } else {
        videoRef.current.play();
      }
      setIsPlaying(!isPlaying);
    }
  };

  const toggleMute = () => {
    if (videoRef.current) {
      videoRef.current.muted = !isMuted;
      setIsMuted(!isMuted);
    }
  };

  if (!project) return null;

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-5xl max-h-[95vh] p-0 overflow-hidden">
        <div className="relative h-[85vh] bg-black">
          <button
            onClick={onClose}
            className="absolute top-4 right-4 z-50 bg-black/50 backdrop-blur-sm text-white rounded-full p-2 hover:bg-black/70 transition-colors"
          >
            <X className="w-6 h-6" />
          </button>

          <div className="h-full flex flex-col md:flex-row">
            <div className="flex-1 flex items-center justify-center bg-black relative">
              {isVideo ? (
                <>
                  <video
                    ref={videoRef}
                    src={project.cover_media}
                    className="w-full h-full object-contain"
                    loop
                    muted={isMuted}
                    playsInline
                    onPlay={() => setIsPlaying(true)}
                    onPause={() => setIsPlaying(false)}
                  />
                  
                  <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
                    <button
                      onClick={togglePlayPause}
                      className="bg-black/50 backdrop-blur-sm rounded-full p-6 hover:bg-black/70 transition-colors pointer-events-auto"
                    >
                      {isPlaying ? (
                        <Pause className="w-10 h-10 text-white" />
                      ) : (
                        <Play className="w-10 h-10 text-white" />
                      )}
                    </button>
                  </div>

                  <button
                    onClick={toggleMute}
                    className="absolute bottom-4 right-4 bg-black/50 backdrop-blur-sm rounded-full p-3 hover:bg-black/70 transition-colors"
                  >
                    {isMuted ? (
                      <VolumeX className="w-5 h-5 text-white" />
                    ) : (
                      <Volume2 className="w-5 h-5 text-white" />
                    )}
                  </button>
                </>
              ) : project.cover_media ? (
                <img
                  src={project.cover_media}
                  alt={project.title}
                  className="w-full h-full object-contain"
                />
              ) : (
                <div className="w-full h-full bg-gradient-to-br from-purple-900 via-blue-900 to-teal-900" />
              )}
            </div>

            <div className="w-full md:w-96 bg-white overflow-y-auto">
              <div className="p-6 space-y-4">
                <div>
                  <h2 className="text-2xl font-bold text-[#333333] mb-2">{project.title}</h2>
                  {project.category && (
                    <Badge variant="outline" className="mb-3">
                      {project.category}
                    </Badge>
                  )}
                </div>

                {project.one_sentence_pitch && (
                  <div>
                    <h3 className="text-sm font-semibold text-[#6B7280] mb-1">Description</h3>
                    <p className="text-[#333333] leading-relaxed">{project.one_sentence_pitch}</p>
                  </div>
                )}

                {project.description && (
                  <div>
                    <h3 className="text-sm font-semibold text-[#6B7280] mb-1">Details</h3>
                    <p className="text-[#333333] leading-relaxed whitespace-pre-wrap">{project.description}</p>
                  </div>
                )}

                <div className="flex items-center gap-6 text-sm text-[#6B7280] pt-2 border-t border-gray-200">
                  <span className="flex items-center gap-2">
                    <Heart className="w-4 h-4" />
                    {project.likes?.length || 0} likes
                  </span>
                  <span className="flex items-center gap-2">
                    <Eye className="w-4 h-4" />
                    {project.views || 0} views
                  </span>
                  {project.saves?.length > 0 && (
                    <span className="flex items-center gap-2">
                      <Bookmark className="w-4 h-4" />
                      {project.saves.length} saves
                    </span>
                  )}
                </div>

                {project.founder_name && (
                  <div className="pt-2 border-t border-gray-200">
                    <p className="text-sm text-[#6B7280]">
                      Posted by <span className="font-semibold text-[#333333]">{project.founder_name}</span>
                    </p>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}