import { motion } from "motion/react";
import { LogOut } from "lucide-react";
import collegeLogo from "../assets/college-logo.png";
import { Button } from "./ui/button";

interface HeaderProps {
    title: string;
    subtitle?: string;
    onLogout: () => void;
    buttonText?: string;
    buttonIcon?: React.ReactNode;
}

export function Header({ title, subtitle, onLogout, buttonText = "Logout", buttonIcon = <LogOut className="w-4 h-4 mr-2" /> }: HeaderProps) {
    return (
        <header className="bg-gradient-to-r from-[#1e3a8a] to-[#3b82f6]/80 shadow-lg border-b-4 border-[#d4af37]">
            <div className="container mx-auto px-6 py-4">
                <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                        <div className="bg-white p-1 rounded-md shadow-sm">
                            <img src={collegeLogo} alt="Logo" className="w-10 h-auto" />
                        </div>
                        <div>
                            <h1 className="text-white font-bold text-xl leading-tight">{title}</h1>
                            {subtitle && <p className="text-[#d4af37] text-xs font-semibold uppercase tracking-wider">{subtitle}</p>}
                        </div>
                    </div>
                    <Button
                        onClick={onLogout}
                        variant="outline"
                        className="border-[#d4af37] text-[#d4af37] hover:bg-[#d4af37] hover:text-[#1e3a8a] font-bold shadow-md transition-all duration-300"
                    >
                        {buttonIcon}
                        {buttonText}
                    </Button>
                </div>
            </div>
        </header>
    );
}
