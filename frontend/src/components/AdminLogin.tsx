import { useState } from "react";
import { motion } from "motion/react";
import { ArrowLeft, Mail, Lock, ShieldCheck } from "lucide-react";
import collegeLogo from "../assets/college-logo.png";
import { Button } from "./ui/button";
import { Input } from "./ui/input";
import { Label } from "./ui/label";
import { apiService } from "../services/api";
import { toast } from "sonner";

interface AdminLoginProps {
  onLogin: (userData: any) => void;
  onBack: () => void;
}

export function AdminLogin({ onLogin, onBack }: AdminLoginProps) {
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [isLoading, setIsLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);

    try {
      const response = await apiService.adminLogin(username, password);
      toast.success(response.message);
      onLogin(response.user);
    } catch (error: any) {
      toast.error(error.message || "Login failed");
    } finally {
      setIsLoading(false);
    }
  };


  return (
    <div className="min-h-screen relative overflow-hidden">
      {/* Background */}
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
            <h2 className="text-2xl font-bold text-[#1e3a8a] mb-1">Admin Portal</h2>
            <div className="h-1 w-12 bg-[#d4af37] rounded-full mb-2" />
            <p className="text-gray-500 text-sm">Sign in to manage elections</p>
          </div>


          <form onSubmit={handleSubmit} className="space-y-6">
            <div>
              <Label htmlFor="username">Username</Label>
              <div className="relative mt-2">
                <ShieldCheck className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
                <Input
                  id="username"
                  type="text"
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  placeholder="Enter your admin username"
                  className="pl-10 bg-input-background"
                  required
                />
              </div>
            </div>

            <div>
              <Label htmlFor="password">Password</Label>
              <div className="relative mt-2">
                <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
                <Input
                  id="password"
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Enter your admin password"
                  className="pl-10 bg-input-background"
                  required
                />
              </div>
            </div>

            <Button
              type="submit"
              className="w-full bg-[#1e3a8a] hover:bg-[#1e3a8a]/90"
              disabled={isLoading}
            >
              {isLoading ? "Signing in..." : "Login"}
            </Button>

            <Button
              type="button"
              variant="outline"
              onClick={onBack}
              className="w-full border-[#d4af37] text-[#1e3a8a]"
            >
              <ArrowLeft className="w-4 h-4 mr-2" />
              Back to Portal Selection
            </Button>
          </form>
        </motion.div>
      </div>
    </div>
  );
}
