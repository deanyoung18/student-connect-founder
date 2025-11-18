
import React from "react";
import { Link, useLocation } from "react-router-dom";
import { createPageUrl } from "@/utils";
import { base44 } from "@/api/base44Client";
import { useQuery } from "@tanstack/react-query";
import { Home, User, Briefcase, Rocket, MessageSquare, LogOut, Sparkles, Bell } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import BottomNav from "@/components/mobile/BottomNav";

export default function Layout({ children, currentPageName }) {
  const location = useLocation();
  const [currentUser, setCurrentUser] = React.useState(null);

  React.useEffect(() => {
    const fetchUser = async () => {
      try {
        const user = await base44.auth.me();
        setCurrentUser(user);
      } catch (error) {
        console.error("User not logged in");
      }
    };
    fetchUser();
  }, []);

  const { data: unreadCount = 0 } = useQuery({
    queryKey: ['unread-notifications-desktop', currentUser?.email],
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

  const handleLogout = () => {
    base44.auth.logout();
  };

  const isActive = (pageName) => location.pathname === createPageUrl(pageName);

  return (
    <div className="min-h-screen bg-white">
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Inter:wght@300;400;500;600;700&display=swap');
        
        * {
          font-family: 'Inter', -apple-system, BlinkMacSystemFont, sans-serif;
        }
        
        :root {
          --primary: #00C9A7;
          --primary-hover: #00B396;
          --text-dark: #333333;
          --text-light: #6B7280;
          --bg-card: #FFFFFF;
          --shadow: 0 4px 12px rgba(0, 0, 0, 0.10);
        }
      `}</style>

      {/* Navigation Bar - Desktop Only */}
      <nav className="hidden md:block sticky top-0 z-50 bg-white border-b border-gray-200 shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            {/* Logo */}
            <Link to={createPageUrl("Home")} className="flex items-center gap-2">
              <div className="w-10 h-10 bg-gradient-to-br from-[#00C9A7] to-[#00B396] rounded-xl flex items-center justify-center">
                <Sparkles className="w-6 h-6 text-white" />
              </div>
              <div>
                <h1 className="text-base sm:text-lg font-bold text-[#333333] leading-tight">
                  Student Founder Connect
                </h1>
                <p className="text-[10px] sm:text-xs text-[#6B7280] leading-tight hidden sm:block">
                  Where Ambition Meets Talent
                </p>
              </div>
            </Link>

            {/* Navigation Links - Desktop */}
            <div className="flex items-center gap-2">
              <Link to={createPageUrl("Home")}>
                <Button
                  variant={isActive("Home") ? "default" : "ghost"}
                  className={`gap-2 ${isActive("Home") ? "bg-[#00C9A7] hover:bg-[#00B396]" : ""}`}
                >
                  <Home className="w-4 h-4" />
                  Browse
                </Button>
              </Link>

              <Link to={createPageUrl("Gigs")}>
                <Button
                  variant={isActive("Gigs") ? "default" : "ghost"}
                  className={`gap-2 ${isActive("Gigs") ? "bg-[#00C9A7] hover:bg-[#00B396]" : ""}`}
                >
                  <Briefcase className="w-4 h-4" />
                  Gigs
                </Button>
              </Link>

              <Link to={createPageUrl("Notifications")}>
                <Button
                  variant={isActive("Notifications") ? "default" : "ghost"}
                  className={`gap-2 relative ${isActive("Notifications") ? "bg-[#00C9A7] hover:bg-[#00B396]" : ""}`}
                >
                  <div className="relative">
                    <Bell className="w-4 h-4" />
                    {unreadCount > 0 && (
                      <div className="absolute -top-1 -right-1 bg-red-500 text-white text-[9px] font-bold rounded-full min-w-[16px] h-[16px] flex items-center justify-center px-1">
                        {unreadCount > 9 ? '9+' : unreadCount}
                      </div>
                    )}
                  </div>
                  Notifications
                </Button>
              </Link>

              <Link to={createPageUrl("Projects")}>
                <Button
                  variant={isActive("Projects") ? "default" : "ghost"}
                  className={`gap-2 ${isActive("Projects") ? "bg-[#00C9A7] hover:bg-[#00B396]" : ""}`}
                >
                  <Rocket className="w-4 h-4" />
                  Projects
                </Button>
              </Link>

              <Link to={createPageUrl("Messages")}>
                <Button
                  variant={isActive("Messages") ? "default" : "ghost"}
                  className={`gap-2 ${isActive("Messages") ? "bg-[#00C9A7] hover:bg-[#00B396]" : ""}`}
                >
                  <MessageSquare className="w-4 h-4" />
                  Messages
                </Button>
              </Link>

              {currentUser && (
                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <Button variant="ghost" className="gap-2">
                      <div className="w-8 h-8 rounded-full bg-gradient-to-br from-[#00C9A7] to-[#00B396] flex items-center justify-center">
                        <User className="w-4 h-4 text-white" />
                      </div>
                      <span className="text-[#333333]">{currentUser.full_name}</span>
                    </Button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent align="end" className="w-48">
                    <DropdownMenuItem asChild>
                      <Link to={createPageUrl("EditProfile")} className="w-full cursor-pointer">
                        Edit Profile
                      </Link>
                    </DropdownMenuItem>
                    <DropdownMenuItem onClick={handleLogout} className="cursor-pointer text-red-600">
                      <LogOut className="w-4 h-4 mr-2" />
                      Logout
                    </DropdownMenuItem>
                  </DropdownMenuContent>
                </DropdownMenu>
              )}
            </div>
          </div>
        </div>
      </nav>

      {/* Main Content */}
      <main className={currentPageName === "Messages" || currentPageName === "Notifications" ? "" : "min-h-[calc(100vh-64px)] md:min-h-[calc(100vh-64px)]"}>
        {children}
      </main>

      {/* Bottom Navigation - Mobile Only */}
      <BottomNav />

      {/* Footer - Hidden on Projects, Messages, and Notifications pages */}
      {currentPageName !== "Projects" && currentPageName !== "Messages" && currentPageName !== "Notifications" && (
        <footer className="hidden md:block bg-gray-50 border-t border-gray-200 py-8 mt-16">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
            <p className="text-sm text-[#6B7280]">
              © 2024 Student Founder Connect. Empowering the next generation of entrepreneurs.
            </p>
          </div>
        </footer>
      )}
    </div>
  );
}
