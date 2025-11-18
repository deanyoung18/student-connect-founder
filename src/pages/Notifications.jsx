import React, { useState, useEffect } from "react";
import { base44 } from "@/api/base44Client";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useNavigate } from "react-router-dom";
import { createPageUrl } from "@/utils";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { 
  Bell, 
  Briefcase, 
  Rocket, 
  User, 
  MessageSquare, 
  Settings,
  Loader2,
  CheckCheck
} from "lucide-react";
import { formatDistanceToNow } from "date-fns";

const SOURCE_ICONS = {
  Gig: Briefcase,
  Project: Rocket,
  Profile: User,
  Message: MessageSquare,
  System: Settings
};

const getRelativeTimeString = (timestamp) => {
  const now = new Date();
  const past = new Date(timestamp);
  const diffInMs = now - past;
  const diffInMinutes = Math.floor(diffInMs / 60000);
  const diffInHours = Math.floor(diffInMs / 3600000);
  const diffInDays = Math.floor(diffInMs / 86400000);

  if (diffInMinutes < 1) {
    return "Just now";
  } else if (diffInMinutes < 60) {
    return `${diffInMinutes} ${diffInMinutes === 1 ? 'minute' : 'minutes'} ago`;
  } else if (diffInHours < 24) {
    return `${diffInHours} ${diffInHours === 1 ? 'hour' : 'hours'} ago`;
  } else if (diffInDays <= 7) {
    return `${diffInDays} ${diffInDays === 1 ? 'day' : 'days'} ago`;
  } else {
    return past.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
  }
};

