import { useState } from "react";
import { motion } from "motion/react";
import { ArrowLeft, Calendar, FileText } from "lucide-react";
import { Button } from "./ui/button";
import { Input } from "./ui/input";
import { Label } from "./ui/label";
import { Textarea } from "./ui/textarea";
import { toast } from "sonner";

interface CreateElectionProps {
  onBackToElections: () => void;
  onSubmit: (election: {
    title: string;
    description: string;
    startDate: string;
    endDate: string;
  }) => Promise<void> | void;
}

export function CreateElection({ onSubmit, onBackToElections }: CreateElectionProps) {
  const [formData, setFormData] = useState({
    title: "",
    description: "",
    startDate: "",
    endDate: "",
  });
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true); // Set submitting state to true at the start

    const start = new Date(formData.startDate);
    const end = new Date(formData.endDate);
    const now = new Date();

    if (isNaN(start.getTime()) || isNaN(end.getTime())) {
      toast.error("Please enter valid dates");
      setIsSubmitting(false); // Reset submitting state on validation error
      return;
    }

    if (end <= start) {
      toast.error("End date must be after start date");
      setIsSubmitting(false); // Reset submitting state on validation error
      return;
    }

    // Allow a small buffer for "now"
    // if (start < new Date(now.getTime() - 300000)) { // 5 min buffer
    //   toast.error("Start date cannot be in the past");
    //   return;
    try {
      await onSubmit({
        ...formData,
        startDate: new Date(formData.startDate).toISOString(),
        endDate: new Date(formData.endDate).toISOString()
      });
      toast.success("Election created successfully!");
      setFormData({ title: "", description: "", startDate: "", endDate: "" });
    } catch (error) {
      console.error("Failed to create election:", error);
      toast.error("Failed to create election. Please try again.");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="bg-white rounded-lg shadow-md p-8"
    >
      <div className="mb-6">
        <Button
          onClick={onBackToElections}
          variant="outline"
          size="sm"
          className="h-8 border-[#1e3a8a] text-[#1e3a8a] hover:bg-[#1e3a8a] hover:text-white px-3"
        >
          <ArrowLeft className="w-4 h-4 mr-1.5" />
          Back
        </Button>
      </div>
      <h3 className="text-[#1e3a8a] mb-6">Create New Election</h3>

      <form onSubmit={handleSubmit} className="space-y-6">
        <div>
          <Label htmlFor="title">Election Title</Label>
          <div className="relative mt-2">
            <FileText className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
            <Input
              id="title"
              type="text"
              value={formData.title}
              onChange={(e) => setFormData({ ...formData, title: e.target.value })}
              placeholder="e.g., Student Council Election 2025"
              className="pl-10 bg-input-background"
              required
            />
          </div>
        </div>

        <div>
          <Label htmlFor="description">Description</Label>
          <Textarea
            id="description"
            value={formData.description}
            onChange={(e) => setFormData({ ...formData, description: e.target.value })}
            placeholder="Describe the election purpose and rules..."
            className="mt-2 bg-input-background min-h-[100px]"
            required
          />
        </div>

        <div className="grid md:grid-cols-2 gap-6">
          <div>
            <Label htmlFor="startDate">Start Date & Time</Label>
            <div className="relative mt-2">
              <Calendar className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
              <Input
                id="startDate"
                type="datetime-local"
                value={formData.startDate}
                onChange={(e) => setFormData({ ...formData, startDate: e.target.value })}
                className="pl-10 bg-input-background"
                required
              />
            </div>
          </div>

          <div>
            <Label htmlFor="endDate">End Date & Time</Label>
            <div className="relative mt-2">
              <Calendar className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
              <Input
                id="endDate"
                type="datetime-local"
                value={formData.endDate}
                onChange={(e) => setFormData({ ...formData, endDate: e.target.value })}
                className="pl-10 bg-input-background"
                required
              />
            </div>
          </div>
        </div>

        <Button
          type="submit"
          disabled={isSubmitting}
          className="w-full bg-[#1e3a8a] hover:bg-[#1e3a8a]/90"
        >
          {isSubmitting ? "Creating..." : "Create Election"}
        </Button>
      </form>
    </motion.div>
  );
}
