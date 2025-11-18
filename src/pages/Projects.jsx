import React, { useState, useEffect, useRef } from "react";
import { base44 } from "@/api/base44Client";
import { useQuery } from "@tanstack/react-query";
import { Plus, Loader2, Lightbulb } from "lucide-react";
import { Button } from "@/components/ui/button";
import ProjectCard from "../components/projects/ProjectCard";
import AddProjectFlow from "../components/projects/AddProjectFlow";

export default function Projects() {
  const [currentUser, setCurrentUser] = useState(null);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isAddOpen, setIsAddOpen] = useState(false);
  const [isOverlayOpen, setIsOverlayOpen] = useState(false);
  const [isTransitioning, setIsTransitioning] = useState(false);
  const containerRef = useRef(null);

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

  const { data: projects = [], isLoading } = useQuery({
    queryKey: ['projects'],
    queryFn: () => base44.entities.Project.list('-created_date'),
    initialData: [],
  });

  const goToNext = () => {
    if (isTransitioning || isOverlayOpen) return;
    
    setIsTransitioning(true);
    if (currentIndex < projects.length - 1) {
      setCurrentIndex(prev => prev + 1);
    } else {
      setCurrentIndex(0);
    }
    setTimeout(() => setIsTransitioning(false), 500);
  };

  const goToPrevious = () => {
    if (isTransitioning || isOverlayOpen) return;
    
    setIsTransitioning(true);
    if (currentIndex > 0) {
      setCurrentIndex(prev => prev - 1);
    } else {
      setCurrentIndex(projects.length - 1);
    }
    setTimeout(() => setIsTransitioning(false), 500);
  };

  useEffect(() => {
    const handleKeyDown = (e) => {
      if (isOverlayOpen || isAddOpen) return;
      
      if (e.target.tagName === 'INPUT' || e.target.tagName === 'TEXTAREA') return;

      if (e.key === 'ArrowDown') {
        e.preventDefault();
        goToNext();
      } else if (e.key === 'ArrowUp') {
        e.preventDefault();
        goToPrevious();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [currentIndex, projects.length, isOverlayOpen, isAddOpen, isTransitioning]);

  useEffect(() => {
    const handleWheel = (e) => {
      if (isOverlayOpen || isTransitioning) return;
      
      if (Math.abs(e.deltaY) > 50) {
        if (e.deltaY > 0) {
          goToNext();
        } else {
          goToPrevious();
        }
      }
    };

    const container = containerRef.current;
    if (container) {
      container.addEventListener('wheel', handleWheel, { passive: true });
    }

    return () => {
      if (container) {
        container.removeEventListener('wheel', handleWheel);
      }
    };
  }, [currentIndex, projects.length, isOverlayOpen, isTransitioning]);

  const [touchStart, setTouchStart] = useState(0);
  const [touchEnd, setTouchEnd] = useState(0);

  const handleTouchStart = (e) => {
    if (isOverlayOpen) return;
    setTouchStart(e.targetTouches[0].clientY);
  };

  const handleTouchMove = (e) => {
    if (isOverlayOpen) return;
    setTouchEnd(e.targetTouches[0].clientY);
  };

  const handleTouchEnd = () => {
    if (isOverlayOpen || isTransitioning) return;
    
    const swipeDistance = touchStart - touchEnd;
    const minSwipeDistance = 80;

    if (Math.abs(swipeDistance) > minSwipeDistance) {
      if (swipeDistance > 0) {
        goToNext();
      } else {
        goToPrevious();
      }
    }
  };

  if (!currentUser || isLoading) {
    return (
      <div className="flex items-center justify-center h-screen bg-gray-900">
        <Loader2 className="w-8 h-8 text-[#00C9A7] animate-spin" />
      </div>
    );
  }

  return (
    <div className="relative h-screen bg-gray-900 overflow-hidden">
      <div 
        ref={containerRef}
        className="h-full overflow-hidden"
        onTouchStart={handleTouchStart}
        onTouchMove={handleTouchMove}
        onTouchEnd={handleTouchEnd}
      >
        <Button
          onClick={() => setIsAddOpen(true)}
          className="absolute top-4 right-4 z-50 bg-[#00C9A7] hover:bg-[#00B396] gap-2 shadow-lg rounded-full w-12 h-12 md:w-auto md:h-auto md:rounded-lg md:px-4"
        >
          <Plus className="w-5 h-5" />
          <span className="hidden md:inline">Add Project</span>
        </Button>

        {projects.length === 0 ? (
          <div className="flex items-center justify-center h-full text-center p-8">
            <div className="text-white">
              <Lightbulb className="w-16 h-16 mx-auto mb-4 opacity-50" />
              <h3 className="text-2xl font-bold mb-2">No projects yet</h3>
              <p className="text-gray-400 mb-6">Be the first to upload your project!</p>
              <Button
                onClick={() => setIsAddOpen(true)}
                className="bg-[#00C9A7] hover:bg-[#00B396]"
              >
                Add Your Project
              </Button>
            </div>
          </div>
        ) : (
          <div
            className="h-full transition-transform duration-500 ease-out"
            style={{ transform: `translateY(-${currentIndex * 100}%)` }}
          >
            {projects.map((project, index) => (
              <div key={project.id} className="h-full">
                <ProjectCard
                  project={project}
                  currentUser={currentUser}
                  isActive={index === currentIndex}
                  onOverlayChange={setIsOverlayOpen}
                />
              </div>
            ))}
          </div>
        )}
      </div>

      <AddProjectFlow
        isOpen={isAddOpen}
        onClose={() => setIsAddOpen(false)}
        currentUser={currentUser}
      />
    </div>
  );
}