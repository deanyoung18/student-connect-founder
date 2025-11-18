import React, { useState, useEffect } from "react";
import { base44 } from "@/api/base44Client";
import { useQuery } from "@tanstack/react-query";
import { Link, useLocation } from "react-router-dom";
import { createPageUrl } from "@/utils";
import { Compass, Rocket, MessageSquare, User, Bell } from "lucide-react";

export default function BottomNav() {
  const location = useLocation();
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

  const { data: unreadCount = 0 } = useQuery({
    queryKey: ['unread-notifications', currentUser?.email],
    queryFn: async () => {
      if (!currentUser?.email) return 0;
      const notifications = await base44.entities.Notification.filter({
        recipient_email: currentUser.email,
        is_read: false
      });
      return notifications.length;
    },
    enabled: !!currentUser?.email,
    refetchInterval: 10000,
  });

  const isActive = (path) => {
    if (path === createPageUrl("Profile")) {
      return location.pathname === createPageUrl("Profile");
    }
    if (path === createPageUrl("Explore")) {
      // Explore is active if on Explore, Home, or Gigs (but NOT Projects)
      return location.pathname === createPageUrl("Explore") ||
             location.pathname === createPageUrl("Home") ||
             location.pathname === createPageUrl("Gigs");
    }
    return location.pathname === path;
  };
  
  const isProjectsPage = location.pathname === createPageUrl("Projects");

  const navItems = [
    { path: createPageUrl("Explore"), icon: Compass, label: "Explore" },
    { path: createPageUrl("Notifications"), icon: Bell, label: "Notifications", badge: unreadCount },
    { path: createPageUrl("Projects"), icon: Rocket, label: "Projects" },
    { path: createPageUrl("Messages"), icon: MessageSquare, label: "Messages" },
    { path: createPageUrl("Profile"), icon: User, label: "Profile" },
  ];

  return (
    <nav className={`md:hidden fixed bottom-0 left-0 right-0 z-40 safe-area-bottom ${
      isProjectsPage 
        ? "bg-black/90 backdrop-blur-md border-t border-white/10" 
        : "bg-white border-t border-gray-200"
    }`}>
      <div className="flex justify-around items-center h-16 px-1">
        {navItems.map((item) => {
          const Icon = item.icon;
          const active = isActive(item.path);
          
          return (
            <Link
              key={item.path}
              to={item.path}
              className="flex flex-col items-center justify-center flex-1 h-full relative min-w-0 px-1"
            >
              <div className="relative">
                <Icon
                  className={`w-6 h-6 ${
                    active
                      ? isProjectsPage ? "text-white" : "text-[#00C9A7]"
                      : isProjectsPage ? "text-white/60" : "text-[#6B7280]"
                  }`}
                />
                {item.badge > 0 && (
                  <div className="absolute -top-2 -right-2 bg-red-500 text-white text-[10px] font-bold rounded-full min-w-[18px] h-[18px] flex items-center justify-center px-1">
                    {item.badge > 99 ? '99+' : item.badge}
                  </div>
                )}
              </div>
              <span
                className={`text-[9px] mt-1 leading-tight text-center ${
                  active
                    ? isProjectsPage ? "text-white font-semibold" : "text-[#00C9A7] font-semibold"
                    : isProjectsPage ? "text-white/60" : "text-[#6B7280]"
                }`}
              >
                {item.label}
              </span>
            </Link>
          );
        })}
      </div>
    </nav>
  );
}