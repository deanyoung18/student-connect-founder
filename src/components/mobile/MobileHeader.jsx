import React from "react";
import { Link } from "react-router-dom";
import { createPageUrl } from "@/utils";
import { Menu, Sparkles, User } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";

export default function MobileHeader({ currentUser, onMenuClick }) {
  return (
    <div className="sticky top-0 z-50 bg-white border-b border-gray-200 shadow-sm md:hidden">
      <div className="flex items-center justify-between h-14 px-3">
        {/* Left: Menu Icon */}
        <Sheet>
          <SheetTrigger asChild>
            <Button variant="ghost" size="icon" className="hover:bg-gray-100 h-9 w-9">
              <Menu className="w-5 h-5 text-[#333333]" />
            </Button>
          </SheetTrigger>
          <SheetContent side="left" className="w-[280px]">
            <SheetHeader>
              <SheetTitle className="flex items-center gap-2">
                <div className="w-8 h-8 bg-gradient-to-br from-[#00C9A7] to-[#00B396] rounded-lg flex items-center justify-center">
                  <Sparkles className="w-5 h-5 text-white" />
                </div>
                Menu
              </SheetTitle>
            </SheetHeader>
            <div className="mt-8 space-y-4">
              <Link to={createPageUrl("Home")} className="block">
                <Button variant="ghost" className="w-full justify-start text-base">
                  🏠 Browse Users
                </Button>
              </Link>
              <Link to={createPageUrl("Gigs")} className="block">
                <Button variant="ghost" className="w-full justify-start text-base">
                  💼 Gigs & Opportunities
                </Button>
              </Link>
              <Link to={createPageUrl("EditProfile")} className="block">
                <Button variant="ghost" className="w-full justify-start text-base">
                  ⚙️ Edit Profile
                </Button>
              </Link>
              <div className="pt-4 border-t">
                <p className="text-xs text-[#6B7280] px-4 mb-2">Quick Stats</p>
                <div className="px-4 space-y-2">
                  <p className="text-sm text-[#333333]">Profile Views: 0</p>
                  <p className="text-sm text-[#333333]">Connections: 0</p>
                </div>
              </div>
            </div>
          </SheetContent>
        </Sheet>

        {/* Center: Logo & Name */}
        <Link to={createPageUrl("Home")} className="flex items-center gap-2 flex-1 justify-center mx-2">
          <div className="w-7 h-7 bg-gradient-to-br from-[#00C9A7] to-[#00B396] rounded-lg flex items-center justify-center flex-shrink-0">
            <Sparkles className="w-4 h-4 text-white" />
          </div>
          <div className="flex flex-col leading-none">
            <span className="text-sm font-bold text-[#333333] whitespace-nowrap">Student Founder Connect</span>
            <span className="text-[9px] text-[#6B7280]">Where Ambition Meets Talent</span>
          </div>
        </Link>

        {/* Right: User Avatar */}
        <Link to={createPageUrl("EditProfile")} className="flex-shrink-0">
          {currentUser ? (
            <div className="w-9 h-9 rounded-full bg-gradient-to-br from-[#00C9A7] to-[#00B396] flex items-center justify-center">
              <User className="w-4 h-4 text-white" />
            </div>
          ) : (
            <Button variant="ghost" size="icon" className="h-9 w-9">
              <User className="w-5 h-5 text-[#333333]" />
            </Button>
          )}
        </Link>
      </div>
    </div>
  );
}