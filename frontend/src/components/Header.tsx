import { ArrowLeft, LogOut } from "lucide-react";
import { Button } from "./ui/button";
import collegeLogo from "../assets/college-logo.png";

interface HeaderProps {
    title: string;
    userName: string;
    onBack: () => void;
    buttonText?: string;
    buttonIcon?: React.ReactNode;
}

export function Header({
    title,
    userName,
    onBack,
    buttonText = "Back to Dashboard",
    buttonIcon = <ArrowLeft className="w-4 h-4" />,
}: HeaderProps) {
    return (
        <header className="bg-gradient-to-r from-[#1e3a8a] to-[#3b82f6]/80 shadow-lg border-b-4 border-[#d4af37]">
            <div className="max-w-7xl mx-auto px-6 py-4 flex items-center justify-between">
                {/* LEFT SIDE: Logo & Title */}
                <div className="flex items-center gap-4">
                    <div className="bg-white p-1 rounded-md shadow-sm">
                        <img src={collegeLogo} alt="Logo" className="w-12 h-auto" />
                    </div>
                    <div>
                        <h1 className="text-white font-bold text-xl leading-tight">{title}</h1>
                        <p className="text-[#d4af37] text-xs font-semibold uppercase tracking-wider">
                            Welcome, {userName}
                        </p>
                    </div>
                </div>

                {/* RIGHT SIDE: Action Button */}
                <Button
                    onClick={onBack}
                    variant="outline"
                    className="border-[#d4af37] text-[#d4af37] hover:bg-[#d4af37] hover:text-[#1e3a8a] font-bold shadow-md transition-all duration-300 flex items-center gap-2"
                >
                    {buttonIcon}
                    {buttonText}
                </Button>
            </div>
        </header>
    );
}
