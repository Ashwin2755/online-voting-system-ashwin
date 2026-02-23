import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  Trophy,
  Users,
  Medal,
  TrendingUp,
  CheckCircle2,
  Download,
  Share2,
  Lock,
  ArrowLeft
} from "lucide-react";
import { Button } from "./ui/button";
import { apiService, ElectionResults } from "../services/api";
import { Header } from "./Header";

interface ResultsPageProps {
  election: any;
  onBack: () => void;
  currentUser: any;
  onLogout: () => void;
}

export function ResultsPage({
  election,
  onBack,
  currentUser,
  onLogout,
}: ResultsPageProps) {

  const [results, setResults] = useState<ElectionResults | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (election) loadResults();
    window.scrollTo({ top: 0, behavior: "smooth" });
  }, [election]);

  const loadResults = async () => {
    try {
      setIsLoading(true);
      const electionId = election._id || election.id;
      const data = await apiService.getElectionResults(electionId);
      setResults(data);
      setError(null);
    } catch (err) {
      console.error(err);
      setError("Unable to load results. Please try again.");
    } finally {
      setIsLoading(false);
    }
  };

  const winner = results?.results?.[0];
  const standings = results?.results || [];
  const TOTAL_VOTES = results?.totalVotes || 0;

  return (
    <div className="min-h-screen bg-gray-50">

      {/* TOP HEADER */}
      <Header
        title={currentUser?.role === "admin" ? "Admin Dashboard" : "Student Dashboard"}
        subtitle={`Welcome, ${currentUser?.name || "Voter"}`}
        onLogout={onLogout}
      />

      {/* PAGE CONTAINER */}
      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-8">

        {/* BACK BUTTON + TITLE */}
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-6 mb-8">

          <div>
            <Button
              onClick={onBack}
              variant="ghost"
              className="text-slate-600 hover:text-indigo-600 px-0 mb-3"
            >
              <ArrowLeft className="w-4 h-4 mr-2" />
              Back to Dashboard
            </Button>

            <h1 className="text-3xl sm:text-4xl font-bold text-slate-900">
              {election.title}
            </h1>

            <div className="flex items-center gap-2 mt-2 text-sm text-slate-500">
              <CheckCircle2 className="w-4 h-4 text-emerald-600" />
              Verified on {new Date().toLocaleDateString()}
            </div>
          </div>

          <div className="flex gap-3 w-full sm:w-auto">
            <Button
              onClick={() => window.print()}
              variant="outline"
              className="w-full sm:w-auto py-3 px-5 rounded-xl"
            >
              <Download className="w-4 h-4 mr-2" />
              Download PDF
            </Button>

            <Button
              className="w-full sm:w-auto bg-indigo-600 hover:bg-indigo-700 text-white py-3 px-6 rounded-xl font-semibold flex items-center gap-2"
              onClick={() => {
                if (navigator.share) {
                  navigator.share({
                    title: election.title,
                    text: `${winner?.name} won with ${winner?.votes} votes`,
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
        </div>

        <AnimatePresence mode="wait">

          {isLoading ? (
            <motion.div
              key="loading"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="flex flex-col items-center justify-center py-32"
            >
              <Lock className="w-10 h-10 text-indigo-400 animate-pulse mb-4" />
              <p className="text-slate-500">Loading election results...</p>
            </motion.div>
          ) : error ? (
            <div className="text-center py-20 text-red-500">
              {error}
            </div>
          ) : (
            <motion.div
              key="content"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="space-y-8"
            >

              {/* WINNER CARD */}
              {winner && winner.votes > 0 && (
                <div className="bg-white rounded-2xl p-6 sm:p-8 shadow-sm border border-slate-200 text-center">

                  <div className="bg-indigo-50 p-4 rounded-full inline-block mb-4">
                    <Trophy className="w-8 h-8 text-indigo-600" />
                  </div>

                  <div className="uppercase text-xs tracking-widest text-indigo-600 font-semibold mb-2">
                    Elected Representative
                  </div>

                  <h2 className="text-3xl sm:text-4xl font-bold text-slate-900">
                    {winner.name}
                  </h2>

                  <p className="text-slate-500 mt-2 mb-8">
                    {winner.position} • {winner.percentage}% Majority
                  </p>

                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
                    <Stat label="Vote Share" value={`${winner.percentage}%`} highlight />
                    <Stat label="Total Votes" value={winner.votes} />
                    <Stat label="Department" value={winner.department || "N/A"} />
                  </div>
                </div>
              )}

              {/* STATS GRID */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <MiniStat title="Participation" value={`${TOTAL_VOTES} Votes`} />
                <MiniStat title="Candidates" value={standings.length} />
                <MiniStat title="Status" value="Finalized" />
              </div>

              {/* TABLE */}
              <div className="bg-white rounded-2xl p-6 border border-slate-200 shadow-sm">

                <h3 className="text-xl font-bold text-slate-900 mb-6">
                  Election Standings
                </h3>

                <div className="overflow-x-auto">
                  <table className="w-full text-left text-sm">
                    <thead>
                      <tr className="border-b text-slate-400 uppercase text-xs">
                        <th className="pb-3">Rank</th>
                        <th className="pb-3">Candidate</th>
                        <th className="pb-3">Department</th>
                        <th className="pb-3 text-right">Performance</th>
                      </tr>
                    </thead>
                    <tbody>
                      {standings.map((c: any, index: number) => (
                        <tr key={c._id} className="border-b last:border-0 hover:bg-slate-50">
                          <td className="py-4 font-semibold">{index + 1}</td>
                          <td className="py-4 font-medium">{c.name}</td>
                          <td className="py-4 text-slate-500">{c.department}</td>
                          <td className="py-4 text-right font-semibold">
                            {c.votes} ({c.percentage}%)
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>

            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}

/* Winner Stats */
function Stat({ label, value, highlight }: any) {
  return (
    <div className="text-center">
      <div className={`text-2xl font-bold ${highlight ? "text-indigo-600" : "text-slate-900"}`}>
        {value}
      </div>
      <div className="text-xs uppercase text-slate-400 mt-1">
        {label}
      </div>
    </div>
  );
}

/* Small Stats Cards */
function MiniStat({ title, value }: any) {
  return (
    <div className="bg-white border border-slate-200 rounded-xl p-5 text-center shadow-sm">
      <div className="text-xs uppercase text-slate-400 mb-1">{title}</div>
      <div className="text-lg font-semibold text-slate-900">{value}</div>
    </div>
  );
}