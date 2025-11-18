import React, { useState, useEffect } from "react";
import { base44 } from "@/api/base44Client";
import { useQuery } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { ChevronDown, Search, Check, X, AlertCircle } from "lucide-react";
import { cn } from "@/lib/utils";

export default function SkillsDropdown({ selectedSkills = [], onSkillsChange, maxSkills = 5 }) {
  const [isOpen, setIsOpen] = useState(false);
  const [searchTerm, setSearchTerm] = useState("");
  const [showMaxWarning, setShowMaxWarning] = useState(false);

  const { data: allSkills = [] } = useQuery({
    queryKey: ['skills'],
    queryFn: async () => {
      const skills = await base44.entities.Skill.filter({ isActive: true });
      return skills.sort((a, b) => a.name.localeCompare(b.name));
    },
  });

  const filteredSkills = allSkills.filter(skill =>
    skill.name.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const groupedSkills = filteredSkills.reduce((acc, skill) => {
    const category = skill.category || 'Other';
    if (!acc[category]) acc[category] = [];
    acc[category].push(skill);
    return acc;
  }, {});

  const handleToggleSkill = (skillName) => {
    const isSelected = selectedSkills.includes(skillName);

    if (isSelected) {
      const newSkills = selectedSkills.filter(s => s !== skillName);
      onSkillsChange(newSkills);
      setShowMaxWarning(false);
    } else {
      if (selectedSkills.length >= maxSkills) {
        setShowMaxWarning(true);
        setTimeout(() => setShowMaxWarning(false), 3000);
        return;
      }
      const newSkills = [...selectedSkills, skillName];
      onSkillsChange(newSkills);
    }
  };

  const handleRemoveSkill = (skillName, e) => {
    e.stopPropagation();
    const newSkills = selectedSkills.filter(s => s !== skillName);
    onSkillsChange(newSkills);
    setShowMaxWarning(false);
  };

  const getSummaryText = () => {
    if (selectedSkills.length === 0) return "0 selected";
    if (selectedSkills.length <= 2) {
      return `${selectedSkills.length} selected: ${selectedSkills.join(", ")}`;
    }
    const firstTwo = selectedSkills.slice(0, 2).join(", ");
    const remaining = selectedSkills.length - 2;
    return `${selectedSkills.length} selected: ${firstTwo} +${remaining} more`;
  };

  return (
    <div className="space-y-2">
      <Popover open={isOpen} onOpenChange={setIsOpen}>
        <PopoverTrigger asChild>
          <Button
            variant="outline"
            className="w-full justify-between h-auto py-3 px-4 text-left"
          >
            <div className="flex-1">
              <div className="text-sm font-medium text-[#333333] mb-1">
                Skills (select up to {maxSkills})
              </div>
              <div className="text-sm text-[#6B7280]">
                {getSummaryText()}
              </div>
            </div>
            <ChevronDown className={cn(
              "w-5 h-5 text-[#6B7280] transition-transform",
              isOpen && "rotate-180"
            )} />
          </Button>
        </PopoverTrigger>
        <PopoverContent className="w-[var(--radix-popover-trigger-width)] p-0" align="start">
          <div className="p-3 border-b">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-[#6B7280]" />
              <Input
                placeholder="Search skills..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-9"
              />
            </div>
          </div>

          {showMaxWarning && (
            <div className="p-3 bg-red-50 border-b border-red-100 flex items-center gap-2">
              <AlertCircle className="w-4 h-4 text-red-600 flex-shrink-0" />
              <p className="text-sm text-red-600">
                You can only select up to {maxSkills} skills.
              </p>
            </div>
          )}

          <div className="max-h-80 overflow-y-auto">
            {Object.keys(groupedSkills).length === 0 ? (
              <div className="p-8 text-center text-sm text-[#6B7280]">
                No skills found
              </div>
            ) : (
              Object.entries(groupedSkills).map(([category, skills]) => (
                <div key={category} className="py-2">
                  <div className="px-3 py-1 text-xs font-semibold text-[#6B7280] uppercase">
                    {category}
                  </div>
                  {skills.map((skill) => {
                    const isSelected = selectedSkills.includes(skill.name);
                    return (
                      <button
                        key={skill.id}
                        onClick={() => handleToggleSkill(skill.name)}
                        className={cn(
                          "w-full flex items-center justify-between px-3 py-2 text-sm hover:bg-gray-50 transition-colors",
                          isSelected && "bg-[#00C9A7]/10"
                        )}
                      >
                        <span className={cn(
                          "text-[#333333]",
                          isSelected && "font-medium text-[#00C9A7]"
                        )}>
                          {skill.name}
                        </span>
                        {isSelected && (
                          <Check className="w-4 h-4 text-[#00C9A7]" />
                        )}
                      </button>
                    );
                  })}
                </div>
              ))
            )}
          </div>
        </PopoverContent>
      </Popover>

      {selectedSkills.length > 0 && (
        <div className="flex flex-wrap gap-2">
          {selectedSkills.map((skill) => (
            <Badge
              key={skill}
              className="bg-[#00C9A7] hover:bg-[#00B396] text-white gap-1"
            >
              {skill}
              <button
                onClick={(e) => handleRemoveSkill(skill, e)}
                className="ml-1 hover:opacity-70"
              >
                <X className="w-3 h-3" />
              </button>
            </Badge>
          ))}
        </div>
      )}
    </div>
  );
}