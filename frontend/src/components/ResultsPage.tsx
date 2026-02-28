import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { Trophy, Share2 } from "lucide-react";
import { Button } from "./ui/button";
import { apiService, ElectionResults } from "../services/api";
import { Header } from "./Header";

interface ResultsPageProps {
  election: any;
  onBack: () => void;
  currentUser: any;
}

export function ResultsPage({
  election,
  onBack,
  currentUser,
}: ResultsPageProps) {

  const [results, setResults] = useState<ElectionResults | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    if (election) loadResults();
  }, [election]);

  const loadResults = async () => {
    try {
      const electionId = election._id || election.id;
      const data = await apiService.getElectionResults(electionId);
      setResults(data);
    } finally {
      setIsLoading(false);
    }
  };

  const winner = results?.results?.[0];
  const standings = results?.results || [];
  const TOTAL_VOTES = results?.totalVotes || 0;

  return (
    <div className="min-h-screen bg-gray-100">

      {/* HEADER (UNCHANGED) */}
      <Header
        title={currentUser?.role === 'admin' ? "Admin Portal" : "Student Portal"}
        userName={currentUser?.fullName || currentUser?.name || "User"}
        onBack={onBack}
      />

      <div className="max-w-7xl mx-auto px-10 pt-32 pb-32 space-y-24">

        {isLoading ? (
          <div className="text-center py-20 text-slate-500">
            Loading Results...
          </div>
        ) : (
          <>
            {/* WINNER CARD */}
            {winner && (
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                className="bg-[#d4af37] rounded-3xl shadow-lg p-10 text-center text-white max-w-5xl mx-auto"
              >
                <div className="flex flex-col items-center gap-3">
                  <div className="flex items-center gap-2">
                    <Trophy className="w-6 h-6" />
                    <span className="text-sm font-semibold uppercase tracking-widest">Winner</span>
                  </div>

                  <h2 className="text-3xl font-bold mt-2">
                    {winner.name}
                  </h2>

                  <p className="text-white/90 text-sm font-medium mb-6 uppercase tracking-wide">
                    {winner.position || "rep"} - {winner.department}
                  </p>

                  <div className="bg-white/20 backdrop-blur-sm rounded-2xl p-6 min-w-[220px]">
                    <div className="text-3xl font-bold mb-1">
                      {winner.votes} votes
                    </div>
                    <div className="text-xs text-white/80 font-medium">
                      ({winner.percentage}% of total votes)
                    </div>
                  </div>
                </div>
              </motion.div>
            )}

            {/* ================= COMPLETE RESULTS ================= */}
            <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-8 max-w-5xl mx-auto w-full">
              <h3 className="text-[#1e3a8a] text-xl font-bold mb-8">
                Complete Results
              </h3>

              <div className="space-y-4">
                {standings.map((c: any, index: number) => (
                  <div
                    key={c._id || index}
                    className="flex items-center justify-between p-5 border border-slate-100 rounded-xl hover:bg-slate-50 transition-all duration-200"
                  >
                    <div className="flex items-center gap-6">
                      <div className="w-12 h-12 flex items-center justify-center flex-shrink-0">
                        {index === 0 ? <span className="text-4xl leading-none">🥇</span> :
                          index === 1 ? <span className="text-4xl leading-none">🥈</span> :
                            index === 2 ? <span className="text-4xl leading-none">🥉</span> :
                              <div className="w-9 h-9 rounded-full bg-slate-100 flex items-center justify-center text-slate-400 font-bold text-sm border border-slate-200">
                                {index + 1}
                              </div>}
                      </div>
                      <div className="flex flex-col">
                        <span className="font-bold text-slate-800 text-lg leading-tight">
                          {c.name}
                        </span>
                        <span className="text-sm font-semibold text-slate-500 uppercase tracking-wide mt-1">
                          {c.position || "rep"} - {c.department}
                        </span>
                      </div>
                    </div>

                    <div className="text-right">
                      <div className="text-[#1e3a8a] font-bold text-2xl leading-none">
                        {c.votes}
                      </div>
                      <div className="text-xs font-bold text-slate-400 mt-1">
                        {c.percentage}%
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