export default function Notifications() {
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const [currentUser, setCurrentUser] = useState(null);
  const [selectedSection, setSelectedSection] = useState("all");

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

  const { data: notifications = [], isLoading } = useQuery({
    queryKey: ['notifications', currentUser?.email],
    queryFn: async () => {
      if (!currentUser?.email) return [];
      const allNotifications = await base44.entities.Notification.filter(
        { recipient_email: currentUser.email },
        '-created_date'
      );
      return allNotifications;
    },
    enabled: !!currentUser?.email,
    refetchInterval: 10000,
  });

  const markAllAsReadMutation = useMutation({
    mutationFn: async () => {
      const unreadNotifications = notifications.filter(n => !n.is_read);
      await Promise.all(
        unreadNotifications.map(notification => 
          base44.entities.Notification.update(notification.id, { is_read: true })
        )
      );
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['notifications'] });
    },
  });

  const markAsReadMutation = useMutation({
    mutationFn: async (notificationId) => {
      await base44.entities.Notification.update(notificationId, { is_read: true });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['notifications'] });
    },
  });

  const handleNotificationClick = async (notification) => {
    if (!notification.is_read) {
      await markAsReadMutation.mutateAsync(notification.id);
    }

    // Special handling for Gig Interest notifications - navigate to sender's profile
    if (notification.source_type === "Gig" && notification.title.includes("interested in your gig")) {
      if (notification.action_user_email) {
        // Find the user who expressed interest
        const users = await base44.entities.User.filter({ email: notification.action_user_email });
        if (users && users.length > 0) {
          navigate(`${createPageUrl("Profile")}?userId=${users[0].id}`);
          return;
        }
      }
    }

    // Default navigation for other notification types
    switch (notification.source_type) {
      case "Gig":
        navigate(createPageUrl("Gigs"));
        break;
      case "Project":
        navigate(createPageUrl("Projects"));
        break;
      case "Profile":
        if (notification.source_id) {
          navigate(`${createPageUrl("Profile")}?userId=${notification.source_id}`);
        } else {
          navigate(createPageUrl("Home"));
        }
        break;
      case "Message":
        navigate(createPageUrl("Messages"));
        break;
      case "System":
        break;
      default:
        break;
    }
  };

  const filteredNotifications = selectedSection === "all" 
    ? notifications 
    : notifications.filter(n => n.source_type === selectedSection);

  const sectionCounts = {
    all: notifications.length,
    Gig: notifications.filter(n => n.source_type === "Gig").length,
    Project: notifications.filter(n => n.source_type === "Project").length,
    Profile: notifications.filter(n => n.source_type === "Profile").length,
    System: notifications.filter(n => n.source_type === "System").length,
  };

  if (!currentUser) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <Loader2 className="w-8 h-8 text-[#00C9A7] animate-spin" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 pb-20 md:pb-8">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Header */}
        <div className="flex items-center justify-between mb-6">
          <h1 className="text-3xl font-bold text-[#333333]">Notifications</h1>
          {notifications.some(n => !n.is_read) && (
            <Button
              variant="ghost"
              size="sm"
              onClick={() => markAllAsReadMutation.mutate()}
              disabled={markAllAsReadMutation.isPending}
              className="text-[#00C9A7] hover:text-[#00B396] gap-2"
            >
              <CheckCheck className="w-4 h-4" />
              Mark All as Read
            </Button>
          )}
        </div>

        {/* Section Tabs */}
        <div className="flex gap-2 mb-6 overflow-x-auto pb-2">
          {[
            { key: "all", label: "All" },
            { key: "Profile", label: "Browsing" },
            { key: "System", label: "System" },
          ].map(section => (
            <button
              key={section.key}
              onClick={() => setSelectedSection(section.key)}
              className={`px-4 py-2 rounded-lg text-sm font-medium whitespace-nowrap transition-all ${
                selectedSection === section.key
                  ? "bg-[#00C9A7] text-white"
                  : "bg-white text-[#6B7280] hover:bg-gray-100"
              }`}
            >
              {section.label}
              {sectionCounts[section.key] > 0 && (
                <span className="ml-2 text-xs">({sectionCounts[section.key]})</span>
              )}
            </button>
          ))}
        </div>

        {/* Notifications List */}
        {isLoading ? (
          <div className="flex items-center justify-center py-20">
            <Loader2 className="w-8 h-8 text-[#00C9A7] animate-spin" />
          </div>
        ) : filteredNotifications.length === 0 ? (
          <div className="text-center py-20">
            <Bell className="w-16 h-16 text-[#6B7280] mx-auto mb-4 opacity-50" />
            <h3 className="text-xl font-semibold text-[#333333] mb-2">
              No notifications yet
            </h3>
            <p className="text-[#6B7280]">
              You'll see updates about gigs, projects, and activity here.
            </p>
          </div>
        ) : (
          <div className="space-y-2">
            {filteredNotifications.map((notification) => {
              const Icon = SOURCE_ICONS[notification.source_type] || Bell;
              const isUnread = !notification.is_read;
              const relativeTime = getRelativeTimeString(notification.created_date);

              return (
                <div
                  key={notification.id}
                  onClick={() => handleNotificationClick(notification)}
                  className={`p-4 rounded-xl cursor-pointer transition-all ${
                    isUnread
                      ? "bg-[#00C9A7]/5 border-2 border-[#00C9A7]/20 hover:border-[#00C9A7]/40"
                      : "bg-white border border-gray-200 hover:border-gray-300"
                  }`}
                >
                  <div className="flex gap-4">
                    <div className={`flex-shrink-0 w-10 h-10 rounded-full flex items-center justify-center ${
                      isUnread ? "bg-[#00C9A7]/20" : "bg-gray-100"
                    }`}>
                      <Icon className={`w-5 h-5 ${isUnread ? "text-[#00C9A7]" : "text-[#6B7280]"}`} />
                    </div>

                    <div className="flex-1 min-w-0">
                      <div className="flex items-start justify-between gap-2 mb-1">
                        <h4 className={`text-sm font-semibold ${
                          isUnread ? "text-[#333333]" : "text-[#6B7280]"
                        }`}>
                          {notification.title}
                        </h4>
                        {isUnread && (
                          <div className="w-2 h-2 bg-[#00C9A7] rounded-full flex-shrink-0 mt-1.5" />
                        )}
                      </div>
                      <p className={`text-sm mb-2 ${
                        isUnread ? "text-[#6B7280]" : "text-[#9CA3AF]"
                      }`}>
                        {notification.body}
                      </p>
                      <p className="text-xs text-[#9CA3AF]">
                        {relativeTime}
                      </p>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}