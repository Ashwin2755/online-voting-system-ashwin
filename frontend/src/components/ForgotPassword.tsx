import { useState } from "react";
import { motion } from "motion/react";
import { Mail, ArrowLeft, CheckCircle } from "lucide-react";
import collegeLogo from "../assets/college-logo.png";
import { Button } from "./ui/button";
import { Input } from "./ui/input";
import { Label } from "./ui/label";
import { apiService } from "../services/api";

interface ForgotPasswordProps {
  onBack: () => void;
  onSuccess: () => void;
}

export function ForgotPassword({ onBack, onSuccess }: ForgotPasswordProps) {
  const [email, setEmail] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');
  const [isSent, setIsSent] = useState(false);

  const handleSendLink = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (!email.trim()) {
      setError('Please enter your email address');
      return;
    }

    if (!email.includes('@') || !email.includes('.')) {
      setError('Please enter a valid email address');
      return;
    }

    try {
      setIsLoading(true);
      await apiService.forgotPassword(email.trim());
      setIsSent(true);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to send reset link');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen relative overflow-hidden">
      {/* Background - Same as StudentLogin */}
      <div className="absolute inset-0 bg-gradient-to-br from-[#d4af37] via-[#d4af37]/90 to-[#1e3a8a]" />

      {/* Content */}
      <div className="relative z-10 min-h-screen flex items-center justify-center p-6">
        <motion.div
          initial={{ opacity: 0, y: 30, scale: 0.98 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
          className="bg-white rounded-2xl shadow-2xl p-8 w-full max-w-md"
        >
          {/* Logo Header */}
          <div className="flex flex-col items-center justify-center mb-6">
            <div className="w-14 h-14 bg-gradient-to-br from-[#1e3a8a] to-[#d4af37] rounded-xl p-0.5 shadow-lg mb-4">
              <div className="w-full h-full bg-white rounded-xl flex items-center justify-center">
                <img src={collegeLogo} alt="College Logo" className="w-10 h-auto" />
              </div>
            </div>
            <h2 className="text-2xl font-bold text-[#1e3a8a] mb-1">
              Reset Password
            </h2>
            <div className="h-1 w-12 bg-[#d4af37] rounded-full mb-2" />
            <p className="text-gray-500 text-sm text-center">
              {isSent
                ? 'Check your email for the reset link'
                : 'Enter your email to receive a magic link'
              }
            </p>
          </div>

          {/* Error Message */}
          {error && (
            <div className="mb-4 p-3 bg-red-50 border border-red-200 rounded-md">
              <p className="text-red-600 text-sm">{error}</p>
            </div>
          )}

          {!isSent ? (
            <form onSubmit={handleSendLink} className="space-y-6">
              <div>
                <Label htmlFor="email">Email Address</Label>
                <div className="relative mt-2">
                  <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
                  <Input
                    id="email"
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="Enter your registered email"
                    className="pl-10 bg-input-background"
                    required
                  />
                </div>
              </div>
              <Button
                type="submit"
                disabled={isLoading}
                className="w-full bg-[#1e3a8a] hover:bg-[#1e3a8a]/90"
              >
                {isLoading ? 'Sending...' : 'Send Magic Link'}
              </Button>
            </form>
          ) : (
            <div className="text-center space-y-6">
              <div className="bg-green-50 p-6 rounded-lg border border-green-100">
                <CheckCircle className="w-12 h-12 text-green-500 mx-auto mb-3" />
                <p className="text-green-800 font-medium">Link Sent!</p>
                <p className="text-green-600 text-sm mt-2">
                  We've sent a password reset link to <br /><strong>{email}</strong>
                </p>
              </div>
              <p className="text-xs text-gray-400">
                This link will expire in 15 minutes.
              </p>
            </div>
          )}

          {/* Back Button */}
          <Button
            type="button"
            variant="ghost"
            onClick={onBack}
            className="w-full text-gray-600 mt-6"
          >
            <ArrowLeft className="w-4 h-4 mr-2" />
            Back to Login
          </Button>
        </motion.div>
      </div>
    </div>
  );
}