import { useState, useEffect } from "react";
import { motion } from "motion/react";
import { Key, ArrowLeft, CheckCircle, Eye, EyeOff } from "lucide-react";
import collegeLogo from "../assets/college-logo.png";
import { Button } from "./ui/button";
import { Input } from "./ui/input";
import { Label } from "./ui/label";
import { apiService } from "../services/api";

interface ResetPasswordProps {
    token?: string;
    email?: string;
    onBack: () => void;
    onSuccess: () => void;
}

export function ResetPassword({ token: propToken, email: propEmail, onBack, onSuccess }: ResetPasswordProps) {
    const [newPassword, setNewPassword] = useState('');
    const [confirmPassword, setConfirmPassword] = useState('');
    const [showPassword, setShowPassword] = useState(false);
    const [showConfirmPassword, setShowConfirmPassword] = useState(false);
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState('');
    const [token, setToken] = useState('');
    const [email, setEmail] = useState('');

    useEffect(() => {
        // Use props if available, otherwise parse from URL
        if (propToken) setToken(propToken);
        if (propEmail) setEmail(propEmail);

        if (!propToken && !propEmail) {
            const params = new URLSearchParams(window.location.search);
            const tokenParam = params.get('token');
            const emailParam = params.get('email');

            if (tokenParam) setToken(tokenParam);
            if (emailParam) setEmail(emailParam);

            if (!tokenParam) {
                setError("Invalid or missing reset link. Please try again.");
            }
        }
    }, [propToken, propEmail]);

    const handleResetPassword = async (e: React.FormEvent) => {
        e.preventDefault();
        setError('');

        if (!token) {
            setError('Missing reset token. Please click the link in your email again.');
            return;
        }

        // Strict validation
        if (!newPassword || !newPassword.trim()) {
            setError('Please enter a new password');
            return;
        }

        if (newPassword.length < 6) {
            setError('Password must be at least 6 characters long');
            return;
        }

        if (newPassword !== confirmPassword) {
            setError('Passwords do not match');
            return;
        }

        try {
            setIsLoading(true);
            await apiService.resetPasswordWithToken(token, email, newPassword);
            onSuccess();
        } catch (err) {
            setError(err instanceof Error ? err.message : 'Failed to reset password');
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
                            Create New Password
                        </h2>
                        <div className="h-1 w-12 bg-[#d4af37] rounded-full mb-2" />
                        <p className="text-gray-500 text-sm text-center">
                            Please enter your new password below.
                        </p>
                    </div>

                    {/* Error Message */}
                    {error && (
                        <div className="mb-4 p-3 bg-red-50 border border-red-200 rounded-md">
                            <p className="text-red-600 text-sm">{error}</p>
                        </div>
                    )}

                    <form onSubmit={handleResetPassword} className="space-y-6">
                        <div>
                            <Label htmlFor="newPassword">New Password</Label>
                            <div className="relative mt-2">
                                <Key className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
                                <Input
                                    id="newPassword"
                                    type={showPassword ? 'text' : 'password'}
                                    value={newPassword}
                                    onChange={(e) => setNewPassword(e.target.value)}
                                    placeholder="Enter new password"
                                    className="pl-10 pr-12 bg-input-background"
                                    required
                                />
                                <button
                                    type="button"
                                    onClick={() => setShowPassword(!showPassword)}
                                    className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600"
                                >
                                    {showPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                                </button>
                            </div>
                        </div>
                        <div>
                            <Label htmlFor="confirmPassword">Confirm Password</Label>
                            <div className="relative mt-2">
                                <Key className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
                                <Input
                                    id="confirmPassword"
                                    type={showConfirmPassword ? 'text' : 'password'}
                                    value={confirmPassword}
                                    onChange={(e) => setConfirmPassword(e.target.value)}
                                    placeholder="Confirm new password"
                                    className="pl-10 pr-12 bg-input-background"
                                    required
                                />
                                <button
                                    type="button"
                                    onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                                    className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600"
                                >
                                    {showConfirmPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                                </button>
                            </div>
                        </div>
                        <Button
                            type="submit"
                            disabled={isLoading}
                            className="w-full bg-[#1e3a8a] hover:bg-[#1e3a8a]/90"
                        >
                            {isLoading ? 'Resetting...' : 'Reset Password'}
                        </Button>
                    </form>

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
