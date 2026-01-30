import { useState } from "react";
import { motion } from "motion/react";
import { User, Hash, GraduationCap } from "lucide-react";

interface VoterCardProps {
  name: string;
  studentId: string;
  department: string;
  hasVoted: boolean;
}

export function VoterCard({ name, studentId, department, hasVoted }: VoterCardProps) {
  const [imgError, setImgError] = useState(false);
  const photoUrl = `/student_photos/${studentId.toLowerCase()}.jpg`;

  return (
    <motion.div
      initial={{ opacity: 0, y: 15, boxShadow: "0 0 0 0 rgba(0, 0, 0, 0)" }}
      animate={{ opacity: 1, y: 0, boxShadow: "0 0 0 0 rgba(0, 0, 0, 0)" }}
      whileHover={{ y: -4, boxShadow: "0 20px 40px -15px rgba(0, 0, 0, 0.15)" }}
      transition={{
        type: "spring",
        stiffness: 300,
        damping: 25
      }}
      className="bg-white rounded-xl shadow-md p-6 border-l-4 border-[#1e3a8a] relative overflow-hidden transition-shadow duration-300"
    >
      <div className="absolute top-0 right-0 w-32 h-32 bg-[#1e3a8a]/5 rounded-full -translate-y-1/2 translate-x-1/2" />

      <div className="relative z-10">
        <div className="flex items-center gap-4 mb-6">
          <div className="w-12 h-12 flex-shrink-0 rounded-lg bg-gradient-to-br from-[#1e3a8a] to-[#2563eb] flex items-center justify-center shadow-sm overflow-hidden border border-white/50">
            {!imgError ? (
              <img
                src={photoUrl}
                alt={name}
                className="w-full h-full object-cover"
                onError={() => setImgError(true)}
              />
            ) : (
              <User className="w-6 h-6 text-white" />
            )}
          </div>
          <div>
            <h3 className="text-xl font-bold text-[#1e3a8a] mb-1">{name}</h3>
            <div className="flex items-center gap-2">
              <span className={`px-2.5 py-0.5 rounded-full text-xs font-semibold tracking-wide uppercase ${hasVoted ? "bg-green-100 text-green-700" : "bg-yellow-100 text-yellow-700"
                }`}>
                {hasVoted ? "Vote Cast" : "Action Required"}
              </span>
            </div>
          </div>
        </div>

        <div className="flex items-center gap-8 pt-2 mt-2 border-t border-gray-100">
          <div>
            <div className="flex items-center text-gray-400 mb-1">
              <Hash className="w-3.5 h-3.5 mr-1.5" />
              <span className="text-[10px] uppercase tracking-wider font-semibold">Student ID</span>
            </div>
            <p className="font-bold text-gray-800 text-lg uppercase">{studentId}</p>
          </div>

          <div className="w-px h-10 bg-gray-200" />

          <div>
            <div className="flex items-center text-gray-400 mb-1">
              <GraduationCap className="w-3.5 h-3.5 mr-1.5" />
              <span className="text-[10px] uppercase tracking-wider font-semibold">Department</span>
            </div>
            <p className="font-bold text-gray-800 text-lg">{department}</p>
          </div>
        </div>
      </div>
    </motion.div>
  );
}
