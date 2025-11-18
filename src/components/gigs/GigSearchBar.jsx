import React from "react";
import { Search } from "lucide-react";
import { Input } from "@/components/ui/input";

export default function GigSearchBar({ searchTerm, setSearchTerm }) {
  return (
    <div className="relative">
      <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-[#6B7280]" />
      <Input
        type="text"
        placeholder="Search by title, company, or description..."
        value={searchTerm}
        onChange={(e) => setSearchTerm(e.target.value)}
        className="pl-10 h-12 text-base"
      />
    </div>
  );
}