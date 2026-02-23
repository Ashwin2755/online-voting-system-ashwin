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
  currentUser: any;
  onLogout: () => void;
}

export function ResultsPage({ election, onBack, currentUser, onLogout }: ResultsPageProps) {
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
      <Header
        title={currentUser?.role === 'admin' ? "Admin Portal" : "Student Portal"}
        subtitle={`Welcome, ${currentUser?.name || 'Voter'}`}
        onLogout={onLogout}
      />

      {/* Formal Print Header (Only visible when printing) */}
      <div className="hidden print:block p-8 mb-10 border-b-2 border-slate-200">
        <div className="flex justify-between items-center mb-6">
          <div className="space-y-1">
            <h1 className="text-3xl font-black text-slate-900 tracking-tight">Nandha Engineering College</h1>
            <p className="text-slate-500 font-bold uppercase tracking-widest text-xs">Official Election Certification Report</p>
          </div>
          <div className="text-right">
            <div className="text-sm font-bold text-slate-900">{new Date().toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' })}</div>
            <div className="text-[10px] text-slate-400 uppercase tracking-tighter">System Generated Report</div>
          </div>
        </div>
        <div className="h-1.5 bg-gradient-to-r from-indigo-600 to-indigo-400 rounded-full"></div>
      </div>

      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-10">
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-6 mb-10 print:hidden">
          <div className="space-y-2">
            <Button
              onClick={onBack}
              variant="ghost"
              className="text-slate-500 hover:text-slate-900 -ml-4 pl-4 pr-6 py-2 rounded-full hover:bg-slate-100 transition-colors"
            >
              <ArrowLeft className="w-5 h-5 mr-2" />
              Back to Portal
            </Button>
            <h1 className="text-3xl sm:text-4xl font-bold text-slate-900 tracking-tight">
              {election.title}
            </h1>
            <div className="flex items-center gap-3 text-slate-500 font-medium pb-2">
              <div className="flex items-center gap-1.5 px-3 py-1 bg-indigo-50 text-indigo-600 rounded-full text-xs font-bold uppercase tracking-wider">
                <CheckCircle2 className="w-3.5 h-3.5" />
                Official Certification
              </div>
              <span className="w-1 h-1 rounded-full bg-slate-200"></span>
              <span className="text-sm">Verified on {new Date().toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' })}</span>
            </div>
          </div>

          <div className="flex items-center gap-3 w-full md:w-auto">
            <Button
              variant="outline"
              className="flex-1 md:flex-none bg-white border-slate-200 text-slate-700 hover:bg-slate-50 shadow-sm font-semibold py-3 px-5 rounded-xl transition-all"
              onClick={() => window.print()}
            >
              <Download className="w-4 h-4 mr-2" />
              Download PDF
            </Button>
            <Button
              className="flex-1 md:flex-none bg-indigo-600 hover:bg-indigo-700 text-white shadow-md font-semibold py-3 px-6 rounded-xl transition-all flex items-center gap-2"
            >
              <Share2 className="w-4 h-4" />
              Share result
            </Button>
          </div>
        </div>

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
                {/* Winner Card - Polished Redesign */}
                {winner && winner.votes > 0 ? (
                  <motion.div
                    initial={{ opacity: 0, y: 30 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="bg-white rounded-2xl p-6 sm:p-8 text-center shadow-lg border border-slate-200 relative overflow-hidden"
                  >
                    {/* Professional Background Accent */}
                    <div className="absolute top-0 right-0 w-64 h-64 bg-indigo-50/50 rounded-full -mr-32 -mt-32 blur-3xl"></div>

                    <div className="relative flex flex-col items-center">
                      <div className="bg-indigo-50 p-4 rounded-full mb-6">
                        <Trophy className="w-12 h-12 text-indigo-600" />
                      </div>

                      <div className="uppercase tracking-[0.2em] text-indigo-600 font-black text-sm mb-4">
                        Elected Representative
                      </div>

                      <h1 className="text-3xl sm:text-4xl font-bold mb-2 tracking-tight text-slate-900">
                        {winner.name}
                      </h1>

                      <p className="text-slate-500 text-lg font-medium mb-10">
                        {winner.position} • {winner.percentage}% Majority
                      </p>

                      <div className="flex gap-8 sm:gap-16 w-full max-w-4xl justify-center items-center">
                        <div className="text-center">
                          <div className="text-3xl sm:text-4xl font-bold text-indigo-600">{winner.percentage}%</div>
                          <div className="text-slate-400 text-xs sm:text-sm font-bold uppercase mt-2 tracking-widest">Vote Share</div>
                        </div>
                        <div className="w-px h-12 bg-slate-100"></div>
                        <div className="text-center">
                          <div className="text-3xl sm:text-4xl font-bold text-slate-900">{winner.votes}</div>
                          <div className="text-slate-400 text-xs sm:text-sm font-bold uppercase mt-2 tracking-widest">Total Votes</div>
                        </div>
                        <div className="w-px h-12 bg-slate-100"></div>
                        <div className="text-center">
                          <div className="text-3xl sm:text-4xl font-bold text-slate-900">{winner.department || 'N/A'}</div>
                          <div className="text-slate-400 text-xs sm:text-sm font-bold uppercase mt-2 tracking-widest">Department</div>
                        </div>
                      </div>

                      <div className="mt-12 flex flex-wrap gap-4 justify-center no-print">
                        <Button
                          onClick={() => {
                            if (navigator.share) {
                              navigator.share({
                                title: `Election Results: ${election.title}`,
                                text: `${winner.name} has won the election for ${winner.position} with ${winner.votes} votes!`,
                                url: window.location.href,
                              }).catch(console.error);
                            } else {
                              navigator.clipboard.writeText(window.location.href);
                              alert("Link copied to clipboard!");
                            }
                          }}
                          className="bg-indigo-600 hover:bg-indigo-700 text-white px-6 py-3 rounded-xl font-semibold flex items-center gap-2 shadow-md transition-all"
                        >
                          <Share2 className="w-4 h-4" />
                          Share Result
                        </Button>
                        <Button
                          onClick={() => window.print()}
                          variant="outline"
                          className="border-slate-200 text-slate-600 hover:bg-slate-50 px-6 py-3 rounded-xl font-semibold flex items-center gap-2 transition-all"
                        >
                          <Download className="w-4 h-4" />
                          Download PDF
                        </Button>
                      </div>
                    </div>
                  </motion.div>
                ) : (
                  <motion.div
                    className="bg-white border border-slate-200 rounded-2xl p-12 text-center"
                  >
                    <Users className="w-12 h-12 text-slate-300 mx-auto mb-4" />
                    <h3 className="text-xl font-bold text-slate-400">Waiting for Verified Data</h3>
                  </motion.div>
                )}

                {/* Fast Stats Grid */}
                <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
                  <StatsCard
                    icon={<Users className="w-5 h-5" />}
                    title="Participation"
                    value={`${TOTAL_VOTES} Audited Votes`}
                    color="text-indigo-600"
                    bg="bg-indigo-50"
                  />
                  <StatsCard
                    icon={<Medal className="w-5 h-5" />}
                    title="Competitors"
                    value={`${standings.length} Candidates`}
                    color="text-amber-600"
                    bg="bg-amber-50"
                  />
                  <StatsCard
                    icon={<CheckCircle2 className="w-5 h-5" />}
                    title="Certification"
                    value="Finalized"
                    color="text-emerald-600"
                    bg="bg-emerald-50"
                  />
                </div>

                {/* Dynamic Standings List */}
                <div className="bg-white rounded-2xl shadow-sm border border-slate-200 p-6 sm:p-8">
                  <div className="flex items-center justify-between mb-8">
                    <h2 className="text-2xl font-bold text-slate-900 tracking-tight">
                      Election Standings
                    </h2>
                    <div className="px-3 py-1 bg-slate-50 border border-slate-100 rounded-full text-slate-500 text-[10px] font-bold uppercase tracking-widest">
                      Real-time Feed
                    </div>
                  </div>

                  <div className="overflow-x-auto">
                    <table className="w-full text-left">
                      <thead>
                        <tr className="border-b border-slate-100">
                          <th className="pb-4 pt-2 text-[10px] font-bold text-slate-400 uppercase tracking-widest">Rank</th>
                          <th className="pb-4 pt-2 text-[10px] font-bold text-slate-400 uppercase tracking-widest">Candidate</th>
                          <th className="pb-4 pt-2 text-[10px] font-bold text-slate-400 uppercase tracking-widest">Department</th>
                          <th className="pb-4 pt-2 text-[10px] font-bold text-slate-400 uppercase tracking-widest text-right">Performance</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-50">
                        {standings.map((c: any, index: number) => (
                          <motion.tr
                            key={c._id}
                            initial={{ opacity: 0, y: 10 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ delay: index * 0.05 }}
                            className="group hover:bg-slate-50/50 transition-colors"
                          >
                            <td className="py-4">
                              <span className={`w-8 h-8 inline-flex items-center justify-center rounded-lg text-sm font-bold ${index === 0 ? 'bg-amber-100 text-amber-600' :
                                index === 1 ? 'bg-slate-100 text-slate-600' :
                                  index === 2 ? 'bg-orange-100 text-orange-600' : 'text-slate-300'
                                }`}>
                                {index + 1}
                              </span>
                            </td>
                            <td className="py-4">
                              <div className="font-bold text-slate-900 group-hover:text-indigo-600 transition-colors">
                                {c.name}
                              </div>
                            </td>
                            <td className="py-4 text-sm font-medium text-slate-500">
                              {c.department}
                            </td>
                            <td className="py-4 text-right">
                              <div className="flex flex-col items-end">
                                <span className="font-bold text-indigo-600">{c.percentage}%</span>
                                <span className="text-[10px] font-bold text-slate-400 uppercase">{c.votes} Votes</span>
                              </div>
                            </td>
                          </motion.tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </main>
      </div>

      {/* Print Styles */}
      <style>{`
        @media print {
          .no-print { display: none !important; }
          body { background: white !important; }
          .min-h-screen { min-h-0 !important; }
          .shadow-xl, .shadow-2xl, .shadow-lg, .shadow-sm { box-shadow: none !important; }
          .rounded-2xl, .rounded-3xl { border: 1px solid #e2e8f0 !important; border-radius: 8px !important; }
          h1, h2, h3 { color: black !important; }
        }
      `}</style>

      {/* Floating Back Button - Hidden on Print */}
      <motion.div className="fixed bottom-8 right-8 z-50 no-print">
        <Button
          onClick={onBack}
          className="h-12 px-6 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white shadow-xl transition-all font-semibold flex items-center gap-2 group"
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
    <div className={`p-6 rounded-2xl ${bg} flex items-center gap-4 border border-slate-200 shadow-sm transition-all hover:shadow-md cursor-default`}>
      <div className={`p-3 rounded-xl bg-white shadow-sm ${color}`}>
        {icon}
      </div>
      <div>
        <div className="text-[10px] font-bold text-slate-400 uppercase tracking-widest leading-none mb-1">{title}</div>
        <div className={`text-base font-bold ${color} leading-none`}>{value}</div>
      </div>
    </div>
  );
}
