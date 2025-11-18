import React, { useState, useEffect } from "react";
import { base44 } from "@/api/base44Client";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Loader2 } from "lucide-react";
import { toast } from "sonner";

const INDUSTRY_OPTIONS = [
  "Marketing & Advertising",
  "Social Media & Content Creation",
  "Software & Web Development",
  "Data & Analytics",
  "Design & Creative Services",
  "Sales & Business Development",
  "Finance & Accounting",
  "Consulting & Strategy",
  "Operations & Logistics",
  "Customer Service & Support",
  "Education & Tutoring",
  "Events & Hospitality",
  "Media & Entertainment",
  "Product Management",
  "Research & Analysis",
  "Nonprofit & Social Impact",
  "Healthcare & Life Sciences",
  "Legal & Compliance",
  "Real Estate",
  "E-commerce & Retail",
  "Engineering & Hardware",
  "Startups & Entrepreneurship",
  "Other"
];

export default function GigPostDialog({ isOpen, onClose, currentUser, editingGig }) {
  const queryClient = useQueryClient();
  const [formData, setFormData] = useState({
    title: "",
    description: "",
    company_name: "",
    expected_length: "",
    industry: "",
    paymentType: "Per Job",
    paymentAmount: "",
    time_commitment: "Flexible",
    location_address: "",
    location_type: "Remote",
    start_date: "",
    company_type: "Student-run startup",
    experience_level: "No experience required",
    active: true,
  });

  useEffect(() => {
    if (editingGig) {
      setFormData({
        title: editingGig.title || "",
        description: editingGig.description || "",
        company_name: editingGig.company_name || "",
        expected_length: editingGig.expected_length || editingGig.opportunity_type || "",
        industry: editingGig.industry || "",
        paymentType: editingGig.paymentType || "Per Job",
        paymentAmount: editingGig.paymentAmount ? String(editingGig.paymentAmount) : "",
        time_commitment: editingGig.time_commitment || "Flexible",
        location_address: editingGig.location_address || "",
        location_type: editingGig.location_type || "Remote",
        start_date: editingGig.start_date || "",
        company_type: editingGig.company_type || "Student-run startup",
        experience_level: editingGig.experience_level || "No experience required",
        active: editingGig.active !== undefined ? editingGig.active : true,
      });
    }
  }, [editingGig]);

  useEffect(() => {
    if (formData.expected_length === "One-time gig (1 day)") {
      setFormData(prev => ({ ...prev, time_commitment: "One-time task" }));
    }
  }, [formData.expected_length]);

  const isTimeCommitmentDisabled = formData.expected_length === "One-time gig (1 day)";

  const generateSummary = async (description) => {
    if (!description || description.trim().length < 3) {
      return "";
    }

    try {
      const response = await base44.integrations.Core.InvokeLLM({
        prompt: `You are writing a concise summary for a gig posting. Generate a single-line summary (8-14 words) that explains what the person will be doing. Focus only on the core task. Do not mention pay, dates, names, or add information not in the description. Be neutral and clear.

Description: "${description}"

Summary:`,
        response_json_schema: {
          type: "object",
          properties: {
            summary: { type: "string" }
          }
        }
      });

      return response.summary || "";
    } catch (error) {
      console.error("Failed to generate summary:", error);
      return "";
    }
  };

  const saveGigMutation = useMutation({
    mutationFn: async (gigData) => {
      const summary = await generateSummary(gigData.description);
      const dataWithSummary = { ...gigData, summary };

      if (editingGig) {
        return base44.entities.Gig.update(editingGig.id, dataWithSummary);
      } else {
        return base44.entities.Gig.create(dataWithSummary);
      }
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['gigs'] });
      queryClient.invalidateQueries({ queryKey: ['user-gigs'] });
      onClose();
      resetForm();
      toast.success(editingGig ? "Gig updated successfully!" : "Gig posted successfully!");
    },
  });

  const resetForm = () => {
    setFormData({
      title: "",
      description: "",
      company_name: "",
      expected_length: "",
      industry: "",
      paymentType: "Per Job",
      paymentAmount: "",
      time_commitment: "Flexible",
      location_address: "",
      location_type: "Remote",
      start_date: "",
      company_type: "Student-run startup",
      experience_level: "No experience required",
      active: true,
    });
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    
    if (!formData.expected_length) {
      toast.error("Please select an expected length for this gig");
      return;
    }

    if (!formData.industry) {
      toast.error("Please select an industry");
      return;
    }

    if (formData.paymentAmount && isNaN(parseFloat(formData.paymentAmount))) {
      toast.error("Please enter a valid payment amount");
      return;
    }

    const dataToSubmit = {
      ...formData,
      paymentAmount: formData.paymentAmount ? parseFloat(formData.paymentAmount) : undefined,
      posted_by_name: editingGig ? editingGig.posted_by_name : (currentUser?.full_name || currentUser?.name || "Anonymous"),
      posted_by_email: editingGig ? editingGig.posted_by_email : currentUser?.email,
    };
    saveGigMutation.mutate(dataToSubmit);
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-3xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>{editingGig ? "Edit Gig" : "Post a New Gig"}</DialogTitle>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-4 mt-4">
          <div className="grid sm:grid-cols-2 gap-4">
            <div>
              <Label htmlFor="title">Gig Title *</Label>
              <Input
                id="title"
                placeholder="e.g., Social Media Manager Needed"
                value={formData.title}
                onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                required
              />
            </div>

            <div>
              <Label htmlFor="company_name">Company Name</Label>
              <Input
                id="company_name"
                placeholder="Your company or project"
                value={formData.company_name}
                onChange={(e) => setFormData({ ...formData, company_name: e.target.value })}
              />
            </div>
          </div>

          <div>
            <Label htmlFor="description">Description *</Label>
            <Textarea
              id="description"
              placeholder="Describe the role, responsibilities, and expectations..."
              value={formData.description}
              onChange={(e) => setFormData({ ...formData, description: e.target.value })}
              rows={4}
              required
            />
          </div>

          <div>
            <Label htmlFor="industry">Industry *</Label>
            <Select value={formData.industry} onValueChange={(value) => setFormData({ ...formData, industry: value })} required>
              <SelectTrigger id="industry">
                <SelectValue placeholder="Select an industry" />
              </SelectTrigger>
              <SelectContent>
                {INDUSTRY_OPTIONS.map((industry) => (
                  <SelectItem key={industry} value={industry}>
                    {industry}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="grid sm:grid-cols-2 gap-4">
            <div>
              <Label htmlFor="expected_length">Expected Length *</Label>
              <Select value={formData.expected_length} onValueChange={(value) => setFormData({ ...formData, expected_length: value })} required>
                <SelectTrigger id="expected_length">
                  <SelectValue placeholder="Select expected length" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="One-time gig (1 day)">One-time gig (1 day)</SelectItem>
                  <SelectItem value="Short project (2–7 days)">Short project (2–7 days)</SelectItem>
                  <SelectItem value="Weekly help (1–3 weeks)">Weekly help (1–3 weeks)</SelectItem>
                  <SelectItem value="Summer gig (1–3 months)">Summer gig (1–3 months)</SelectItem>
                  <SelectItem value="Ongoing (Flexible / longer term)">Ongoing (Flexible / longer term)</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div>
              <Label htmlFor="time_commitment">Time Commitment</Label>
              <Select 
                value={formData.time_commitment} 
                onValueChange={(value) => setFormData({ ...formData, time_commitment: value })}
                disabled={isTimeCommitmentDisabled}
              >
                <SelectTrigger id="time_commitment" disabled={isTimeCommitmentDisabled}>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="One-time task">One-time task</SelectItem>
                  <SelectItem value="Less than 5 hours/week">Less than 5 hours/week</SelectItem>
                  <SelectItem value="5–10 hours/week">5–10 hours/week</SelectItem>
                  <SelectItem value="10–20 hours/week">10–20 hours/week</SelectItem>
                  <SelectItem value="20+ hours/week">20+ hours/week</SelectItem>
                  <SelectItem value="Flexible">Flexible</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>

          <div>
            <Label className="mb-2 block">Compensation Details</Label>
            <div className="grid sm:grid-cols-2 gap-4">
              <div>
                <Label htmlFor="paymentType" className="text-sm text-[#6B7280]">Payment Type</Label>
                <div className="flex gap-2 mt-2">
                  <Button
                    type="button"
                    variant={formData.paymentType === "Hourly" ? "default" : "outline"}
                    className={`flex-1 ${formData.paymentType === "Hourly" ? "bg-[#00C9A7] hover:bg-[#00B396]" : ""}`}
                    onClick={() => setFormData({ ...formData, paymentType: "Hourly" })}
                  >
                    Hourly
                  </Button>
                  <Button
                    type="button"
                    variant={formData.paymentType === "Per Job" ? "default" : "outline"}
                    className={`flex-1 ${formData.paymentType === "Per Job" ? "bg-[#00C9A7] hover:bg-[#00B396]" : ""}`}
                    onClick={() => setFormData({ ...formData, paymentType: "Per Job" })}
                  >
                    Per Job
                  </Button>
                </div>
              </div>

              <div>
                <Label htmlFor="paymentAmount" className="text-sm text-[#6B7280]">
                  {formData.paymentType === "Hourly" ? "Hourly Rate ($)" : "Total Amount ($)"}
                </Label>
                <div className="relative mt-2">
                  <span className="absolute left-3 top-1/2 -translate-y-1/2 text-[#6B7280]">$</span>
                  <Input
                    id="paymentAmount"
                    type="number"
                    step="0.01"
                    min="0"
                    placeholder="0.00"
                    value={formData.paymentAmount}
                    onChange={(e) => setFormData({ ...formData, paymentAmount: e.target.value })}
                    className="pl-7"
                  />
                </div>
              </div>
            </div>
          </div>

          <div className="grid sm:grid-cols-2 gap-4">
            <div>
              <Label htmlFor="location_type">Location Type</Label>
              <Select value={formData.location_type} onValueChange={(value) => setFormData({ ...formData, location_type: value })}>
                <SelectTrigger id="location_type">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="Remote">Remote</SelectItem>
                  <SelectItem value="Hybrid">Hybrid</SelectItem>
                  <SelectItem value="In-person">In-person</SelectItem>
                </SelectContent>
              </Select>
            </div>

            {(formData.location_type === "Hybrid" || formData.location_type === "In-person") && (
              <div>
                <Label htmlFor="location_address">Location Address</Label>
                <Input
                  id="location_address"
                  placeholder="City, State or full address"
                  value={formData.location_address}
                  onChange={(e) => setFormData({ ...formData, location_address: e.target.value })}
                />
              </div>
            )}
          </div>

          <div className="grid sm:grid-cols-2 gap-4">
            <div>
              <Label htmlFor="start_date">Start Date</Label>
              <Input
                id="start_date"
                type="date"
                value={formData.start_date}
                onChange={(e) => setFormData({ ...formData, start_date: e.target.value })}
              />
            </div>

            <div>
              <Label htmlFor="company_type">Company Type</Label>
              <Select value={formData.company_type} onValueChange={(value) => setFormData({ ...formData, company_type: value })}>
                <SelectTrigger id="company_type">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="Student-run startup">Student-run startup</SelectItem>
                  <SelectItem value="Early-stage startup">Early-stage startup</SelectItem>
                  <SelectItem value="Small business">Small business</SelectItem>
                  <SelectItem value="Campus organization">Campus organization</SelectItem>
                  <SelectItem value="Solo founder">Solo founder</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>

          <div>
            <Label htmlFor="experience_level">Experience Level</Label>
            <Select value={formData.experience_level} onValueChange={(value) => setFormData({ ...formData, experience_level: value })}>
              <SelectTrigger id="experience_level">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="No experience required">No experience required</SelectItem>
                <SelectItem value="Beginner">Beginner</SelectItem>
                <SelectItem value="Intermediate">Intermediate</SelectItem>
                <SelectItem value="Advanced">Advanced</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div className="flex gap-3 pt-4">
            <Button
              type="button"
              variant="outline"
              onClick={onClose}
              className="flex-1"
            >
              Cancel
            </Button>
            <Button
              type="submit"
              disabled={saveGigMutation.isPending}
              className="flex-1 bg-[#00C9A7] hover:bg-[#00B396]"
            >
              {saveGigMutation.isPending ? (
                <>
                  <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                  {editingGig ? "Updating..." : "Posting..."}
                </>
              ) : (
                editingGig ? "Update Gig" : "Post Gig"
              )}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}