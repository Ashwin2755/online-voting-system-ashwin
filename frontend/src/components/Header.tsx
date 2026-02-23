import { ArrowLeft } from "lucide-react";
import { Button } from "./ui/button";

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
        <header className="bg-gradient-to-r from-indigo-700 to-indigo-500 text-white shadow-md">
            <div className="max-w-7xl mx-auto px-6 py-5 flex items-center justify-between">
                {/* LEFT SIDE */}
                <div>
                    <h1 className="text-xl font-semibold">{title}</h1>
                    <p className="text-sm text-indigo-100">
                        Welcome, <span className="font-semibold">{userName}</span>
                    </p>
                </div>

                {/* RIGHT SIDE */}
                <Button
                    onClick={onBack}
                    className="bg-white text-indigo-700 hover:bg-indigo-100 px-5 py-2 rounded-lg font-semibold flex items-center gap-2 transition-colors"
                >
                    {buttonIcon}
                    {buttonText}
                </Button>
            </div>
        </header>
    );
}
