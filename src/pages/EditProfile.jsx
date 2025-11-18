import React, { useState, useEffect, useCallback, useRef } from "react";
import { base44 } from "@/api/base44Client";
import { useNavigate } from "react-router-dom";
import { createPageUrl } from "@/utils";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { Loader2, Upload, Rocket, Briefcase, MoreVertical, Edit, Trash2, Eye, Heart, Sparkles, Check, Bookmark, AlertCircle, X as XIcon, Play } from "lucide-react";
import { toast } from "sonner";
import AddProjectFlow from "../components/projects/AddProjectFlow";
import GigPostDialog from "../components/gigs/GigPostDialog";
import ProfileReviewModal from "../components/profile/ProfileReviewModal";
import ImageCropModal from "../components/profile/ImageCropModal";
import SkillsDropdown from "../components/profile/SkillsDropdown";
import ProjectViewerModal from "../components/profile/ProjectViewerModal";
import { calculateProfileScore } from "../components/profile/calculateProfileScore";

export default function EditProfile() {
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const [currentUser, setCurrentUser] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [uploadingImage, setUploadingImage] = useState(false);
  const [editingProject, setEditingProject] = useState(null);
  const [editingGig, setEditingGig] = useState(null);
  const [deletingProject, setDeletingProject] = useState(null);
  const [deletingGig, setDeletingGig] = useState(null);
  const [viewingProject, setViewingProject] = useState(null);
  const [isReviewModalOpen, setIsReviewModalOpen] = useState(false);
  const [isGeneratingReview, setIsGeneratingReview] = useState(false);
  const [saveStatus, setSaveStatus] = useState("idle");
  const [saveError, setSaveError] = useState(false);
  const [isCropModalOpen, setIsCropModalOpen] = useState(false);
  const [tempImageUrl, setTempImageUrl] = useState(null);
  const saveTimeoutRef = useRef(null);

  const [formData, setFormData] = useState({
    name: "",
    age: "",
    location: "",
    school_level: "",
    major: "",
    role_type: "",
    has_car: false,
    extra_details: "",
    business_name: "",
    business_industry: "",
    instagram_handle: "",
    tiktok_handle: "",
    linkedin_handle: "",
    website_url: "",
    mainProfilePhoto: "",
    skills: [],
  });

  const cleanSocialHandle = (input) => {
    if (!input) return "";
    let cleaned = input.trim();
    
    if (cleaned.startsWith('@')) {
      cleaned = cleaned.substring(1);
    }
    
    if (cleaned.includes('instagram.com/')) {
      const match = cleaned.match(/instagram\.com\/([^/?]+)/);
      if (match) cleaned = match[1];
    } else if (cleaned.includes('tiktok.com/@')) {
      const match = cleaned.match(/tiktok\.com\/@([^/?]+)/);
      if (match) cleaned = match[1];
    } else if (cleaned.includes('linkedin.com/in/')) {
      const match = cleaned.match(/linkedin\.com\/in\/([^/?]+)/);
      if (match) cleaned = match[1];
    }
    
    return cleaned;
  };

  useEffect(() => {
    const fetchData = async () => {
      try {
        const user = await base44.auth.me();
        setCurrentUser(user);
        console.log("[EditProfile] Current user loaded:", user.email);
        
        setFormData({
          name: user.name || user.full_name || "",
          age: user.age || "",
          location: user.location || "",
          school_level: user.school_level || "",
          major: user.major || "",
          role_type: user.role_type || "",
          has_car: user.has_car || false,
          extra_details: user.extra_details || "",
          business_name: user.business_name || "",
          business_industry: user.business_industry || "",
          instagram_handle: user.instagram_handle || "",
          tiktok_handle: user.tiktok_handle || "",
          linkedin_handle: user.linkedin_handle || "",
          website_url: user.website_url || "",
          mainProfilePhoto: user.mainProfilePhoto || user.profile_image || "",
          skills: user.skills || [],
        });
      } catch (error) {
        console.error("[EditProfile] Auth error:", error);
        base44.auth.redirectToLogin();
      }
      setIsLoading(false);
    };
    fetchData();
  }, []);

  const { data: userProjects = [] } = useQuery({
    queryKey: ['user-projects', currentUser?.email],
    queryFn: async () => {
      if (!currentUser?.email) return [];
      return await base44.entities.Project.filter({ founder_email: currentUser.email }, '-created_date');
    },
    enabled: !!currentUser?.email,
  });

  const { data: userGigs = [] } = useQuery({
    queryKey: ['user-gigs', currentUser?.email],
    queryFn: async () => {
      if (!currentUser?.email) return [];
      return await base44.entities.Gig.filter({ posted_by_email: currentUser.email }, '-created_date');
    },
    enabled: !!currentUser?.email,
  });

  const { data: allProjects = [] } = useQuery({
    queryKey: ['all-projects'],
    queryFn: async () => {
      if (!currentUser?.email) return [];
      return await base44.entities.Project.list('-created_date');
    },
    enabled: !!currentUser?.email,
  });

  const { data: allGigs = [] } = useQuery({
    queryKey: ['all-gigs'],
    queryFn: async () => {
      if (!currentUser?.email) return [];
      return await base44.entities.Gig.list('-created_date');
    },
    enabled: !!currentUser?.email,
  });

  const savedProjects = allProjects.filter(p => p.saves?.includes(currentUser?.email));
  const savedGigs = allGigs.filter(g => g.saves?.includes(currentUser?.email));

  const autoSaveWithRetry = useCallback(async (data, fieldName, retryCount = 0) => {
    const MAX_RETRIES = 3;
    
    console.log(`[AutoSave] Triggered for ${fieldName} with value:`, data[fieldName]);
    
    try {
      const dataToSave = { ...data };

      if (dataToSave.website_url && !dataToSave.website_url.startsWith('http://') && !dataToSave.website_url.startsWith('https://')) {
        dataToSave.website_url = 'https://' + dataToSave.website_url;
      }

      if (fieldName === 'instagram_handle') {
        dataToSave.instagram_handle = cleanSocialHandle(dataToSave.instagram_handle);
      }
      if (fieldName === 'tiktok_handle') {
        dataToSave.tiktok_handle = cleanSocialHandle(dataToSave.tiktok_handle);
      }
      if (fieldName === 'linkedin_handle') {
        dataToSave.linkedin_handle = cleanSocialHandle(dataToSave.linkedin_handle);
      }

      await base44.auth.updateMe(dataToSave);
      
      const updatedUser = await base44.auth.me();
      setCurrentUser(updatedUser);

      console.log(`[AutoSave] Profile updated successfully for ${fieldName}`);
      setSaveStatus("saved");
      setSaveError(false);
      
      if (saveTimeoutRef.current) {
        clearTimeout(saveTimeoutRef.current);
      }
      saveTimeoutRef.current = setTimeout(() => {
        setSaveStatus("idle");
      }, 2000);
      
    } catch (error) {
      console.error(`[AutoSave] Error saving ${fieldName}:`, error);
      
      if (retryCount < MAX_RETRIES) {
        console.log(`[AutoSave] Retrying (${retryCount + 1}/${MAX_RETRIES})...`);
        setSaveStatus("retrying");
        setSaveError(true);
        
        await new Promise(resolve => setTimeout(resolve, 500));
        
        return autoSaveWithRetry(data, fieldName, retryCount + 1);
      } else {
        console.error(`[AutoSave] Failed after ${MAX_RETRIES} retries for ${fieldName}`);
        setSaveStatus("error");
        setSaveError(true);
        toast.error("Issue saving changes. Your edits will retry automatically.", {
          duration: 3000,
        });
      }
    }
  }, [currentUser]);

  const handleFieldChange = useCallback((fieldName, newValue) => {
    console.log(`[EditProfile] Field change detected: ${fieldName}`);
    
    const newData = { ...formData, [fieldName]: newValue };
    setFormData(newData);
    setSaveStatus("saving");
    
    autoSaveWithRetry(newData, fieldName);
  }, [formData, autoSaveWithRetry]);

  const deleteProjectMutation = useMutation({
    mutationFn: async (projectId) => {
      await base44.entities.Project.delete(projectId);
    },
    onSuccess: () => {
      queryClient.invalidateQueries(['user-projects']);
      queryClient.invalidateQueries(['projects']);
      queryClient.invalidateQueries(['all-projects']);
      toast.success("Project deleted successfully");
      setDeletingProject(null);
    },
  });

  const deleteGigMutation = useMutation({
    mutationFn: async (gigId) => {
      await base44.entities.Gig.delete(gigId);
    },
    onSuccess: () => {
      queryClient.invalidateQueries(['user-gigs']);
      queryClient.invalidateQueries(['gigs']);
      queryClient.invalidateQueries(['all-gigs']);
      toast.success("Gig deleted successfully");
      setDeletingGig(null);
    },
  });

  const generateAIReview = async () => {
    if (!currentUser) {
      toast.error("Please save your profile first before getting AI feedback");
      return;
    }

    setIsGeneratingReview(true);
    try {
      const currentProfileData = { ...currentUser, ...formData };
      const scoreData = calculateProfileScore(currentProfileData, userProjects, userGigs);

      const profileData = {
        name: currentProfileData.name || "Not provided",
        has_photo: currentProfileData.mainProfilePhoto ? "Yes" : "No",
        age: currentProfileData.age || "Not provided",
        location: currentProfileData.location || "Not provided",
        role_type: currentProfileData.role_type || "Not provided",
        bio_length: currentProfileData.extra_details?.length || 0,
        bio: currentProfileData.extra_details || "Not provided",
        skills_count: currentProfileData.skills?.length || 0,
        skills: currentProfileData.skills?.length > 0 ? currentProfileData.skills.join(", ") : "None",
        school_level: currentProfileData.school_level || "Not provided",
        major: currentProfileData.major || "Not provided",
        has_external_links: !!(currentProfileData.linkedin_handle || currentProfileData.website_url || currentProfileData.instagram_handle || currentProfileData.tiktok_handle),
        projects_count: userProjects.length,
        gigs_count: userGigs.length,
        score: scoreData.score,
        rating: scoreData.label
      };

      const prompt = `You are a professional profile coach helping students and founders improve their profiles.

Profile Details:
- Name: ${profileData.name}
- Has Profile Photo: ${profileData.has_photo}
- Age: ${profileData.age}
- Location: ${profileData.location}
- Role: ${profileData.role_type}
- Bio Length: ${profileData.bio_length} characters
- Bio: ${profileData.bio}
- Skills (${profileData.skills_count}): ${profileData.skills}
- Education: ${profileData.school_level}
- Major: ${profileData.major}
- Has External Links: ${profileData.has_external_links}
- Projects Posted: ${profileData.projects_count}
- Gigs Posted: ${profileData.gigs_count}
- Current Score: ${profileData.score}/100 (${profileData.rating})

Provide:
1. A brief 1-2 sentence summary highlighting what's strong and what could improve (positive and encouraging tone)
2. 3-6 specific, actionable bullet point suggestions (each one short sentence)

Focus on what's actually missing or weak. Be specific but encouraging. Don't mention things they already have. If they don't have a website, you may suggest adding one but do NOT imply it's required.`;

      const response = await base44.integrations.Core.InvokeLLM({
        prompt: prompt,
        response_json_schema: {
          type: "object",
          properties: {
            summary: {
              type: "string",
              description: "1-2 sentence encouraging summary"
            },
            feedback_points: {
              type: "array",
              items: { type: "string" },
              description: "3-6 specific actionable suggestions"
            }
          },
          required: ["summary", "feedback_points"]
        }
      });

      await base44.auth.updateMe({
        profile_score: scoreData.score,
        profile_rating_label: scoreData.label,
        profile_feedback_summary: response.summary,
        profile_feedback_points: response.feedback_points,
        profile_last_reviewed: new Date().toISOString()
      });

      const updatedUser = await base44.auth.me();
      setCurrentUser(updatedUser);

      toast.success("Profile review generated!");
      setIsReviewModalOpen(true);

    } catch (error) {
      console.error("Error generating review:", error);
      toast.error("Could not generate review. Please try again.");
    }
    setIsGeneratingReview(false);
  };

  const handleImageSelect = (e) => {
    const file = e.target.files[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      setTempImageUrl(event.target.result);
      setIsCropModalOpen(true);
    };
    reader.readAsDataURL(file);
  };

  const handleCropSave = async (croppedBlob) => {
    setUploadingImage(true);
    setSaveStatus("saving");
    setIsCropModalOpen(false);
    console.log("[AutoSave] Uploading cropped main profile photo...");
    
    try {
      const file = new File([croppedBlob], "profile.jpg", { type: "image/jpeg" });
      const { file_url } = await base44.integrations.Core.UploadFile({ file });
      console.log("[AutoSave] Image uploaded:", file_url);
      
      const newData = { ...formData, mainProfilePhoto: file_url };
      setFormData(newData);
      
      await autoSaveWithRetry(newData, "mainProfilePhoto");
      toast.success("Profile photo uploaded!");
    } catch (error) {
      console.error("[AutoSave] Failed to upload image:", error);
      toast.error("Failed to upload image");
      setSaveStatus("error");
      setSaveError(true);
    }
    setUploadingImage(false);
    setTempImageUrl(null);
  };

  const handleRemovePhoto = async () => {
    console.log("[EditProfile] Removing main profile photo");
    setSaveStatus("saving");
    
    const newData = { ...formData, mainProfilePhoto: "" };
    setFormData(newData);
    
    await autoSaveWithRetry(newData, "mainProfilePhoto");
    toast.success("Profile photo removed");
  };

  const handleSkillsChange = (newSkills) => {
    console.log("[EditProfile] Skills updated:", newSkills);
    const newData = { ...formData, skills: newSkills };
    setFormData(newData);
    setSaveStatus("saving");
    autoSaveWithRetry(newData, "skills");
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <Loader2 className="w-8 h-8 text-[#00C9A7] animate-spin" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 py-8 pb-24 md:pb-8">
      <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8">
        <Card className="mb-6 border-2 border-[#00C9A7]/30 shadow-lg bg-gradient-to-br from-white to-[#00C9A7]/5">
          <CardContent className="p-6">
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-2">
                <Sparkles className="w-6 h-6 text-[#00C9A7]" />
                <h3 className="text-xl font-bold text-[#333333]">Profile Strength & AI Feedback</h3>
              </div>
              {currentUser?.profile_score > 0 && (
                <div className="text-right">
                  <div className="text-2xl font-bold text-[#333333]">
                    {currentUser.profile_score}
                  </div>
                  <Badge className={`
                    ${currentUser.profile_rating_label === "Excellent" ? "bg-green-500" : ""}
                    ${currentUser.profile_rating_label === "Good" ? "bg-blue-500" : ""}
                    ${currentUser.profile_rating_label === "Fair" ? "bg-yellow-500" : ""}
                    ${currentUser.profile_rating_label === "Needs Work" ? "bg-red-500" : ""}
                    text-white
                  `}>
                    {currentUser.profile_rating_label}
                  </Badge>
                </div>
              )}
            </div>

            <Button
              onClick={generateAIReview}
              disabled={isGeneratingReview || !currentUser}
              className="w-full bg-[#00C9A7] hover:bg-[#00B396] text-white font-semibold"
              type="button"
            >
              {isGeneratingReview ? (
                <>
                  <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                  Analyzing Your Profile...
                </>
              ) : (
                <>
                  <Sparkles className="w-4 h-4 mr-2" />
                  Get AI Profile Review
                </>
              )}
            </Button>

            {currentUser?.profile_feedback_summary && (
              <div className="mt-4 p-3 bg-white/50 border border-[#00C9A7]/30 rounded-lg">
                <p className="text-sm text-[#333333] italic">
                  "{currentUser.profile_feedback_summary}"
                </p>
              </div>
            )}
          </CardContent>
        </Card>

        <Card className="shadow-[0_4px_12px_rgba(0,0,0,0.10)]">
          <CardHeader>
            <div className="flex items-center justify-between">
              <CardTitle className="text-2xl font-bold text-[#333333]">Edit Your Profile</CardTitle>
              <div className="flex items-center gap-2">
                {saveStatus === "saving" && (
                  <div className="flex items-center gap-2 px-3 py-1 rounded-full bg-blue-50">
                    <Loader2 className="w-4 h-4 text-blue-600 animate-spin" />
                    <span className="text-sm text-blue-600 font-medium">Saving...</span>
                  </div>
                )}
                {saveStatus === "retrying" && (
                  <div className="flex items-center gap-2 px-3 py-1 rounded-full bg-orange-50">
                    <Loader2 className="w-4 h-4 text-orange-600 animate-spin" />
                    <span className="text-sm text-orange-600 font-medium">Retrying...</span>
                  </div>
                )}
                {saveStatus === "saved" && (
                  <div className="flex items-center gap-2 px-3 py-1 rounded-full bg-green-50 animate-fade-in">
                    <Check className="w-4 h-4 text-green-600" />
                    <span className="text-sm text-green-600 font-medium">Saved</span>
                  </div>
                )}
                {saveStatus === "error" && (
                  <div className="flex items-center gap-2 px-3 py-1 rounded-full bg-red-50">
                    <AlertCircle className="w-4 h-4 text-red-600" />
                    <span className="text-sm text-red-600 font-medium">Error</span>
                  </div>
                )}
              </div>
            </div>
          </CardHeader>

          <CardContent>
            <Tabs defaultValue="profile" className="w-full">
              <TabsList className="grid w-full grid-cols-4 mb-6">
                <TabsTrigger value="profile">Profile</TabsTrigger>
                <TabsTrigger value="projects">My Projects</TabsTrigger>
                <TabsTrigger value="gigs">My Gigs</TabsTrigger>
                <TabsTrigger value="saved">Saved</TabsTrigger>
              </TabsList>

              <TabsContent value="profile">
                <div className="space-y-6">
                  <div>
                    <Label className="text-[#333333] font-semibold">Profile Photo</Label>
                    <div className="flex items-center gap-4 mt-2">
                      {formData.mainProfilePhoto ? (
                        <div className="relative">
                          <img
                            src={formData.mainProfilePhoto}
                            alt="Profile"
                            className="w-24 h-24 rounded-full object-cover"
                          />
                          {uploadingImage && (
                            <div className="absolute inset-0 flex items-center justify-center bg-black/50 rounded-full">
                              <Loader2 className="w-6 h-6 text-white animate-spin" />
                            </div>
                          )}
                        </div>
                      ) : (
                        <div className="w-24 h-24 rounded-full bg-gradient-to-br from-[#00C9A7] to-[#00B396] flex items-center justify-center">
                          <span className="text-3xl font-bold text-white">
                            {formData.name?.charAt(0).toUpperCase() || "?"}
                          </span>
                        </div>
                      )}
                      <div className="flex flex-col gap-2">
                        <input
                          type="file"
                          accept="image/*"
                          onChange={handleImageSelect}
                          className="hidden"
                          id="image-upload"
                        />
                        <label htmlFor="image-upload">
                          <Button type="button" variant="outline" asChild disabled={uploadingImage}>
                            <span className="cursor-pointer">
                              {uploadingImage ? (
                                <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                              ) : (
                                <Upload className="w-4 h-4 mr-2" />
                              )}
                              Upload Photo
                            </span>
                          </Button>
                        </label>
                        {formData.mainProfilePhoto && (
                          <Button
                            type="button"
                            variant="outline"
                            onClick={handleRemovePhoto}
                            disabled={uploadingImage}
                            className="text-red-600 hover:text-red-700 hover:bg-red-50"
                          >
                            <XIcon className="w-4 h-4 mr-2" />
                            Remove Photo
                          </Button>
                        )}
                      </div>
                    </div>
                  </div>

                  <div className="grid sm:grid-cols-2 gap-4">
                    <div>
                      <Label htmlFor="name" className="text-[#333333]">Name *</Label>
                      <Input
                        id="name"
                        value={formData.name}
                        onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                        onBlur={(e) => handleFieldChange("name", e.target.value)}
                      />
                    </div>

                    <div>
                      <Label htmlFor="age" className="text-[#333333]">Age *</Label>
                      <Input
                        id="age"
                        type="number"
                        value={formData.age}
                        onChange={(e) => setFormData({ ...formData, age: parseInt(e.target.value) || "" })}
                        onBlur={(e) => handleFieldChange("age", parseInt(e.target.value) || "")}
                      />
                    </div>
                  </div>

                  <div>
                    <Label htmlFor="location" className="text-[#333333]">Location *</Label>
                    <Input
                      id="location"
                      placeholder="City, State"
                      value={formData.location}
                      onChange={(e) => setFormData({ ...formData, location: e.target.value })}
                      onBlur={(e) => handleFieldChange("location", e.target.value)}
                    />
                  </div>

                  <div className="grid sm:grid-cols-2 gap-4">
                    <div>
                      <Label htmlFor="school_level" className="text-[#333333]">School Level *</Label>
                      <Select 
                        value={formData.school_level} 
                        onValueChange={(value) => {
                          setFormData({ ...formData, school_level: value });
                          handleFieldChange("school_level", value);
                        }}
                      >
                        <SelectTrigger id="school_level">
                          <SelectValue placeholder="Select level" />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="Middle School">Middle School</SelectItem>
                          <SelectItem value="High School">High School</SelectItem>
                          <SelectItem value="Undergrad">Undergrad</SelectItem>
                          <SelectItem value="Graduate">Graduate</SelectItem>
                          <SelectItem value="Out of College">Out of College</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>

                    <div>
                      <Label htmlFor="major" className="text-[#333333]">Major</Label>
                      <Input
                        id="major"
                        placeholder="e.g., Computer Science"
                        value={formData.major}
                        onChange={(e) => setFormData({ ...formData, major: e.target.value })}
                        onBlur={(e) => handleFieldChange("major", e.target.value)}
                      />
                    </div>
                  </div>

                  <div>
                    <Label htmlFor="role_type" className="text-[#333333]">Role Type *</Label>
                    <Select 
                      value={formData.role_type} 
                      onValueChange={(value) => {
                        setFormData({ ...formData, role_type: value });
                        handleFieldChange("role_type", value);
                      }}
                    >
                      <SelectTrigger id="role_type">
                        <SelectValue placeholder="Select your role" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="Founder">Founder</SelectItem>
                        <SelectItem value="Student">Student</SelectItem>
                        <SelectItem value="Both">Both</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>

                  {(formData.role_type === "Student" || formData.role_type === "Both") && (
                    <div className="flex items-center gap-2">
                      <input
                        type="checkbox"
                        id="has_car"
                        checked={formData.has_car}
                        onChange={(e) => {
                          setFormData({ ...formData, has_car: e.target.checked });
                          handleFieldChange("has_car", e.target.checked);
                        }}
                        className="w-4 h-4 text-[#00C9A7] rounded"
                      />
                      <Label htmlFor="has_car" className="text-[#333333] cursor-pointer">
                        I have access to a car
                      </Label>
                    </div>
                  )}

                  {(formData.role_type === "Founder" || formData.role_type === "Both") && (
                    <div className="grid sm:grid-cols-2 gap-4">
                      <div>
                        <Label htmlFor="business_name" className="text-[#333333]">Business Name</Label>
                        <Input
                          id="business_name"
                          value={formData.business_name}
                          onChange={(e) => setFormData({ ...formData, business_name: e.target.value })}
                          onBlur={(e) => handleFieldChange("business_name", e.target.value)}
                        />
                      </div>

                      <div>
                        <Label htmlFor="business_industry" className="text-[#333333]">Business Industry</Label>
                        <Select 
                          value={formData.business_industry} 
                          onValueChange={(value) => {
                            setFormData({ ...formData, business_industry: value });
                            handleFieldChange("business_industry", value);
                          }}
                        >
                          <SelectTrigger id="business_industry">
                            <SelectValue placeholder="Select industry" />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="Cleaning & Home Services">Cleaning & Home Services</SelectItem>
                            <SelectItem value="E-commerce">E-commerce</SelectItem>
                            <SelectItem value="Technology / Software / AI">Technology / Software / AI</SelectItem>
                            <SelectItem value="Food & Beverage">Food & Beverage</SelectItem>
                            <SelectItem value="Events / Entertainment">Events / Entertainment</SelectItem>
                            <SelectItem value="Media / Production">Media / Production</SelectItem>
                            <SelectItem value="Fitness / Health / Wellness">Fitness / Health / Wellness</SelectItem>
                            <SelectItem value="Other">Other</SelectItem>
                          </SelectContent>
                        </Select>
                      </div>
                    </div>
                  )}

                  <SkillsDropdown
                    selectedSkills={formData.skills}
                    onSkillsChange={handleSkillsChange}
                    maxSkills={5}
                  />

                  <div>
                    <Label htmlFor="extra_details" className="text-[#333333]">About You</Label>
                    <Textarea
                      id="extra_details"
                      placeholder="Tell others about yourself, your goals, what you're looking for..."
                      value={formData.extra_details}
                      onChange={(e) => setFormData({ ...formData, extra_details: e.target.value })}
                      onBlur={(e) => handleFieldChange("extra_details", e.target.value)}
                      rows={4}
                    />
                  </div>

                  <div className="space-y-3">
                    <Label className="text-[#333333] font-semibold">Social Links</Label>
                    <p className="text-xs text-[#6B7280]">Enter just your username (no @ or URL needed)</p>
                    
                    <div>
                      <Label htmlFor="instagram_handle" className="text-sm text-[#6B7280]">Instagram</Label>
                      <Input
                        id="instagram_handle"
                        type="text"
                        placeholder="Your Instagram username"
                        value={formData.instagram_handle}
                        onChange={(e) => setFormData({ ...formData, instagram_handle: e.target.value })}
                        onBlur={(e) => handleFieldChange("instagram_handle", e.target.value)}
                      />
                    </div>

                    <div>
                      <Label htmlFor="tiktok_handle" className="text-sm text-[#6B7280]">TikTok</Label>
                      <Input
                        id="tiktok_handle"
                        type="text"
                        placeholder="Your TikTok username"
                        value={formData.tiktok_handle}
                        onChange={(e) => setFormData({ ...formData, tiktok_handle: e.target.value })}
                        onBlur={(e) => handleFieldChange("tiktok_handle", e.target.value)}
                      />
                    </div>

                    <div>
                      <Label htmlFor="linkedin_handle" className="text-sm text-[#6B7280]">LinkedIn</Label>
                      <Input
                        id="linkedin_handle"
                        type="text"
                        placeholder="Your LinkedIn URL ending or handle"
                        value={formData.linkedin_handle}
                        onChange={(e) => setFormData({ ...formData, linkedin_handle: e.target.value })}
                        onBlur={(e) => handleFieldChange("linkedin_handle", e.target.value)}
                      />
                    </div>

                    <div>
                      <Label htmlFor="website_url" className="text-sm text-[#6B7280]">Website</Label>
                      <Input
                        id="website_url"
                        type="text"
                        placeholder="https://yourwebsite.com"
                        value={formData.website_url}
                        onChange={(e) => setFormData({ ...formData, website_url: e.target.value })}
                        onBlur={(e) => handleFieldChange("website_url", e.target.value)}
                      />
                    </div>
                  </div>

                  <div className="flex gap-3 pt-4">
                    <Button
                      type="button"
                      variant="outline"
                      onClick={() => navigate(createPageUrl("Home"))}
                      className="flex-1"
                    >
                      Back to Home
                    </Button>
                  </div>
                </div>
              </TabsContent>

              <TabsContent value="projects">
                {userProjects.length === 0 ? (
                  <div className="text-center py-12">
                    <Rocket className="w-16 h-16 text-gray-300 mx-auto mb-4" />
                    <h3 className="text-lg font-semibold text-[#333333] mb-2">No projects yet</h3>
                    <p className="text-[#6B7280] mb-4">You haven't posted any projects yet.</p>
                    <Button onClick={() => navigate(createPageUrl("Projects"))} className="bg-[#00C9A7] hover:bg-[#00B396]">
                      <Rocket className="w-4 h-4 mr-2" />
                      Create Project
                    </Button>
                  </div>
                ) : (
                  <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
                    {userProjects.map((project) => (
                      <ProjectGridItem
                        key={project.id}
                        project={project}
                        onView={() => setViewingProject(project)}
                        onEdit={() => setEditingProject(project)}
                        onDelete={() => setDeletingProject(project)}
                      />
                    ))}
                  </div>
                )}
              </TabsContent>

              <TabsContent value="gigs">
                {userGigs.length === 0 ? (
                  <div className="text-center py-12">
                    <Briefcase className="w-16 h-16 text-gray-300 mx-auto mb-4" />
                    <h3 className="text-lg font-semibold text-[#333333] mb-2">No gigs yet</h3>
                    <p className="text-[#6B7280] mb-4">You haven't posted any gigs yet.</p>
                    <Button onClick={() => navigate(createPageUrl("Gigs"))} className="bg-[#00C9A7] hover:bg-[#00B396]">
                      <Briefcase className="w-4 h-4 mr-2" />
                      Post a Gig
                    </Button>
                  </div>
                ) : (
                  <div className="space-y-4">
                    {userGigs.map((gig) => (
                      <GigCard
                        key={gig.id}
                        gig={gig}
                        onEdit={() => setEditingGig(gig)}
                        onDelete={() => setDeletingGig(gig)}
                      />
                    ))}
                  </div>
                )}
              </TabsContent>

              <TabsContent value="saved">
                <div className="space-y-6">
                  <div>
                    <h3 className="text-lg font-semibold text-[#333333] mb-4 flex items-center gap-2">
                      <Bookmark className="w-5 h-5 text-[#00C9A7]" />
                      Saved Projects ({savedProjects.length})
                    </h3>
                    {savedProjects.length === 0 ? (
                      <p className="text-sm text-[#6B7280] py-4">No saved projects yet.</p>
                    ) : (
                      <div className="space-y-4">
                        {savedProjects.map((project) => (
                          <SavedProjectCard key={project.id} project={project} />
                        ))}
                      </div>
                    )}
                  </div>

                  <div className="border-t border-gray-200 pt-6">
                    <h3 className="text-lg font-semibold text-[#333333] mb-4 flex items-center gap-2">
                      <Bookmark className="w-5 h-5 text-[#00C9A7]" />
                      Saved Gigs ({savedGigs.length})
                    </h3>
                    {savedGigs.length === 0 ? (
                      <p className="text-sm text-[#6B7280] py-4">No saved gigs yet.</p>
                    ) : (
                      <div className="space-y-4">
                        {savedGigs.map((gig) => (
                          <SavedGigCard key={gig.id} gig={gig} />
                        ))}
                      </div>
                    )}
                  </div>
                </div>
              </TabsContent>
            </Tabs>
          </CardContent>
        </Card>
      </div>

      {editingProject && (
        <AddProjectFlow
          isOpen={true}
          onClose={() => setEditingProject(null)}
          currentUser={currentUser}
          editingProject={editingProject}
        />
      )}

      {editingGig && (
        <GigPostDialog
          isOpen={true}
          onClose={() => setEditingGig(null)}
          currentUser={currentUser}
          editingGig={editingGig}
        />
      )}

      {viewingProject && (
        <ProjectViewerModal
          isOpen={true}
          onClose={() => setViewingProject(null)}
          project={viewingProject}
        />
      )}

      <AlertDialog open={!!deletingProject} onOpenChange={() => setDeletingProject(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete Project</AlertDialogTitle>
            <AlertDialogDescription>
              Are you sure you want to remove "{deletingProject?.title}"? This action cannot be undone.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction
              onClick={() => deleteProjectMutation.mutate(deletingProject.id)}
              className="bg-red-600 hover:bg-red-700"
            >
              Delete Project
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      <AlertDialog open={!!deletingGig} onOpenChange={() => setDeletingGig(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete Gig</AlertDialogTitle>
            <AlertDialogDescription>
              Are you sure you want to remove "{deletingGig?.title}"? This action cannot be undone.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction
              onClick={() => deleteGigMutation.mutate(deletingGig.id)}
              className="bg-red-600 hover:bg-red-700"
            >
              Delete Gig
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      <ProfileReviewModal
        isOpen={isReviewModalOpen}
        onClose={() => setIsReviewModalOpen(false)}
        userProfile={currentUser}
      />

      <ImageCropModal
        isOpen={isCropModalOpen}
        onClose={() => {
          setIsCropModalOpen(false);
          setTempImageUrl(null);
        }}
        imageUrl={tempImageUrl}
        onSave={handleCropSave}
      />

      <style jsx>{`
        @keyframes fade-in {
          from { opacity: 0; transform: scale(0.95); }
          to { opacity: 1; transform: scale(1); }
        }
        .animate-fade-in {
          animation: fade-in 0.2s ease-out;
        }
      `}</style>
    </div>
  );
}

function ProjectGridItem({ project, onView, onEdit, onDelete }) {
  const isVideo = project.cover_media && project.cover_media.match(/\.(mp4|mov|webm|m4v)(\?|$)/i);
  
  return (
    <div className="relative group">
      <div
        onClick={onView}
        className="aspect-[9/16] rounded-lg overflow-hidden bg-gray-900 cursor-pointer relative hover:opacity-90 transition-opacity"
      >
        {project.cover_media ? (
          isVideo ? (
            <video src={project.cover_media} className="w-full h-full object-cover" muted />
          ) : (
            <img src={project.cover_media} alt={project.title} className="w-full h-full object-cover" />
          )
        ) : (
          <div className="w-full h-full bg-gradient-to-br from-purple-900 via-blue-900 to-teal-900" />
        )}
        
        {isVideo && (
          <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
            <div className="bg-black/30 rounded-full p-3">
              <Play className="w-6 h-6 text-white" fill="white" />
            </div>
          </div>
        )}

        <div className="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-black/70 to-transparent p-3">
          <p className="text-white text-sm font-medium line-clamp-2">{project.title}</p>
          <div className="flex items-center gap-3 text-xs text-white/80 mt-1">
            <span className="flex items-center gap-1">
              <Eye className="w-3 h-3" />
              {project.views || 0}
            </span>
            <span className="flex items-center gap-1">
              <Heart className="w-3 h-3" />
              {project.likes?.length || 0}
            </span>
          </div>
        </div>
      </div>

      <div className="absolute top-2 right-2 z-10">
        <DropdownMenu>
          <DropdownMenuTrigger asChild onClick={(e) => e.stopPropagation()}>
            <Button 
              variant="ghost" 
              size="icon" 
              className="h-8 w-8 bg-black/50 backdrop-blur-sm hover:bg-black/70 text-white"
            >
              <MoreVertical className="w-4 h-4" />
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end">
            <DropdownMenuItem onClick={(e) => { e.stopPropagation(); onEdit(); }}>
              <Edit className="w-4 h-4 mr-2" />
              Edit
            </DropdownMenuItem>
            <DropdownMenuItem onClick={(e) => { e.stopPropagation(); onDelete(); }} className="text-red-600">
              <Trash2 className="w-4 h-4 mr-2" />
              Delete
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
    </div>
  );
}

function GigCard({ gig, onEdit, onDelete }) {
  return (
    <Card className="hover:shadow-lg transition-shadow">
      <CardContent className="p-4">
        <div className="flex items-start justify-between mb-2">
          <div className="flex-1">
            <h4 className="font-semibold text-[#333333] mb-1">{gig.title}</h4>
            {gig.company_name && <p className="text-sm text-[#6B7280] mb-2">{gig.company_name}</p>}
          </div>
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="ghost" size="icon" className="h-8 w-8">
                <MoreVertical className="w-4 h-4" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              <DropdownMenuItem onClick={onEdit}>
                <Edit className="w-4 h-4 mr-2" />
                Edit
              </DropdownMenuItem>
              <DropdownMenuItem onClick={onDelete} className="text-red-600">
                <Trash2 className="w-4 h-4 mr-2" />
                Delete
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
        {gig.description && <p className="text-sm text-[#6B7280] line-clamp-2">{gig.description}</p>}
      </CardContent>
    </Card>
  );
}

function SavedProjectCard({ project }) {
  const navigate = useNavigate();
  const isVideo = project.cover_media && project.cover_media.match(/\.(mp4|mov|webm|m4v)(\?|$)/i);
  
  return (
    <Card className="hover:shadow-lg transition-shadow cursor-pointer" onClick={() => navigate(createPageUrl("Projects"))}>
      <CardContent className="p-4">
        <div className="flex gap-4">
          <div className="w-24 h-24 rounded-lg overflow-hidden bg-gray-900 flex-shrink-0">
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
            <h4 className="font-semibold text-[#333333] truncate mb-1">{project.title}</h4>
            <p className="text-sm text-[#6B7280] line-clamp-2 mb-2">{project.one_sentence_pitch}</p>
            <div className="flex items-center gap-4 text-xs text-[#6B7280]">
              <span className="flex items-center gap-1">
                <Heart className="w-3 h-3" />
                {project.likes?.length || 0}
              </span>
              <span className="flex items-center gap-1">
                <Eye className="w-3 h-3" />
                {project.views || 0}
              </span>
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}

function SavedGigCard({ gig }) {
  const navigate = useNavigate();
  
  return (
    <Card className="hover:shadow-lg transition-shadow cursor-pointer" onClick={() => navigate(createPageUrl("Gigs"))}>
      <CardContent className="p-4">
        <h4 className="font-semibold text-[#333333] mb-1">{gig.title}</h4>
        {gig.company_name && <p className="text-sm text-[#6B7280] mb-2">{gig.company_name}</p>}
        {gig.description && <p className="text-sm text-[#6B7280] line-clamp-2">{gig.description}</p>}
      </CardContent>
    </Card>
  );
}