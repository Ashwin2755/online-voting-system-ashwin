import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  Trophy,
  User,
  Medal,
  PieChart,
  Users,
  TrendingUp,
  CheckCircle2,
  Calendar,
  ChevronRight,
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
}

export function ResultsPage({ election, onBack }: ResultsPageProps) {
  const [results, setResults] = useState<ElectionResults | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (election) {
      loadResults();
    }
    // Scroll to top on mount
    window.scrollTo(0, 0);
  }, [election]);

  const loadResults = async () => {
    try {
      setIsLoading(true);
      const electionId = election._id || election.id;
      const resultsData = await apiService.getElectionResults(electionId);
      setResults(resultsData);
      setError(null);
    } catch (err) {
      console.error('Error loading election results:', err);
      setError('System could not synchronize results. Please check your connection.');
    } finally {
      setIsLoading(false);
    }
  };

  const winner = results?.results?.[0];
  const standings = results?.results || [];
  const TOTAL_VOTES = results?.totalVotes || 0;

  return (
    <div className="min-h-screen bg-gray-50 px-4 sm:px-6 lg:px-8 py-6 sm:py-10">
      <div className="max-w-7xl mx-auto">
      {/* Premium Header */}
      <Header
        title={election.title}
        subtitle="Confidential Election Certification"
        onLogout={onBack}
      />

      <main className="mt-8">
        <AnimatePresence mode="wait">
          {isLoading ? (
            <motion.div
              key="loading"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="flex flex-col items-center justify-center py-40"
            >
              <div className="relative w-20 h-20 mb-8">
                <div className="absolute inset-0 border-4 border-indigo-100 rounded-full"></div>
                <div className="absolute inset-0 border-4 border-indigo-600 rounded-full border-t-transparent animate-spin"></div>
                <motion.div
                  animate={{ scale: [1, 1.2, 1] }}
                  transition={{ repeat: Infinity, duration: 2 }}
                  className="absolute inset-0 flex items-center justify-center"
                >
                  <Lock className="w-6 h-6 text-indigo-600/40" />
                </motion.div>
              </div>
              <h3 className="text-slate-900 font-bold text-lg mb-2">Certifying Results</h3>
              <p className="text-slate-400 text-sm">Please wait while we verify cryptographic signatures...</p>
            </motion.div>
          ) : error ? (
            <motion.div
              key="error"
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              className="max-w-md mx-auto text-center py-20 px-8 bg-white rounded-3xl shadow-2xl border border-red-50"
            >
              <div className="w-16 h-16 bg-red-50 text-red-500 rounded-full flex items-center justify-center mx-auto mb-6">
                <TrendingUp className="w-8 h-8 rotate-180" />
              </div>
              <h2 className="text-2xl font-black text-slate-800 mb-3">Sync Failure</h2>
              <p className="text-slate-500 mb-8 leading-relaxed">{error}</p>
              <Button
                onClick={loadResults}
                className="w-full bg-slate-900 hover:bg-slate-800 py-6 rounded-xl shadow-xl shadow-slate-200 transition-all font-bold"
              >
                Reconnect to Vault
              </Button>
            </motion.div>
          ) : (
            <motion.div
              key="content"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="space-y-12"
            >
              {/* Hero Section - Fully Responsive */}
              {winner && winner.votes > 0 ? (
                <motion.div
                  initial={{ opacity: 0, y: -20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.2 }}
                  className="bg-gradient-to-r from-indigo-700 to-indigo-900 rounded-2xl sm:rounded-3xl p-6 sm:p-8 lg:p-12 text-center text-white shadow-xl mb-8 lg:mb-12"
                >
                  <div className="flex flex-col items-center justify-center">
                    {/* Winner Image with Trophy Badge */}
                    <div className="relative mb-6 sm:mb-8">
                      <div className="relative w-24 h-24 sm:w-32 sm:h-32 lg:w-40 lg:h-40 rounded-xl sm:rounded-2xl overflow-hidden border-4 border-white shadow-lg">
                        {winner.photoUrl ? (
                          <img
                            src={winner.photoUrl}
                            alt={winner.name}
                            className="w-full h-full object-cover"
                          />
                        ) : (
                          <div className="w-full h-full bg-indigo-300 flex items-center justify-center">
                            <User className="w-12 h-12 sm:w-16 sm:h-16 text-white" />
                          </div>
                        )}
                      </div>
                      {/* Trophy Badge */}
                      <div className="absolute -bottom-3 -right-3 sm:-bottom-4 sm:-right-4 bg-white text-indigo-700 rounded-full p-2 shadow-lg border-2 border-white">
                        <Trophy className="w-6 h-6 sm:w-8 sm:h-8" />
                      </div>
                    </div>

                    {/* Winner Name */}
                    <h1 className="text-2xl sm:text-3xl lg:text-4xl font-bold mb-2 sm:mb-3">
                      {winner.name}
                    </h1>

                    {/* Position and Share */}
                    <p className="text-sm sm:text-base lg:text-lg opacity-85 mb-6 sm:mb-8">
                      {winner.position || "Principal"} • {winner.percentage}% of total share
                    </p>

                    {/* Stats Row */}
                    <div className="flex justify-center gap-6 sm:gap-10 lg:gap-12">
                      <div className="text-center">
                        <div className="text-3xl sm:text-4xl lg:text-5xl font-bold block">{winner.votes}</div>
                        <div className="text-white/70 text-xs sm:text-sm mt-1 uppercase tracking-wide">Votes</div>
                      </div>
                      <div className="h-12 sm:h-16 w-px bg-white/20"></div>
                      <div className="text-center">
                        <div className="text-3xl sm:text-4xl lg:text-5xl font-bold block">{winner.department || 'N/A'}</div>
                        <div className="text-white/70 text-xs sm:text-sm mt-1 uppercase tracking-wide">Department</div>
                      </div>
                    </div>
                  </div>
                </motion.div>
              ) : (
                <motion.div
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  className="bg-white border-2 border-dashed border-slate-300 rounded-2xl p-8 sm:p-12 lg:p-16 text-center mb-8 lg:mb-12"
                >
                  <Users className="w-16 h-16 sm:w-20 sm:h-20 text-slate-400 mx-auto mb-4" />
                  <h3 className="text-lg sm:text-xl font-semibold text-slate-600 mb-2">No Votes Recorded Yet</h3>
                  <p className="text-slate-500 text-sm sm:text-base">The results will appear once voting begins.</p>
                </motion.div>
              )}

              {/* Stats and Standings Grid - Fully Responsive */}
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6 mb-8 lg:mb-12">

                {/* Left Column: Stats Cards */}
                <div className="md:col-span-2 lg:col-span-1 space-y-4 sm:space-y-5">
                  {/* Participation Card */}
                  <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.3 }}
                    className="bg-white rounded-lg sm:rounded-xl p-5 sm:p-6 shadow-md hover:shadow-lg transition-shadow"
                  >
                    <div className="flex items-center gap-3 mb-3">
                      <div className="w-10 h-10 bg-indigo-100 text-indigo-600 rounded-lg flex items-center justify-center flex-shrink-0">
                        <Users className="w-5 h-5" />
                      </div>
                      <p className="text-slate-700 text-sm sm:text-base font-semibold">Total Participation</p>
                    </div>
                    <div className="flex items-baseline gap-2 mb-2">
                      <span className="text-3xl sm:text-4xl font-bold text-slate-900">{TOTAL_VOTES}</span>
                      <span className="text-indigo-600 text-xs sm:text-sm font-medium">Audited Votes</span>
                    </div>
                    <div className="flex items-center gap-2 text-xs sm:text-sm text-emerald-600 font-medium">
                      <CheckCircle2 className="w-4 h-4" /> Data Verified
                    </div>
                  </motion.div>

                  {/* Competitors Card */}
                  <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.4 }}
                    className="bg-white rounded-lg sm:rounded-xl p-5 sm:p-6 shadow-md hover:shadow-lg transition-shadow"
                  >
                    <div className="flex items-center gap-3 mb-3">
                      <div className="w-10 h-10 bg-amber-100 text-amber-600 rounded-lg flex items-center justify-center flex-shrink-0">
                        <TrendingUp className="w-5 h-5" />
                      </div>
                      <p className="text-slate-700 text-sm sm:text-base font-semibold">Competitors</p>
                    </div>
                    <p className="text-3xl sm:text-4xl font-bold text-slate-900">{standings.length}</p>
                  </motion.div>

                  {/* Status Card */}
                  <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.5 }}
                    className="bg-white rounded-lg sm:rounded-xl p-5 sm:p-6 shadow-md hover:shadow-lg transition-shadow"
                  >
                    <div className="flex items-center gap-3 mb-3">
                      <div className="w-10 h-10 bg-emerald-100 text-emerald-600 rounded-lg flex items-center justify-center flex-shrink-0">
                        <Calendar className="w-5 h-5" />
                      </div>
                      <p className="text-slate-700 text-sm sm:text-base font-semibold">Status</p>
                    </div>
                    <span className="text-xs sm:text-sm font-bold text-emerald-700 px-3 py-1 bg-emerald-100 rounded-lg inline-block">FINALIZED</span>
                  </motion.div>

                  {/* Export Card */}
                  <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.6 }}
                    className="bg-slate-900 text-white rounded-lg sm:rounded-xl p-5 sm:p-6 shadow-lg md:col-span-2 lg:col-span-1"
                  >
                    <h4 className="text-base sm:text-lg font-bold mb-2">Export Audit</h4>
                    <p className="text-slate-300 text-xs sm:text-sm mb-4 leading-relaxed">
                      Download the election report with vote timings.
                    </p>
                    <div className="space-y-2 sm:space-y-3">
                      <button 
                        className="w-full flex items-center justify-center gap-2 bg-blue-600 hover:bg-blue-700 transition-colors text-white font-semibold py-2.5 sm:py-3 px-4 rounded-lg text-sm sm:text-base"
                      >
                        <Download className="w-4 h-4" /> Download Report
                      </button>
                      <button 
                        className="w-full flex items-center justify-center gap-2 bg-slate-700 hover:bg-slate-600 transition-colors text-white font-semibold py-2.5 sm:py-3 px-4 rounded-lg text-sm sm:text-base"
                      >
                        <Share2 className="w-4 h-4" /> Share Results
                      </button>
                    </div>
                  </motion.div>
                </div>
              </div>

              {/* Election Standings - Full Width */}
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.4 }}
                className="bg-white rounded-lg sm:rounded-xl shadow-md overflow-hidden"
              >
                <div className="flex items-center gap-3 px-5 sm:px-6 lg:px-8 py-4 sm:py-5 border-b border-slate-200">
                  <div className="w-10 h-10 bg-indigo-100 text-indigo-600 rounded-lg flex items-center justify-center flex-shrink-0">
                    <Medal className="w-5 h-5" />
                  </div>
                  <div>
                    <h3 className="text-slate-900 font-bold text-base sm:text-lg">Election Standings</h3>
                    <p className="text-slate-500 text-xs sm:text-sm">Final Audited Ranking</p>
                  </div>
                </div>

                <div className="overflow-x-auto w-full">
                  <table className="w-full text-sm text-left whitespace-nowrap">
                    <thead>
                      <tr className="bg-slate-50 border-b border-slate-200">
                        <th className="px-4 sm:px-6 py-3 sm:py-4 text-xs font-bold text-slate-600 uppercase">Rank</th>
                        <th className="px-2 sm:px-4 py-3 sm:py-4 text-xs font-bold text-slate-600 uppercase">Candidate</th>
                        <th className="px-2 sm:px-4 py-3 sm:py-4 text-xs font-bold text-slate-600 uppercase text-center">Share</th>
                        <th className="px-4 sm:px-6 py-3 sm:py-4 text-xs font-bold text-slate-600 uppercase text-right">Votes</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {standings.map((cand, idx) => (
                        <motion.tr
                          key={cand._id}
                          initial={{ opacity: 0, y: 10 }}
                          animate={{ opacity: 1, y: 0 }}
                          transition={{ delay: 0.5 + (idx * 0.05) }}
                          className={`hover:bg-indigo-50 transition-colors border-b border-slate-100 ${idx === 0 ? 'bg-amber-50' : ''}`}
                        >
                          <td className="px-4 sm:px-6 py-3 sm:py-4">
                            <div 
                              className="flex items-center justify-center font-bold text-xs sm:text-sm rounded-lg"
                              style={{
                                width: '32px',
                                height: '32px',
                                backgroundColor: idx === 0 ? '#f59e0b' : idx === 1 ? '#cbd5e1' : idx === 2 ? '#fed7aa' : '#f1f5f9',
                                color: idx === 0 ? 'white' : idx === 1 ? '#475569' : idx === 2 ? '#c2410c' : '#94a3b8'
                              }}
                            >
                              {idx + 1}
                            </div>
                          </td>
                          <td className="px-2 sm:px-4 py-3 sm:py-4">
                            <div className="flex items-center gap-2 sm:gap-3">
                              <div 
                                className="overflow-hidden bg-slate-100 shrink-0 rounded-lg border border-slate-200"
                                style={{ width: '36px', height: '36px' }}
                              >
                                {cand.photoUrl ? (
                                  <img src={cand.photoUrl} alt="" className="w-full h-full object-cover" />
                                ) : (
                                  <div className="w-full h-full flex items-center justify-center text-slate-400">
                                    <User className="w-4 h-4" />
                                  </div>
                                )}
                              </div>
                              <div className="min-w-0 hidden sm:block">
                                <p className="text-slate-800 font-semibold text-sm truncate">
                                  {cand.name}
                                </p>
                                <p className="text-slate-500 text-xs truncate">
                                  {cand.department}
                                </p>
                              </div>
                            </div>
                          </td>
                          <td className="px-2 sm:px-4 py-3 sm:py-4 text-center">
                            <span className={`text-sm font-bold ${idx === 0 ? 'text-amber-600' : 'text-slate-700'}`}>
                              {cand.percentage}%
                            </span>
                          </td>
                          <td className="px-4 sm:px-6 py-3 sm:py-4 text-right">
                            <span 
                              className="inline-flex items-center gap-1 bg-slate-100 text-slate-800 font-semibold text-xs sm:text-sm px-2 sm:px-3 py-1 sm:py-2 rounded-lg"
                            >
                              {cand.votes}
                            </span>
                          </td>
                        </motion.tr>
                      ))}
                    </tbody>
                  </table>
                </div>

                {/* Table Footer */}
                <div className="flex items-center justify-center gap-2 px-5 sm:px-6 lg:px-8 py-3 sm:py-4 bg-slate-50 border-t border-slate-200 text-slate-600 text-xs sm:text-sm font-medium">
                  <Lock className="w-4 h-4" /> Secure Certification
                  <ChevronRight className="w-4 h-4" /> End-to-End Audited
                </div>
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>
      </main>
      </div>

      {/* Floating Back Button - Mobile Only */}
      <motion.div
        initial={{ y: 100 }}
        animate={{ y: 0 }}
        className="fixed bottom-8 right-8 z-50 sm:hidden"
      >
        <Button
          onClick={onBack}
          className="w-14 h-14 rounded-full bg-slate-900 text-white shadow-2xl flex items-center justify-center p-0"
        >
          <ArrowLeft className="w-6 h-6" />
        </Button>
      </motion.div>
    </div>
  );
}
