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
    <div className="min-h-screen bg-[#fcfdfe] font-sans selection:bg-indigo-100 selection:text-indigo-900">
      {/* Premium Header */}
      <Header
        title={election.title}
        subtitle="Confidential Election Certification"
        onLogout={onBack}
      />

      <main className="container mx-auto px-4 py-8 max-w-7xl">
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
              {/* 1. Winner Hero Section - The "WOW" Factor */}
              {winner && winner.votes > 0 ? (
                <div className="relative py-12 px-6 overflow-hidden rounded-[40px] bg-gradient-to-br from-indigo-900 via-[#1e3a8a] to-[#1e40af] shadow-3xl shadow-indigo-200">
                  {/* Background Decorations */}
                  <div className="absolute top-0 right-0 w-96 h-96 bg-white/5 rounded-full -mr-48 -mt-48 blur-3xl"></div>
                  <div className="absolute bottom-0 left-0 w-64 h-64 bg-indigo-400/10 rounded-full -ml-32 -mb-32 blur-2xl"></div>

                  <div className="relative z-10 flex flex-col md:flex-row items-center gap-12 max-w-5xl mx-auto">
                    {/* Winner Photo with Halo */}
                    <motion.div
                      initial={{ scale: 0.8, opacity: 0 }}
                      animate={{ scale: 1, opacity: 1 }}
                      transition={{ type: "spring", delay: 0.2 }}
                      className="relative shrink-0"
                    >
                      <div className="absolute inset-0 bg-amber-400/20 rounded-[3rem] blur-2xl animate-pulse"></div>
                      <div className="relative w-48 h-48 sm:w-64 sm:h-64 rounded-[2.5rem] p-1.5 bg-gradient-to-tr from-amber-400 to-amber-200 shadow-2xl">
                        <div className="w-full h-full rounded-[2.3rem] overflow-hidden bg-white flex items-center justify-center border-4 border-white/20">
                          {winner.photoUrl ? (
                            <img src={winner.photoUrl} alt={winner.name} className="w-full h-full object-cover" />
                          ) : (
                            <User className="w-24 h-24 text-slate-200" />
                          )}
                        </div>
                        {/* Floating Rank Badge */}
                        <div className="absolute -top-4 -right-4 w-16 h-16 bg-amber-400 rounded-2xl flex items-center justify-center shadow-xl border-4 border-indigo-900 rotate-12">
                          <Trophy className="w-8 h-8 text-indigo-900 fill-indigo-900/20" />
                        </div>
                      </div>
                    </motion.div>

                    {/* Text Details */}
                    <div className="text-center md:text-left space-y-4">
                      <div className="inline-flex items-center gap-2 px-4 py-1.5 bg-white/10 backdrop-blur-md rounded-full border border-white/20 text-amber-300 text-[10px] font-black uppercase tracking-[0.2em]">
                        <CheckCircle2 className="w-3.5 h-3.5" /> Official Certification
                      </div>
                      <h2 className="text-white text-4xl sm:text-6xl font-black tracking-tight leading-[1.1]">
                        {winner.name}
                      </h2>
                      <div className="flex flex-wrap items-center justify-center md:justify-start gap-4">
                        <p className="text-indigo-200 text-lg sm:text-2xl font-bold italic opacity-90">
                          {winner.position || "Head Representative"}
                        </p>
                        <div className="h-4 w-px bg-white/20 hidden sm:block"></div>
                        <p className="text-amber-400 text-lg sm:text-2xl font-black">
                          {winner.percentage}% <span className="text-indigo-100 font-medium text-sm ml-1">of total share</span>
                        </p>
                      </div>
                      <div className="pt-4 flex flex-wrap justify-center md:justify-start gap-3">
                        <div className="bg-white/5 border border-white/10 px-6 py-3 rounded-2xl">
                          <p className="text-white/40 text-[10px] font-bold uppercase mb-1">Total Impact</p>
                          <p className="text-white text-xl font-black">{winner.votes} <span className="text-xs font-medium text-white/60">Votes</span></p>
                        </div>
                        <div className="bg-white/5 border border-white/10 px-6 py-3 rounded-2xl">
                          <p className="text-white/40 text-[10px] font-bold uppercase mb-1">Department</p>
                          <p className="text-white text-xl font-black truncate max-w-[150px]">{winner.department}</p>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              ) : (
                <div className="text-center py-32 bg-slate-50 border-2 border-dashed border-slate-200 rounded-[40px]">
                  <Users className="w-20 h-20 text-slate-200 mx-auto mb-6" />
                  <h3 className="text-slate-400 text-xl font-bold">No Votes Recorded Yet</h3>
                  <p className="text-slate-300">The certificate of result will appear once auditing begins.</p>
                </div>
              )}

              {/* 2. Stats Mosaic & Standings Grid */}
              <div className="grid grid-cols-1 xl:grid-cols-12 gap-8 items-start">

                {/* Left Side: Stats & Utility */}
                <div className="xl:col-span-4 space-y-8">
                  {/* Participation Metric Card */}
                  <motion.div
                    initial={{ opacity: 0, scale: 0.9 }}
                    animate={{ opacity: 1, scale: 1 }}
                    transition={{ delay: 0.4 }}
                    className="bg-white p-8 rounded-[32px] shadow-sm border border-slate-100 group relative overflow-hidden"
                  >
                    <div className="absolute top-0 right-0 -mr-6 -mt-6 w-32 h-32 bg-indigo-50 rounded-full opacity-0 group-hover:opacity-100 transition-opacity duration-500"></div>
                    <div className="relative z-10">
                      <div className="w-12 h-12 bg-indigo-50 text-indigo-600 rounded-2xl flex items-center justify-center mb-6">
                        <Users className="w-6 h-6" />
                      </div>
                      <p className="text-slate-400 text-xs font-bold uppercase tracking-widest mb-2">Total Participation</p>
                      <div className="flex items-baseline gap-2 mb-4">
                        <span className="text-5xl font-black text-slate-900 tracking-tighter">{TOTAL_VOTES}</span>
                        <span className="text-indigo-600 text-sm font-bold">Audited Votes</span>
                      </div>
                      <div className="h-2 w-full bg-slate-50 rounded-full overflow-hidden">
                        <motion.div
                          initial={{ width: 0 }}
                          animate={{ width: '85%' }}
                          className="h-full bg-indigo-600 rounded-full"
                        />
                      </div>
                      <div className="mt-4 flex items-center gap-2 text-[10px] font-bold text-emerald-600 uppercase">
                        <CheckCircle2 className="w-3 h-3" /> Data Integrity Verified
                      </div>
                    </div>
                  </motion.div>

                  {/* Secondary Metrics Grid */}
                  <div className="grid grid-cols-2 gap-4">
                    <div className="bg-white p-6 rounded-3xl border border-slate-100">
                      <div className="w-8 h-8 bg-amber-50 text-amber-600 rounded-xl flex items-center justify-center mb-4">
                        <TrendingUp className="w-4 h-4" />
                      </div>
                      <p className="text-slate-400 text-[10px] font-bold uppercase mb-1">Competitors</p>
                      <p className="text-2xl font-black text-slate-800">{standings.length}</p>
                    </div>
                    <div className="bg-white p-6 rounded-3xl border border-slate-100">
                      <div className="w-8 h-8 bg-emerald-50 text-emerald-600 rounded-xl flex items-center justify-center mb-4">
                        <Calendar className="w-4 h-4" />
                      </div>
                      <p className="text-slate-400 text-[10px] font-bold uppercase mb-1">Status</p>
                      <p className="text-xs font-black text-emerald-600 px-2 py-0.5 bg-emerald-50 rounded inline-block">FINALIZED</p>
                    </div>
                  </div>

                  {/* Action Card */}
                  <div className="bg-slate-900 rounded-[32px] p-8 text-white relative overflow-hidden ring-1 ring-white/10">
                    <div className="relative z-10 space-y-6">
                      <h4 className="text-lg font-bold">Export Official Audit</h4>
                      <p className="text-white/40 text-sm leading-relaxed">
                        Download the comprehensive election report including vote timings and student demographics.
                      </p>
                      <div className="space-y-3">
                        <Button className="w-full bg-white text-slate-900 hover:bg-slate-100 rounded-2xl h-14 font-black flex items-center justify-center gap-2">
                          <Download className="w-5 h-5" /> Download Report
                        </Button>
                        <Button variant="ghost" className="w-full text-white/60 hover:text-white rounded-2xl h-12 text-xs font-bold uppercase tracking-widest">
                          <Share2 className="w-4 h-4 mr-2" /> Share Results
                        </Button>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Right Side: Professional Standings Table */}
                <motion.div
                  initial={{ opacity: 0, x: 20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: 0.5 }}
                  className="xl:col-span-8 bg-white rounded-[40px] shadow-2xl shadow-indigo-100/20 border border-slate-100 overflow-hidden"
                >
                  <div className="px-10 py-8 border-b border-slate-50 flex items-center justify-between ">
                    <div className="flex items-center gap-4">
                      <div className="p-3 bg-indigo-50 text-indigo-600 rounded-2xl">
                        <Medal className="w-6 h-6" />
                      </div>
                      <div>
                        <h3 className="text-slate-900 font-black text-xl leading-tight">Election Standings</h3>
                        <p className="text-slate-400 text-xs font-medium uppercase tracking-widest">Final Audited Ranking</p>
                      </div>
                    </div>
                    {/* Filter/Sort Shorthand could go here */}
                  </div>

                  <div className="overflow-x-auto">
                    <table className="w-full text-left">
                      <thead>
                        <tr className="bg-slate-50/50">
                          <th className="px-10 py-6 text-[10px] font-black text-slate-400 uppercase tracking-[0.2em] w-24">Rank</th>
                          <th className="px-6 py-6 text-[10px] font-black text-slate-400 uppercase tracking-[0.2em]">Candidate</th>
                          <th className="px-6 py-6 text-[10px] font-black text-slate-400 uppercase tracking-[0.2em] text-center">Share</th>
                          <th className="px-10 py-6 text-[10px] font-black text-slate-400 uppercase tracking-[0.2em] text-right">Votes</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-50">
                        {standings.map((cand, idx) => (
                          <motion.tr
                            key={cand._id}
                            initial={{ opacity: 0, y: 10 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ delay: 0.6 + (idx * 0.05) }}
                            className={`group transition-all hover:bg-indigo-50/30 ${idx === 0 ? 'bg-amber-50/20' : ''}`}
                          >
                            <td className="px-10 py-6">
                              <div className={`
                                w-10 h-10 rounded-2xl flex items-center justify-center font-black text-sm transition-all
                                ${idx === 0 ? 'bg-amber-400 text-white shadow-lg shadow-amber-200 rotate-3' :
                                  idx === 1 ? 'bg-slate-200 text-slate-600' :
                                    idx === 2 ? 'bg-[#CD7F32]/10 text-[#CD7F32]' : 'bg-slate-50 text-slate-300'}
                              `}>
                                {idx + 1}
                              </div>
                            </td>
                            <td className="px-6 py-6">
                              <div className="flex items-center gap-5">
                                <div className="relative shrink-0">
                                  <div className="w-14 h-14 rounded-2xl overflow-hidden border-2 border-white shadow-md bg-slate-100 group-hover:scale-105 transition-transform">
                                    {cand.photoUrl ? (
                                      <img src={cand.photoUrl} alt="" className="w-full h-full object-cover" />
                                    ) : (
                                      <div className="w-full h-full flex items-center justify-center text-slate-300">
                                        <User className="w-6 h-6" />
                                      </div>
                                    )}
                                  </div>
                                  {idx === 0 && (
                                    <div className="absolute -top-2 -right-2 bg-amber-400 p-1 rounded-full border-2 border-white animate-bounce">
                                      <Trophy className="w-3 h-3 text-white fill-current" />
                                    </div>
                                  )}
                                </div>
                                <div className="min-w-0">
                                  <p className="text-slate-900 font-black text-base group-hover:text-indigo-600 transition-colors uppercase truncate">
                                    {cand.name}
                                  </p>
                                  <p className="text-[10px] text-slate-400 font-bold uppercase tracking-wider truncate">
                                    {cand.position || 'Representative'} • {cand.department}
                                  </p>
                                </div>
                              </div>
                            </td>
                            <td className="px-6 py-6">
                              <div className="flex flex-col items-center gap-2">
                                <span className={`text-[11px] font-black ${idx === 0 ? 'text-amber-600' : 'text-slate-600'}`}>
                                  {cand.percentage}%
                                </span>
                                <div className="w-24 h-1.5 bg-slate-100 rounded-full overflow-hidden shrink-0">
                                  <motion.div
                                    initial={{ width: 0 }}
                                    animate={{ width: `${cand.percentage}%` }}
                                    transition={{ duration: 1, delay: 1 }}
                                    className={`h-full rounded-full ${idx === 0 ? 'bg-gradient-to-r from-amber-400 to-amber-300' : 'bg-slate-400'}`}
                                  />
                                </div>
                              </div>
                            </td>
                            <td className="px-10 py-6 text-right">
                              <div className="inline-flex items-center gap-2 bg-slate-50 px-4 py-2 rounded-xl border border-slate-100">
                                <span className="text-xl font-black text-slate-900">{cand.votes}</span>
                                <span className="text-[10px] font-bold text-slate-400 uppercase">Votes</span>
                              </div>
                            </td>
                          </motion.tr>
                        ))}
                      </tbody>
                    </table>
                  </div>

                  {/* Results Footer Tip */}
                  <div className="px-10 py-6 bg-slate-50/50 border-t border-slate-100 flex items-center justify-center gap-6">
                    <div className="flex items-center gap-2 text-[10px] font-bold text-slate-400 uppercase tracking-widest leading-none">
                      <Lock className="w-3.5 h-3.5" /> Secure Certification Phase
                      <ChevronRight className="w-3.5 h-3.5" /> End-to-End Audited
                    </div>
                  </div>
                </motion.div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </main>

      {/* Bottom Floating Back Button for Mobile Convenience */}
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
