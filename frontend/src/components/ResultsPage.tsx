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
  }, [election, localStorage.getItem('token')]);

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
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-10">
        <Header
          title={election.title}
          subtitle="Election Certification Dashboard"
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
                <h3 className="text-slate-900 font-bold text-lg mb-2">Authenticating Data</h3>
                <p className="text-slate-400 text-sm italic">Synchronizing results from the secure vault...</p>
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
                className="space-y-8"
              >
                {/* Winner Card - High Impact */}
                {winner && winner.votes > 0 ? (
                  <motion.div
                    initial={{ opacity: 0, y: 30 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="bg-gradient-to-br from-indigo-600 to-indigo-900 rounded-2xl sm:rounded-3xl p-8 sm:p-12 text-center text-white shadow-2xl relative overflow-hidden"
                  >
                    {/* Background Accent */}
                    <div className="absolute top-0 right-0 w-64 h-64 bg-white/5 rounded-full -mr-32 -mt-32 blur-3xl"></div>
                    <div className="absolute bottom-0 left-0 w-64 h-64 bg-indigo-500/10 rounded-full -ml-32 -mb-32 blur-3xl"></div>

                    <div className="relative flex flex-col items-center">
                      <div className="relative mb-6">
                        <div className="w-28 h-28 sm:w-36 sm:h-36 rounded-2xl overflow-hidden border-4 border-white shadow-2xl relative">
                          {winner.photoUrl ? (
                            <img src={winner.photoUrl} className="w-full h-full object-cover" alt={winner.name} />
                          ) : (
                            <div className="w-full h-full bg-indigo-400 flex items-center justify-center">
                              <User className="w-16 h-16 text-white" />
                            </div>
                          )}
                        </div>
                        <div className="absolute -bottom-4 -right-4 bg-white text-indigo-700 rounded-full p-2.5 shadow-xl border-4 border-indigo-700">
                          <Trophy className="w-6 h-6 sm:w-8 sm:h-8" />
                        </div>
                      </div>

                      <h1 className="text-3xl sm:text-4xl font-black mb-2 tracking-tight">
                        {winner.name}
                      </h1>

                      <p className="text-indigo-100 text-lg font-medium mb-8">
                        {winner.position} • {winner.percentage}% Vote Share
                      </p>

                      <div className="flex gap-12 sm:gap-20">
                        <div className="text-center">
                          <div className="text-4xl sm:text-5xl font-black">{winner.votes}</div>
                          <div className="text-indigo-200 text-xs sm:text-sm font-bold uppercase mt-1">Total Votes</div>
                        </div>
                        <div className="w-px h-16 bg-white/20 self-center"></div>
                        <div className="text-center">
                          <div className="text-4xl sm:text-5xl font-black">{winner.department || 'N/A'}</div>
                          <div className="text-indigo-200 text-xs sm:text-sm font-bold uppercase mt-1">Department</div>
                        </div>
                      </div>
                    </div>
                  </motion.div>
                ) : (
                  <div className="bg-white border-4 border-dashed border-slate-200 rounded-3xl p-20 text-center">
                    <Users className="w-20 h-20 text-slate-300 mx-auto mb-4" />
                    <h3 className="text-xl font-bold text-slate-400">Waiting for Verified Data</h3>
                  </div>
                )}

                {/* Performance Grid */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                  <StatsCard
                    icon={<Users className="w-6 h-6" />}
                    title="Participation"
                    value={`${TOTAL_VOTES} Audited Votes`}
                    color="text-blue-600"
                    bg="bg-blue-50"
                  />
                  <StatsCard
                    icon={<Medal className="w-6 h-6" />}
                    title="Competitors"
                    value={`${standings.length} Candidates`}
                    color="text-amber-600"
                    bg="bg-amber-50"
                  />
                  <StatsCard
                    icon={<CheckCircle2 className="w-6 h-6" />}
                    title="Cerification"
                    value="Finalized"
                    color="text-emerald-600"
                    bg="bg-emerald-50"
                  />
                </div>

                {/* Dynamic Standings List */}
                <div className="bg-white rounded-3xl shadow-xl shadow-slate-100 p-6 sm:p-8">
                  <div className="flex items-center justify-between mb-8">
                    <h2 className="text-2xl font-black text-slate-800 tracking-tight">
                      Election Standings
                    </h2>
                    <div className="px-4 py-1.5 bg-slate-100 rounded-full text-slate-500 text-xs font-bold uppercase tracking-widest">
                      Real-time Feed
                    </div>
                  </div>

                  <div className="space-y-4">
                    {standings.map((c, index) => (
                      <motion.div
                        key={c._id}
                        initial={{ opacity: 0, x: -20 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ delay: index * 0.1 }}
                        className="flex items-center justify-between p-4 sm:p-5 rounded-2xl bg-slate-50 hover:bg-white hover:shadow-xl hover:shadow-indigo-50/50 transition-all border border-transparent hover:border-indigo-100 group"
                      >
                        <div className="flex items-center gap-5">
                          <div className={`w-10 h-10 flex items-center justify-center rounded-full font-black text-sm
                            ${index === 0 ? 'bg-amber-500 text-white shadow-lg shadow-amber-200' :
                              index === 1 ? 'bg-slate-300 text-white' :
                                index === 2 ? 'bg-orange-300 text-white' : 'bg-white text-slate-400 border border-slate-200'}`}>
                            {index + 1}
                          </div>

                          <div className="w-12 h-12 rounded-xl overflow-hidden shadow-md group-hover:scale-110 transition-transform">
                            {c.photoUrl ? (
                              <img src={c.photoUrl} className="w-full h-full object-cover" alt={c.name} />
                            ) : (
                              <div className="w-full h-full bg-slate-200 flex items-center justify-center text-slate-400">
                                <User className="w-6 h-6" />
                              </div>
                            )}
                          </div>

                          <div>
                            <div className="font-bold text-slate-800 text-lg group-hover:text-indigo-600 transition-colors">
                              {c.name}
                            </div>
                            <div className="text-sm font-medium text-slate-400">
                              {c.department}
                            </div>
                          </div>
                        </div>

                        <div className="flex flex-col items-end gap-1">
                          <div className="text-xl font-black text-indigo-600">
                            {c.percentage}%
                          </div>
                          <div className="text-xs font-bold text-slate-400 px-2 py-0.5 bg-white rounded-md border border-slate-100">
                            {c.votes} Votes
                          </div>
                        </div>
                      </motion.div>
                    ))}
                  </div>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </main>
      </div>

      {/* Floating Back Button */}
      <motion.div className="fixed bottom-8 right-8 z-50">
        <Button
          onClick={onBack}
          className="h-14 px-8 rounded-2xl bg-slate-900 hover:bg-indigo-600 text-white shadow-2xl shadow-indigo-200 transition-all font-black flex items-center gap-2 group"
        >
          <ArrowLeft className="w-5 h-5 group-hover:-translate-x-1 transition-transform" />
          <span className="hidden sm:inline">Back to Dashboard</span>
        </Button>
      </motion.div>
    </div>
  );
}

// Helper Mini-Component
function StatsCard({ icon, title, value, color, bg }: any) {
  return (
    <div className={`p-6 rounded-2xl ${bg} flex items-center gap-4 transition-all hover:scale-[1.02] cursor-default border border-transparent hover:border-white hover:shadow-lg`}>
      <div className={`p-3 rounded-xl bg-white shadow-sm ${color}`}>
        {icon}
      </div>
      <div>
        <div className="text-xs font-bold text-slate-400 uppercase tracking-widest">{title}</div>
        <div className={`text-lg font-black ${color}`}>{value}</div>
      </div>
    </div>
  );
}
