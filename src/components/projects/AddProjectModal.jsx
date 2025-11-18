import React, { useState } from "react";
import { base44 } from "@/api/base44Client";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { Loader2, Upload, X } from "lucide-react";
import { toast } from "sonner";

const SKILL_OPTIONS = [
  "Marketing", "Design", "Coding", "Social Media", "Data Analysis",
  "Content Writing", "Video Editing", "Photography", "SEO", "Sales"
];

const TECH_OPTIONS = [
  "React", "Node.js", "Python", "Firebase", "AWS", "Shopify", "WordPress", "Flutter", "Swift"
];

export default function AddProjectModal({ isOpen, onClose, currentUser }) {
  const queryClient = useQueryClient();
  const [uploading, setUploading] = useState(false);

  const [formData, setFormData] = useState({
    title: "",
    cover_media: "",
    one_sentence_pitch: "",
    description: "",
    category: "Tech",
    skills_needed: [],
    tech_stack: [],
    looking_for_roles: [],
  });

  const createProjectMutation = useMutation({
    mutationFn: (projectData) => base44.entities.Project.create(projectData),
    onSuccess: () => {
      queryClient.invalidateQueries(['projects']);
      onClose();
      resetForm();
      toast.success("Project added successfully!");
    },
  });

  const resetForm = () => {
    setFormData({
      title: "",
      cover_media: "",
      one_sentence_pitch: "",
      description: "",
      category: "Tech",
      skills_needed: [],
      tech_stack: [],
      looking_for_roles: [],
    });
  };

  const handleImageUpload = async (e) => {
    const file = e.target.files[0];
    if (!file) return;

    setUploading(true);
    try {
      const { file_url } = await base44.integrations.Core.UploadFile({ file });
      setFormData({ ...formData, cover_media: file_url });
      toast.success("Image uploaded!");
    } catch (error) {
      toast.error("Failed to upload image");
    }
    setUploading(false);
  };

  const toggleSkill = (skill) => {
    if (formData.skills_needed.includes(skill)) {
      setFormData({ ...formData, skills_needed: formData.skills_needed.filter(s => s !== skill) });
    } else {
      setFormData({ ...formData, skills_needed: [...formData.skills_needed, skill] });
    }
  };

  const toggleTech = (tech) => {
    if (formData.tech_stack.includes(tech)) {
      setFormData({ ...formData, tech_stack: formData.tech_stack.filter(t => t !== tech) });
    } else {
      setFormData({ ...formData, tech_stack: [...formData.tech_stack, tech] });
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    createProjectMutation.mutate({
      ...formData,
      founder_email: currentUser.email,
      founder_name: currentUser.full_name,
      likes: [],
      saves: [],
      views: 0,
      interested_count: 0,
    });
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Add Your Project</DialogTitle>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-4 mt-4">
          {/* Cover Image */}
          <div>
            <Label>Cover Image *</Label>
            <div className="mt-2">
              {formData.cover_media ? (
                <div className="relative">
                  <img src={formData.cover_media} alt="Cover" className="w-full h-48 object-cover rounded-lg" />
                  <Button
                    type="button"
                    variant="destructive"
                    size="icon"
                    className="absolute top-2 right-2"
                    onClick={() => setFormData({ ...formData, cover_media: "" })}
                  >
                    <X className="w-4 h-4" />
                  </Button>
                </div>
              ) : (
                <div>
                  <input
                    type="file"
                    accept="image/*"
                    onChange={handleImageUpload}
                    className="hidden"
                    id="cover-upload"
                  />
                  <label htmlFor="cover-upload">
                    <Button type="button" variant="outline" asChild disabled={uploading}>
                      <span className="cursor-pointer">
                        {uploading ? <Loader2 className="w-4 h-4 mr-2 animate-spin" /> : <Upload className="w-4 h-4 mr-2" />}
                        Upload Cover
                      </span>
                    </Button>
                  </label>
                </div>
              )}
            </div>
          </div>

          <div>
            <Label htmlFor="title">Project Title *</Label>
            <Input
              id="title"
              value={formData.title}
              onChange={(e) => setFormData({ ...formData, title: e.target.value })}
              placeholder="Give your project a catchy name"
              required
            />
          </div>

          <div>
            <Label htmlFor="pitch">One-Sentence Pitch *</Label>
            <Input
              id="pitch"
              value={formData.one_sentence_pitch}
              onChange={(e) => setFormData({ ...formData, one_sentence_pitch: e.target.value })}
              placeholder="Describe your project in one sentence"
              required
            />
          </div>

          <div>
            <Label htmlFor="description">Full Description</Label>
            <Textarea
              id="description"
              value={formData.description}
              onChange={(e) => setFormData({ ...formData, description: e.target.value })}
              placeholder="Tell the full story of your project..."
              rows={4}
            />
          </div>

          <div>
            <Label htmlFor="category">Category</Label>
            <Select value={formData.category} onValueChange={(value) => setFormData({ ...formData, category: value })}>
              <SelectTrigger id="category">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="Tech">Tech</SelectItem>
                <SelectItem value="Social Impact">Social Impact</SelectItem>
                <SelectItem value="E-commerce">E-commerce</SelectItem>
                <SelectItem value="Health">Health</SelectItem>
                <SelectItem value="Education">Education</SelectItem>
                <SelectItem value="Creative">Creative</SelectItem>
                <SelectItem value="Other">Other</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div>
            <Label>Skills Needed</Label>
            <div className="flex flex-wrap gap-2 mt-2">
              {SKILL_OPTIONS.map((skill) => (
                <Badge
                  key={skill}
                  variant={formData.skills_needed.includes(skill) ? "default" : "outline"}
                  className={`cursor-pointer ${formData.skills_needed.includes(skill) ? "bg-[#00C9A7] hover:bg-[#00B396]" : ""}`}
                  onClick={() => toggleSkill(skill)}
                >
                  {skill}
                  {formData.skills_needed.includes(skill) && <X className="w-3 h-3 ml-1" />}
                </Badge>
              ))}
            </div>
          </div>

          <div>
            <Label>Tech Stack</Label>
            <div className="flex flex-wrap gap-2 mt-2">
              {TECH_OPTIONS.map((tech) => (
                <Badge
                  key={tech}
                  variant={formData.tech_stack.includes(tech) ? "default" : "outline"}
                  className={`cursor-pointer ${formData.tech_stack.includes(tech) ? "bg-purple-600 hover:bg-purple-700" : ""}`}
                  onClick={() => toggleTech(tech)}
                >
                  {tech}
                  {formData.tech_stack.includes(tech) && <X className="w-3 h-3 ml-1" />}
                </Badge>
              ))}
            </div>
          </div>

          <div className="flex gap-3 pt-4">
            <Button type="button" variant="outline" onClick={onClose} className="flex-1">
              Cancel
            </Button>
            <Button
              type="submit"
              disabled={createProjectMutation.isPending}
              className="flex-1 bg-[#00C9A7] hover:bg-[#00B396]"
            >
              {createProjectMutation.isPending ? (
                <>
                  <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                  Adding...
                </>
              ) : (
                "Add Project"
              )}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}