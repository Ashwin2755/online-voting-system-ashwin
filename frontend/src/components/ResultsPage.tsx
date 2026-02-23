import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import {
  Trophy,
  CheckCircle2,
  Share2
} from "lucide-react";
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
    } catch (error) {
      console.error(error);
    } finally {
      setIsLoading(false);
    }
  };

  const winner = results?.results?.[0];
  const standings = results?.results || [];
  const TOTAL_VOTES = results?.totalVotes || 0;

  return (
    <div className="min-h-screen bg-gray-100">

      {/* HEADER */}
      <Header
        title={currentUser?.role === 'admin' ? "Admin Portal" : "Student Portal"}
        userName={currentUser?.fullName || currentUser?.name || "User"}
        onBack={onBack}
      />
      <div className="max-w-7xl mx-auto px-6 py-10 space-y-12">

        {isLoading ? (
          <div className="text-center py-20 text-slate-500">
            Loading Results...
          </div>
        ) : (
          <>
            {/* WINNER CARD */}
            {winner && (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="bg-white rounded-2xl border border-slate-200 shadow-sm p-10 text-center"
              >
                <Trophy className="w-10 h-10 text-indigo-600 mx-auto mb-4" />

                <p className="text-xs uppercase tracking-widest text-indigo-600 font-semibold">
                  Elected Representative
                </p>

                <h2 className="text-3xl font-bold mt-2">
                  {winner.name}
                </h2>

                <p className="text-slate-500 mt-2 mb-8">
                  {winner.position} • {winner.percentage}% Majority
                </p>

                {/* MAIN STATS */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-8 max-w-4xl mx-auto">

                  <div>
                    <div className="text-3xl font-bold text-indigo-600">
                      {winner.percentage}%
                    </div>
                    <div className="text-xs uppercase text-slate-400 mt-1">
                      Vote Share
                    </div>
                  </div>

                  <div>
                    <div className="text-3xl font-bold text-slate-900">
                      {winner.votes}
                    </div>
                    <div className="text-xs uppercase text-slate-400 mt-1">
                      Total Votes
                    </div>
                  </div>

                  <div>
                    <div className="text-3xl font-bold text-slate-900">
                      {winner.department}
                    </div>
                    <div className="text-xs uppercase text-slate-400 mt-1">
                      Department
                    </div>
                  </div>

                </div>

                {/* SHARE BUTTON */}
                <div className="mt-8">
                  <Button
                    className="bg-indigo-600 hover:bg-indigo-700 text-white px-6 py-3 rounded-lg font-semibold flex items-center gap-2 mx-auto"
                    onClick={() => {
                      if (navigator.share) {
                        navigator.share({
                          title: election.title,
                          text: `${winner.name} won with ${winner.votes} votes`,
                          url: window.location.href,
                        });
                      } else {
                        navigator.clipboard.writeText(window.location.href);
                        alert("Link copied!");
                      }
                    }}
                  >
                    <Share2 className="w-4 h-4" />
                    Share Result
                  </Button>
                </div>
              </motion.div>
            )}

            {/* QUICK STATS */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <StatCard title="Participation" value={`${TOTAL_VOTES} Votes`} />
              <StatCard title="Candidates" value={standings.length} />
              <StatCard title="Status" value="Finalized" />
            </div>

            {/* TABLE */}
            <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-8">

              <div className="flex justify-between items-center mb-6">
                <h3 className="text-xl font-bold text-slate-900">
                  Election Standings
                </h3>
                <span className="text-xs uppercase bg-slate-100 px-3 py-1 rounded-full text-slate-500 font-semibold">
                  Real-time Feed
                </span>
              </div>

              <div className="overflow-x-auto">
                <table className="w-full table-fixed border-collapse">

                  <thead>
                    <tr className="border-b border-slate-200 text-xs uppercase text-slate-400">
                      <th className="pb-4 w-20 text-left font-semibold">Rank</th>
                      <th className="pb-4 w-1/3 text-left font-semibold">Candidate</th>
                      <th className="pb-4 w-1/3 text-left font-semibold">Department</th>
                      <th className="pb-4 w-40 text-right font-semibold">Votes</th>
                    </tr>
                  </thead>

                  <tbody>
                    {standings.map((c: any, index: number) => (
                      <tr
                        key={c._id}
                        className="border-b border-slate-100 last:border-0 hover:bg-slate-50 transition"
                      >
                        <td className="py-5 text-left font-semibold">
                          {index + 1}
                        </td>

                        <td className="py-5 text-left font-medium">
                          {c.name}
                        </td>

                        <td className="py-5 text-left text-slate-600">
                          {c.department}
                        </td>

                        <td className="py-5 text-right font-semibold">
                          {c.votes} ({c.percentage}%)
                        </td>
                      </tr>
                    ))}
                  </tbody>

                </table>
              </div>
            </div>
          </>
        )}
      </div>
    </div>
  );
}

/* STAT CARD */
function StatCard({ title, value }: any) {
  return (
    <div className="bg-white border border-slate-200 rounded-xl p-6 text-center shadow-sm">
      <div className="text-xs uppercase text-slate-400 mb-2">
        {title}
      </div>
      <div className="text-lg font-semibold text-slate-900">
        {value}
      </div>
    </div>
  );
}