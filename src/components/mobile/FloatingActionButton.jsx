import React from "react";
import { Link } from "react-router-dom";
import { createPageUrl } from "@/utils";
import { Plus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { motion } from "framer-motion";

export default function FloatingActionButton({ userRoleType }) {
  if (userRoleType !== "Founder" && userRoleType !== "Both") return null;

  return (
    <motion.div
      initial={{ scale: 0 }}
      animate={{ scale: 1 }}
      transition={{ delay: 0.5, type: "spring", stiffness: 260, damping: 20 }}
      className="fixed bottom-20 right-4 z-30 md:hidden"
    >
      <Link to={createPageUrl("Gigs")}>
        <Button
          size="lg"
          className="w-14 h-14 rounded-full bg-gradient-to-br from-purple-500 to-purple-600 hover:from-purple-600 hover:to-purple-700 shadow-lg hover:shadow-xl transition-all"
        >
          <Plus className="w-6 h-6 text-white" />
        </Button>
      </Link>
    </motion.div>
  );
}