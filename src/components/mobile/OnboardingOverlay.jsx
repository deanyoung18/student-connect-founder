import React, { useState, useEffect } from "react";
import { X, Search, Filter, MousePointer } from "lucide-react";
import { Button } from "@/components/ui/button";
import { motion, AnimatePresence } from "framer-motion";

export default function OnboardingOverlay() {
  const [isVisible, setIsVisible] = useState(false);
  const [currentStep, setCurrentStep] = useState(0);

  useEffect(() => {
    // Check if user has seen onboarding
    const hasSeenOnboarding = localStorage.getItem("hasSeenOnboarding");
    if (!hasSeenOnboarding) {
      setIsVisible(true);
    }
  }, []);

  const handleClose = () => {
    localStorage.setItem("hasSeenOnboarding", "true");
    setIsVisible(false);
  };

  const handleNext = () => {
    if (currentStep < steps.length - 1) {
      setCurrentStep(currentStep + 1);
    } else {
      handleClose();
    }
  };

  const steps = [
    {
      icon: Search,
      title: "Welcome to Student Founder Connect",
      description: "Connect with student founders and rising talent. Tap any profile card to view details.",
    },
    {
      icon: Filter,
      title: "Filter Your Search",
      description: "Use the filter button to narrow down users by role, school level, skills, and more.",
    },
    {
      icon: MousePointer,
      title: "Start Connecting",
      description: "Swipe through profiles, apply to gigs, and build your startup network!",
    },
  ];

  const Step = steps[currentStep];
  const Icon = Step.icon;

  return (
    <AnimatePresence>
      {isVisible && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-[100] bg-black/50 backdrop-blur-sm flex items-center justify-center p-4"
          onClick={handleClose}
        >
          <motion.div
            initial={{ scale: 0.9, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            exit={{ scale: 0.9, opacity: 0 }}
            onClick={(e) => e.stopPropagation()}
            className="bg-white rounded-2xl p-6 max-w-sm w-full shadow-2xl"
          >
            <div className="flex justify-end mb-4">
              <button
                onClick={handleClose}
                className="text-[#6B7280] hover:text-[#333333] transition-colors"
              >
                <X className="w-6 h-6" />
              </button>
            </div>

            <div className="text-center">
              <div className="w-20 h-20 mx-auto mb-4 bg-gradient-to-br from-[#00C9A7] to-[#00B396] rounded-full flex items-center justify-center">
                <Icon className="w-10 h-10 text-white" />
              </div>

              <h2 className="text-2xl font-bold text-[#333333] mb-3">
                {Step.title}
              </h2>

              <p className="text-[#6B7280] leading-relaxed mb-6">
                {Step.description}
              </p>

              {/* Progress Dots */}
              <div className="flex justify-center gap-2 mb-6">
                {steps.map((_, index) => (
                  <div
                    key={index}
                    className={`h-2 rounded-full transition-all ${
                      index === currentStep
                        ? "w-8 bg-[#00C9A7]"
                        : "w-2 bg-gray-300"
                    }`}
                  />
                ))}
              </div>

              <Button
                onClick={handleNext}
                className="w-full h-12 text-base bg-[#00C9A7] hover:bg-[#00B396]"
              >
                {currentStep < steps.length - 1 ? "Next" : "Get Started"}
              </Button>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}