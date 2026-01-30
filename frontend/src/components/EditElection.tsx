import { useState, useEffect } from "react";
import { motion } from "motion/react";
import { Calendar, FileText, Clock } from "lucide-react";
import { Button } from "./ui/button";
import { CreateElectionData, Election } from "../services/api";

interface EditElectionProps {
  election: Election | null;
  onSubmit: (electionData: CreateElectionData) => Promise<void>;
  onCancel: () => void;
}

export function EditElection({ election, onSubmit, onCancel }: EditElectionProps) {
  const [formData, setFormData] = useState<CreateElectionData>({
    title: "",
    description: "",
    startDate: "",
    endDate: "",
  });
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    if (election) {
      // Format dates for datetime-local input
      const formatDateTime = (dateString: string) => {
        const date = new Date(dateString);
        if (isNaN(date.getTime())) return "";
        // Offset the date by the timezone to get local time in ISO format
        const localDate = new Date(date.getTime() - date.getTimezoneOffset() * 60000);
        return localDate.toISOString().slice(0, 16);
      };

      setFormData({
        title: election.title,
        description: election.description,
        startDate: formatDateTime(election.startDate),
        endDate: formatDateTime(election.endDate),
      });
    }
  }, [election]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    console.log('[SUBMIT] Edit Election clicked');

    const startDate = new Date(formData.startDate);
    const endDate = new Date(formData.endDate);

    if (!formData.title.trim() || !formData.description.trim() || !formData.startDate || !formData.endDate) {
      console.warn('[SUBMIT] Validation failed: missing fields');
      alert("Please fill in all fields");
      return;
    }

    if (isNaN(startDate.getTime()) || isNaN(endDate.getTime())) {
      console.warn('[SUBMIT] Validation failed: invalid dates');
      alert("Please enter valid dates");
      return;
    }

    if (startDate >= endDate) {
      console.warn('[SUBMIT] Validation failed: end <= start');
      alert("End date must be after start date");
      return;
    }

    try {
      setIsSubmitting(true);

      // Ensure we are working with valid date objects
      const finalStart = new Date(formData.startDate);
      const finalEnd = new Date(formData.endDate);

      const submissionData = {
        title: formData.title.trim(),
        description: formData.description.trim(),
        startDate: finalStart.toISOString(),
        endDate: finalEnd.toISOString()
      };

      console.log('[SUBMIT] Sending to backend:', submissionData);
      await onSubmit(submissionData);
      console.log('[SUBMIT] Submission successful');
      // onSubmit is handled by the parent, but we can assume success if no error thrown
    } catch (error) {
      console.error("[SUBMIT] Error updating election:", error);
    } finally {
      setIsSubmitting(false);
    }
  };

  if (!election) {
    return null;
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -20 }}
      transition={{ duration: 0.3 }}
      className="bg-white rounded-lg shadow-md p-6"
    >
      <div className="mb-6">
        <div className="flex justify-between items-center mb-2">
          <h3 className="text-2xl font-bold text-[#1e3a8a]">Edit Election</h3>
          <span className={`px-2 py-0.5 rounded text-xs font-bold uppercase ${election.status === 'Ongoing' ? 'bg-green-100 text-green-700' :
              election.status === 'Upcoming' ? 'bg-blue-100 text-blue-700' :
                'bg-gray-100 text-gray-700'
            }`}>
            {election.status}
          </span>
        </div>
        <p className="text-gray-600">
          Update the election details below.
        </p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            <FileText className="w-4 h-4 inline mr-2" />
            Election Title
          </label>
          <input
            type="text"
            value={formData.title}
            onChange={(e) => setFormData({ ...formData, title: e.target.value })}
            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-[#1e3a8a]"
            placeholder="Enter election title"
            required
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            <FileText className="w-4 h-4 inline mr-2" />
            Description
          </label>
          <textarea
            value={formData.description}
            onChange={(e) => setFormData({ ...formData, description: e.target.value })}
            rows={4}
            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-[#1e3a8a]"
            placeholder="Enter election description"
            required
          />
        </div>

        <div className="grid md:grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              <Calendar className="w-4 h-4 inline mr-2" />
              Start Date & Time
            </label>
            <input
              type="datetime-local"
              value={formData.startDate}
              onChange={(e) => setFormData({ ...formData, startDate: e.target.value })}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-[#1e3a8a]"
              required
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              <Clock className="w-4 h-4 inline mr-2" />
              End Date & Time
            </label>
            <input
              type="datetime-local"
              value={formData.endDate}
              onChange={(e) => setFormData({ ...formData, endDate: e.target.value })}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-[#1e3a8a]"
              required
            />
          </div>
        </div>

        <div className="flex gap-4 pt-4">
          <Button
            type="submit"
            disabled={isSubmitting}
            className="flex-1 bg-[#1e3a8a] hover:bg-[#1e3a8a]/90"
          >
            {isSubmitting ? "Updating..." : "Update Election"}
          </Button>
          <Button
            type="button"
            variant="outline"
            onClick={onCancel}
            className="flex-1 border-gray-300 text-gray-700 hover:bg-gray-50"
          >
            Cancel
          </Button>
        </div>
      </form>
    </motion.div>
  );
}