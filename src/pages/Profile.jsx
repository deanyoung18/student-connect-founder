import React, { useState, useEffect } from "react";
import { base44 } from "@/api/base44Client";
import { useQuery } from "@tanstack/react-query";
import { useNavigate } from "react-router-dom";
import { createPageUrl } from "@/utils";
import {
  ArrowLeft,
  MapPin,
  GraduationCap,
  Briefcase,
  Car,
  Instagram,
  Linkedin,
  Globe,
  Eye,
  BadgeCheck,
  Loader2,
  Rocket,
  MoreVertical,
  Edit,
  Trash2,
  Heart,
  Settings,
  Users,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

export default function Profile() {
  const navigate = useNavigate();
  const [userId, setUserId] = useState(null);
  const [currentUser, setCurrentUser] = useState(null);

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const id = params.get("userId");

    const fetchCurrentUser = async () => {
      try {
        const user = await base44.auth.me();
        setCurrentUser(user);
        
        // If no userId in URL, use current user's ID
        if (!id) {
          setUserId(user.id);
        } else {
          setUserId(id);
        }
      } catch (error) {
        console.error("Error fetching current user:", error);
      }
    };
    fetchCurrentUser();
  }, []);

  const { data: user, isLoading } = useQuery({
    queryKey: ['user', userId],
    queryFn: async () => {
      const users = await base44.entities.User.filter({ id: userId });
      return users[0];
    },
    enabled: !!userId,
  });

  const { data: userGigs = [] } = useQuery({
    queryKey: ['user-gigs', userId],
    queryFn: async () => {
      if (!userId || !user) return [];
      const allGigs = await base44.entities.Gig.list('-created_date');
      return allGigs.filter(gig => gig.posted_by_email === user?.email);
    },
    enabled: !!userId && !!user,
  });

  const { data: userProjects = [] } = useQuery({
    queryKey: ['user-projects', userId],
    queryFn: async () => {
      if (!userId || !user) return [];
      const allProjects = await base44.entities.Project.list('-created_date');
      return allProjects.filter(project => project.founder_email === user?.email);
    },
    enabled: !!userId && !!user,
  });

  useEffect(() => {
    if (userId && currentUser && user) {
      incrementProfileView(userId, currentUser, user);
    }
  }, [userId, currentUser, user]);

  const incrementProfileView = async (profileId, viewer, profileOwner) => {
    try {
      if (viewer.id === profileOwner.id) return;

      const profileViewers = profileOwner.profileViewers || [];
      const hasAlreadyViewed = profileViewers.includes(viewer.id);

      if (!hasAlreadyViewed) {
        await base44.entities.User.update(profileId, {
          profile_views: (profileOwner.profile_views || 0) + 1,
          profileViewers: [...profileViewers, viewer.id]
        });
      }
    } catch (error) {
      console.error("Error tracking profile view:", error);
    }
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-gray-50">
        <Loader2 className="w-8 h-8 text-[#00C9A7] animate-spin" />
      </div>
    );
  }

  if (!user) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-gray-50 px-4">
        <div className="text-center">
          <h2 className="text-2xl font-bold text-[#333333] mb-4">User not found</h2>
          <Button onClick={() => navigate(createPageUrl("Home"))}>
            Back to Browse
          </Button>
        </div>
      </div>
    );
  }

  const isOwnProfile = currentUser && currentUser.id === user.id;
  const showBackButton = new URLSearchParams(window.location.search).get("userId");

  const getRoleBadgeColor = (role) => {
    if (role === "Founder") return "bg-purple-100 text-purple-800 border-purple-200";
    if (role === "Student") return "bg-blue-100 text-blue-800 border-blue-200";
    return "bg-[#00C9A7]/10 text-[#00C9A7] border-[#00C9A7]/30";
  };

  const profilePhoto = user.mainProfilePhoto || user.profile_image;

  return (
    <div className="min-h-screen bg-gray-50 py-4 md:py-8 pb-20 md:pb-8">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between mb-4 md:mb-6">
          {showBackButton && (
            <Button
              variant="ghost"
              onClick={() => navigate(-1)}
              className="gap-2"
            >
              <ArrowLeft className="w-4 h-4" />
              <span className="hidden sm:inline">Back</span>
            </Button>
          )}
          
          {isOwnProfile && (
            <Button
              variant="outline"
              onClick={() => navigate(createPageUrl("EditProfile"))}
              className="gap-2 ml-auto"
            >
              <Settings className="w-4 h-4" />
              <span className="hidden sm:inline">Edit Profile</span>
            </Button>
          )}
        </div>

        <Card className="shadow-[0_4px_12px_rgba(0,0,0,0.10)]">
          <CardContent className="p-4 sm:p-6 md:p-8">
            {/* Profile Header */}
            <div className="flex flex-col items-center text-center sm:flex-row sm:items-start sm:text-left gap-4 sm:gap-6 mb-6 sm:mb-8">
              {profilePhoto ? (
                <img
                  src={profilePhoto}
                  alt={user.name}
                  className="w-24 h-24 sm:w-32 sm:h-32 md:w-40 md:h-40 rounded-full object-cover border-4 border-[#00C9A7]/20 flex-shrink-0"
                />
              ) : (
                <div className="w-24 h-24 sm:w-32 sm:h-32 md:w-40 md:h-40 rounded-full bg-gradient-to-br from-[#00C9A7] to-[#00B396] flex items-center justify-center flex-shrink-0">
                  <span className="text-3xl sm:text-4xl md:text-5xl font-bold text-white">
                    {user.name?.charAt(0).toUpperCase()}
                  </span>
                </div>
              )}

              <div className="flex-1 min-w-0">
                <div className="flex items-center justify-center sm:justify-start gap-2 mb-2 flex-wrap">
                  <h1 className="text-2xl sm:text-3xl font-bold text-[#333333]">{user.name}</h1>
                  {(user.verified_student || user.verified_founder) && (
                    <BadgeCheck className="w-6 h-6 sm:w-7 sm:h-7 text-[#00C9A7] fill-[#00C9A7]/20 flex-shrink-0" />
                  )}
                </div>

                <div className="flex flex-wrap items-center justify-center sm:justify-start gap-2 text-[#6B7280] mb-3 sm:mb-4">
                  {user.age && <span className="text-base sm:text-lg">{user.age} years old</span>}
                  {user.age && user.location && <span className="hidden sm:inline">•</span>}
                  {user.location && (
                    <div className="flex items-center gap-1">
                      <MapPin className="w-4 h-4 flex-shrink-0" />
                      <span className="text-sm sm:text-base">{user.location}</span>
                    </div>
                  )}
                </div>

                <div className="flex flex-wrap gap-2 mb-3 sm:mb-4 justify-center sm:justify-start">
                  {user.role_type && (
                    <Badge className={`${getRoleBadgeColor(user.role_type)} border text-sm sm:text-base px-3 py-1`}>
                      {user.role_type}
                    </Badge>
                  )}

                  {user.verified_student && (
                    <Badge className="bg-blue-50 text-blue-700 border-blue-200 border text-xs sm:text-sm">
                      ✓ Verified Student
                    </Badge>
                  )}

                  {user.verified_founder && (
                    <Badge className="bg-purple-50 text-purple-700 border-purple-200 border text-xs sm:text-sm">
                      ✓ Verified Founder
                    </Badge>
                  )}
                </div>

                <div className="flex items-center justify-center sm:justify-start gap-2 text-sm text-[#6B7280]">
                  <Eye className="w-4 h-4 flex-shrink-0" />
                  <span>{user.profile_views || 0} profile views</span>
                </div>
              </div>
            </div>

            <ProfileDetails user={user} />

            {/* Interests Received Section (only show on own profile) */}
            {isOwnProfile && (
              <>
                <Separator className="my-4 sm:my-6" />
                <InterestsSection user={user} />
              </>
            )}

            {/* Gigs Section */}
            <Separator className="my-4 sm:my-6" />
            <div>
              <h3 className="text-base sm:text-lg font-semibold text-[#333333] mb-3 sm:mb-4 flex items-center gap-2">
                <Briefcase className="w-4 h-4 sm:w-5 sm:h-5 text-[#00C9A7] flex-shrink-0" />
                Gigs ({userGigs.length})
              </h3>
              {userGigs.length === 0 ? (
                <p className="text-sm text-[#6B7280] py-4">No gigs posted yet.</p>
              ) : (
                <div className="space-y-3">
                  {userGigs.map((gig) => (
                    <GigItem key={gig.id} gig={gig} isOwnProfile={isOwnProfile} />
                  ))}
                </div>
              )}
            </div>

            {/* Projects Section */}
            <Separator className="my-4 sm:my-6" />
            <div>
              <h3 className="text-base sm:text-lg font-semibold text-[#333333] mb-3 sm:mb-4 flex items-center gap-2">
                <Rocket className="w-4 h-4 sm:w-5 sm:h-5 text-[#00C9A7] flex-shrink-0" />
                Projects ({userProjects.length})
              </h3>
              {userProjects.length === 0 ? (
                <p className="text-sm text-[#6B7280] py-4">No projects posted yet.</p>
              ) : (
                <div className="space-y-3">
                  {userProjects.map((project) => (
                    <ProjectItem key={project.id} project={project} isOwnProfile={isOwnProfile} />
                  ))}
                </div>
              )}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

function ProfileDetails({ user }) {
  const getInstagramUrl = (handle) => handle ? `https://instagram.com/${handle}` : null;
  const getTikTokUrl = (handle) => handle ? `https://tiktok.com/@${handle}` : null;
  const getLinkedInUrl = (handle) => handle ? `https://www.linkedin.com/in/${handle}` : null;

  const instagramUrl = getInstagramUrl(user.instagram_handle);
  const tiktokUrl = getTikTokUrl(user.tiktok_handle);
  const linkedinUrl = getLinkedInUrl(user.linkedin_handle);

  return (
    <>
      <Separator className="my-4 sm:my-6" />

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 sm:gap-6 mb-4 sm:mb-6">
        {user.school_level && (
          <div className="flex items-start gap-3">
            <GraduationCap className="w-4 h-4 sm:w-5 sm:h-5 text-[#00C9A7] mt-1 flex-shrink-0" />
            <div className="min-w-0">
              <p className="text-xs sm:text-sm text-[#6B7280]">School Level</p>
              <p className="text-sm sm:text-base font-semibold text-[#333333] break-words">{user.school_level}</p>
            </div>
          </div>
        )}

        {user.major && (
          <div className="flex items-start gap-3">
            <GraduationCap className="w-4 h-4 sm:w-5 sm:h-5 text-[#00C9A7] mt-1 flex-shrink-0" />
            <div className="min-w-0">
              <p className="text-xs sm:text-sm text-[#6B7280]">Major</p>
              <p className="text-sm sm:text-base font-semibold text-[#333333] break-words">{user.major}</p>
            </div>
          </div>
        )}

        {user.business_name && (user.role_type === "Founder" || user.role_type === "Both") && (
          <div className="flex items-start gap-3">
            <Briefcase className="w-4 h-4 sm:w-5 sm:h-5 text-[#00C9A7] mt-1 flex-shrink-0" />
            <div className="min-w-0">
              <p className="text-xs sm:text-sm text-[#6B7280]">Business</p>
              <p className="text-sm sm:text-base font-semibold text-[#333333] break-words">{user.business_name}</p>
            </div>
          </div>
        )}

        {user.business_industry && (user.role_type === "Founder" || user.role_type === "Both") && (
          <div className="flex items-start gap-3">
            <Briefcase className="w-4 h-4 sm:w-5 sm:h-5 text-[#00C9A7] mt-1 flex-shrink-0" />
            <div className="min-w-0">
              <p className="text-xs sm:text-sm text-[#6B7280]">Industry</p>
              <p className="text-sm sm:text-base font-semibold text-[#333333] break-words">{user.business_industry}</p>
            </div>
          </div>
        )}

        {user.has_car && (user.role_type === "Student" || user.role_type === "Both") && (
          <div className="flex items-start gap-3">
            <Car className="w-4 h-4 sm:w-5 sm:h-5 text-green-600 mt-1 flex-shrink-0" />
            <div className="min-w-0">
              <p className="text-xs sm:text-sm text-[#6B7280]">Transportation</p>
              <p className="text-sm sm:text-base font-semibold text-green-700">Has a car</p>
            </div>
          </div>
        )}
      </div>

      {user.skills && user.skills.length > 0 && (
        <>
          <Separator className="my-4 sm:my-6" />
          <div>
            <h3 className="text-base sm:text-lg font-semibold text-[#333333] mb-3">Skills</h3>
            <div className="flex flex-wrap gap-2">
              {user.skills.map((skill, idx) => (
                <Badge key={idx} variant="outline" className="text-xs sm:text-sm px-2 sm:px-3 py-1">
                  {skill}
                </Badge>
              ))}
            </div>
          </div>
        </>
      )}

      {user.extra_details && (
        <>
          <Separator className="my-4 sm:my-6" />
          <div>
            <h3 className="text-base sm:text-lg font-semibold text-[#333333] mb-3">About</h3>
            <p className="text-sm sm:text-base text-[#6B7280] whitespace-pre-wrap leading-relaxed break-words">
              {user.extra_details}
            </p>
          </div>
        </>
      )}

      {(instagramUrl || tiktokUrl || linkedinUrl || user.website_url) && (
        <>
          <Separator className="my-4 sm:my-6" />
          <div>
            <h3 className="text-base sm:text-lg font-semibold text-[#333333] mb-4">Connect</h3>
            <div className="flex flex-wrap gap-2 sm:gap-3">
              {instagramUrl && (
                <a
                  href={instagramUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center gap-2 px-3 sm:px-4 py-2 bg-gradient-to-br from-purple-500 to-pink-500 text-white rounded-lg hover:shadow-lg transition-all text-sm"
                >
                  <Instagram className="w-4 h-4 sm:w-5 sm:h-5 flex-shrink-0" />
                  Instagram
                </a>
              )}

              {tiktokUrl && (
                <a
                  href={tiktokUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center gap-2 px-3 sm:px-4 py-2 bg-black text-white rounded-lg hover:shadow-lg transition-all text-sm"
                >
                  <svg className="w-4 h-4 sm:w-5 sm:h-5 flex-shrink-0" viewBox="0 0 24 24" fill="currentColor">
                    <path d="M19.59 6.69a4.83 4.83 0 0 1-3.77-4.25V2h-3.45v13.67a2.89 2.89 0 0 1-5.2 1.74 2.89 2.89 0 0 1 2.31-4.64 2.93 2.93 0 0 1 .88.13V9.4a6.84 6.84 0 0 0-1-.05A6.33 6.33 0 0 0 5 20.1a6.34 6.34 0 0 0 10.86-4.43v-7a8.16 8.16 0 0 0 4.77 1.52v-3.4a4.85 4.85 0 0 1-1-.1z"/>
                  </svg>
                  TikTok
                </a>
              )}

              {linkedinUrl && (
                <a
                  href={linkedinUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center gap-2 px-3 sm:px-4 py-2 bg-[#0077B5] text-white rounded-lg hover:shadow-lg transition-all text-sm"
                >
                  <Linkedin className="w-4 h-4 sm:w-5 sm:h-5 flex-shrink-0" />
                  LinkedIn
                </a>
              )}

              {user.website_url && (
                <a
                  href={user.website_url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center gap-2 px-3 sm:px-4 py-2 bg-[#6B7280] text-white rounded-lg hover:shadow-lg transition-all text-sm"
                >
                  <Globe className="w-4 h-4 sm:w-5 sm:h-5 flex-shrink-0" />
                  Website
                </a>
              )}
            </div>
          </div>
        </>
      )}
    </>
  );
}

function GigItem({ gig, isOwnProfile }) {
  return (
    <Card className="hover:shadow-md transition-shadow">
      <CardContent className="p-3 sm:p-4">
        <div className="flex items-start justify-between gap-2">
          <div className="flex-1 min-w-0">
            <h4 className="text-sm sm:text-base font-semibold text-[#333333] mb-1 break-words">{gig.title}</h4>
            {gig.company_name && (
              <p className="text-xs sm:text-sm text-[#6B7280] mb-2 break-words">{gig.company_name}</p>
            )}
            {gig.description && (
              <p className="text-xs sm:text-sm text-[#6B7280] line-clamp-2 break-words">{gig.description}</p>
            )}
          </div>
          {isOwnProfile && (
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="ghost" size="icon" className="h-8 w-8 flex-shrink-0">
                  <MoreVertical className="w-4 h-4" />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end">
                <DropdownMenuItem>
                  <Edit className="w-4 h-4 mr-2" />
                  Edit
                </DropdownMenuItem>
                <DropdownMenuItem className="text-red-600">
                  <Trash2 className="w-4 h-4 mr-2" />
                  Delete
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          )}
        </div>
      </CardContent>
    </Card>
  );
}

function InterestsSection({ user }) {
  const navigate = useNavigate();
  
  const { data: receivedInterests = [] } = useQuery({
    queryKey: ['received-interests', user?.email],
    queryFn: async () => {
      if (!user?.email) return [];
      return await base44.entities.Interest.filter({
        creator_email: user.email,
        is_active: true
      }, '-created_date');
    },
    enabled: !!user?.email,
  });

  const { data: allGigs = [] } = useQuery({
    queryKey: ['all-gigs-for-interests'],
    queryFn: async () => {
      return await base44.entities.Gig.list();
    },
    enabled: receivedInterests.length > 0,
  });

  const { data: allProjects = [] } = useQuery({
    queryKey: ['all-projects-for-interests'],
    queryFn: async () => {
      return await base44.entities.Project.list();
    },
    enabled: receivedInterests.length > 0,
  });

  const { data: allUsers = [] } = useQuery({
    queryKey: ['all-users-for-interests'],
    queryFn: async () => {
      return await base44.entities.User.list();
    },
    enabled: receivedInterests.length > 0,
  });

  if (receivedInterests.length === 0) {
    return null;
  }

  return (
    <div>
      <h3 className="text-base sm:text-lg font-semibold text-[#333333] mb-3 sm:mb-4 flex items-center gap-2">
        <Users className="w-4 h-4 sm:w-5 sm:h-5 text-[#00C9A7] flex-shrink-0" />
        People Interested in Your Content ({receivedInterests.length})
      </h3>
      <div className="space-y-3">
        {receivedInterests.map((interest) => {
          const interestedUser = allUsers.find(u => u.email === interest.interested_user_email);
          const relatedGig = interest.target_gig_id ? allGigs.find(g => g.id === interest.target_gig_id) : null;
          const relatedProject = interest.target_project_id ? allProjects.find(p => p.id === interest.target_project_id) : null;
          
          if (!interestedUser) return null;

          return (
            <Card key={interest.id} className="hover:shadow-md transition-shadow cursor-pointer" onClick={() => navigate(`${createPageUrl("Profile")}?userId=${interestedUser.id}`)}>
              <CardContent className="p-3 sm:p-4">
                <div className="flex items-start gap-3">
                  {interestedUser.mainProfilePhoto ? (
                    <img
                      src={interestedUser.mainProfilePhoto}
                      alt={interestedUser.name}
                      className="w-12 h-12 rounded-full object-cover flex-shrink-0"
                    />
                  ) : (
                    <div className="w-12 h-12 rounded-full bg-gradient-to-br from-[#00C9A7] to-[#00B396] flex items-center justify-center flex-shrink-0">
                      <span className="text-lg font-bold text-white">
                        {interestedUser.name?.charAt(0).toUpperCase() || "?"}
                      </span>
                    </div>
                  )}
                  <div className="flex-1 min-w-0">
                    <h4 className="text-sm font-semibold text-[#333333] mb-1">{interest.interested_user_name || interestedUser.name}</h4>
                    <p className="text-xs text-[#6B7280] mb-1">
                      Interested in: {relatedGig?.title || relatedProject?.title || "Unknown"}
                    </p>
                    <p className="text-xs text-[#9CA3AF]">
                      {new Date(interest.created_date).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}
                    </p>
                  </div>
                </div>
              </CardContent>
            </Card>
          );
        })}
      </div>
    </div>
  );
}

function ProjectItem({ project, isOwnProfile }) {
  const isVideo = project.cover_media && project.cover_media.match(/\.(mp4|mov|webm|m4v)(\?|$)/i);
  
  return (
    <Card className="hover:shadow-md transition-shadow">
      <CardContent className="p-3 sm:p-4">
        <div className="flex gap-3 sm:gap-4">
          <div className="w-16 h-16 sm:w-20 sm:h-20 rounded-lg overflow-hidden bg-gray-900 flex-shrink-0">
            {project.cover_media ? (
              isVideo ? (
                <video src={project.cover_media} className="w-full h-full object-cover" muted />
              ) : (
                <img src={project.cover_media} alt={project.title} className="w-full h-full object-cover" />
              )
            ) : (
              <div className="w-full h-full bg-gradient-to-br from-purple-900 via-blue-900 to-teal-900" />
            )}
          </div>
          <div className="flex-1 min-w-0">
            <div className="flex items-start justify-between mb-1 gap-2">
              <h4 className="text-sm sm:text-base font-semibold text-[#333333] break-words flex-1">{project.title}</h4>
              {isOwnProfile && (
                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <Button variant="ghost" size="icon" className="h-8 w-8 flex-shrink-0">
                      <MoreVertical className="w-4 h-4" />
                    </Button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent align="end">
                    <DropdownMenuItem>
                      <Edit className="w-4 h-4 mr-2" />
                      Edit
                    </DropdownMenuItem>
                    <DropdownMenuItem className="text-red-600">
                      <Trash2 className="w-4 h-4 mr-2" />
                      Delete
                    </DropdownMenuItem>
                  </DropdownMenuContent>
                </DropdownMenu>
              )}
            </div>
            <p className="text-xs sm:text-sm text-[#6B7280] line-clamp-2 mb-2 break-words">{project.one_sentence_pitch}</p>
            <div className="flex items-center gap-3 sm:gap-4 text-xs text-[#6B7280]">
              <span className="flex items-center gap-1">
                <Heart className="w-3 h-3 flex-shrink-0" />
                {project.likes?.length || 0}
              </span>
              <span className="flex items-center gap-1">
                <Eye className="w-3 h-3 flex-shrink-0" />
                {project.views || 0}
              </span>
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}