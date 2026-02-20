import { motion } from "motion/react";
import { ArrowLeft, Trophy, User, Medal, PieChart, Users, TrendingUp, CheckCircle2 } from "lucide-react";
import collegeLogo from "../assets/college-logo.png";
import { Button } from "./ui/button";
import { useState, useEffect } from "react";
import { apiService, ElectionResults } from "../services/api";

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
      setError('Failed to load election results');
    } finally {
      setIsLoading(false);
    }
  };

  const winner = results?.results?.[0];
  const standings = results?.results || [];

  return (
    <div className="min-h-screen bg-[#f8fafc]">
      {/* Header */}
      <header className="bg-white/80 backdrop-blur-md sticky top-0 z-50 border-b border-slate-200">
        <div className="container mx-auto px-4 py-3 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <img src={collegeLogo} alt="Logo" className="w-10 h-10 object-contain" />
            <div>
              <h1 className="text-slate-900 font-bold text-lg leading-tight hidden sm:block">{election.title}</h1>
              <div className="flex items-center gap-2">
                <span className="bg-emerald-100 text-emerald-700 text-[10px] font-bold px-2 py-0.5 rounded-full uppercase tracking-wider">Published</span>
                <p className="text-slate-500 text-xs font-medium">Election Results Dashboard</p>
              </div>
            </div>
          </div>
          <Button
            onClick={onBack}
            variant="ghost"
            className="text-slate-600 hover:text-indigo-600 hover:bg-indigo-50 transition-all"
          >
            <ArrowLeft className="w-4 h-4 mr-2" />
            Back to Dashboard
          </Button>
        </div>
      </header>

      <main className="container mx-auto px-4 py-8 pb-24">
        {isLoading ? (
          <div className="flex flex-col items-center justify-center py-32">
            <div className="relative">
              <div className="w-16 h-16 border-4 border-slate-100 border-t-indigo-600 rounded-full animate-spin"></div>
              <div className="absolute inset-0 flex items-center justify-center">
                <div className="w-8 h-8 bg-indigo-50 rounded-full flex items-center justify-center">
                  <TrendingUp className="w-4 h-4 text-indigo-600 animate-pulse" />
                </div>
              </div>
            </div>
            <p className="text-slate-500 font-medium mt-6 text-sm">Synthesizing election data...</p>
          </div>
        ) : error ? (
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            className="text-center py-16 bg-white rounded-2xl shadow-sm border border-slate-200 max-w-lg mx-auto"
          >
            <div className="w-16 h-16 bg-red-50 text-red-500 rounded-full flex items-center justify-center mx-auto mb-4">
              <TrendingUp className="w-8 h-8" />
            </div>
            <h2 className="text-xl font-bold text-slate-800 mb-2">Sync Error</h2>
            <p className="text-slate-500 px-8 mb-6">{error}</p>
            <Button onClick={loadResults} variant="default" className="bg-indigo-600 hover:bg-indigo-700 shadow-md shadow-indigo-200">
              Refresh Data
            </Button>
          </motion.div>
        ) : (
          <div className="space-y-10 max-w-6xl mx-auto">

            {/* 1. Winner Hero Section - Center Big */}
            {winner && winner.votes > 0 ? (
              <motion.div
                initial={{ opacity: 0, y: 30 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.7, ease: "easeOut" }}
                className="flex flex-col items-center text-center"
              >
                <div className="relative mb-8 pt-12">
                  {/* Decorative Elements */}
                  <div className="absolute top-0 left-1/2 -translate-x-1/2 w-64 h-64 bg-indigo-500/10 rounded-full blur-3xl -z-10 animate-pulse"></div>
                  <div className="absolute top-10 left-1/2 -translate-x-1/2 -z-10">
                    <Trophy className="w-48 h-48 text-[#d4af37]/10 rotate-12" />
                  </div>

                  {/* Winner Photo Container */}
                  <div className="relative inline-block">
                    <div className="w-40 h-40 sm:w-48 sm:h-48 rounded-3xl overflow-hidden ring-8 ring-white shadow-2xl relative z-10 bg-slate-100 flex items-center justify-center">
                      {winner.photoUrl ? (
                        <img
                          src={winner.photoUrl}
                          alt={winner.name}
                          className="w-full h-full object-cover"
                        />
                      ) : (
                        <User className="w-20 h-20 text-slate-300" />
                      )}
                    </div>

                    {/* Winner Badge Overlay */}
                    <div className="absolute -bottom-5 left-1/2 -translate-x-1/2 z-20 flex flex-col items-center">
                      <div className="bg-[#d4af37] text-white px-8 py-2 rounded-full shadow-lg shadow-amber-200/50 flex items-center gap-2 border-2 border-white whitespace-nowrap">
                        <Trophy className="w-4 h-4 fill-current" />
                        <span className="font-black text-xs uppercase tracking-widest italic">The Winner</span>
                      </div>
                    </div>
                  </div>
                </div>

                <div className="max-w-2xl">
                  <h2 className="text-4xl sm:text-5xl font-black text-slate-900 mb-2 tracking-tight">
                    {winner.name}
                  </h2>
                  <p className="text-indigo-600 font-bold text-lg sm:text-xl uppercase tracking-widest mb-4">
                    {winner.position}
                  </p>
                  <p className="text-slate-500 text-sm max-w-md mx-auto mb-8 font-medium italic">
                    "Elected as the representative for {winner.department} with a significant majority."
                  </p>
                </div>
              </motion.div>
            ) : (
              <div className="text-center py-20 bg-white rounded-3xl shadow-sm border border-slate-100">
                <Users className="w-16 h-16 text-slate-200 mx-auto mb-4" />
                <p className="text-slate-400 text-lg font-medium">Waiting for votes to be cast...</p>
              </div>
            )}

            {/* 2. Grid Dashboard: Stats & Standings */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">

              {/* Stats Card - Vertical Stack on Desktop */}
              <div className="lg:col-span-4 space-y-6">
                <motion.div
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: 0.3 }}
                  className="bg-white p-8 rounded-3xl shadow-sm border border-slate-100 relative overflow-hidden group hover:shadow-md transition-shadow"
                >
                  <div className="absolute top-0 right-0 p-4 opacity-10 group-hover:opacity-20 transition-opacity">
                    <PieChart className="w-12 h-12" />
                  </div>
                  <p className="text-slate-400 text-xs font-bold uppercase tracking-widest mb-6">Execution Stats</p>

                  <div className="space-y-8">
                    <div>
                      <div className="flex items-center justify-between mb-2">
                        <span className="text-slate-500 text-sm font-medium">Total Votes</span>
                        <PieChart className="w-4 h-4 text-indigo-500" />
                      </div>
                      <div className="flex items-baseline gap-2">
                        <span className="text-4xl font-black text-slate-900">{results?.totalVotes || 0}</span>
                        <span className="text-xs font-bold text-emerald-600 bg-emerald-50 px-2 py-0.5 rounded flex items-center">
                          <CheckCircle2 className="w-3 h-3 mr-1" /> Verified
                        </span>
                      </div>
                    </div>

                    <div>
                      <div className="flex items-center justify-between mb-2">
                        <span className="text-slate-500 text-sm font-medium">Winning Margin</span>
                        <TrendingUp className="w-4 h-4 text-amber-500" />
                      </div>
                      <div className="flex items-baseline gap-2">
                        <span className="text-4xl font-black text-slate-900">{winner?.percentage || "0"}%</span>
                      </div>
                    </div>

                    <div className="pt-4 border-t border-slate-100">
                      <div className="flex items-center gap-2 text-slate-400">
                        <Users className="w-4 h-4" />
                        <span className="text-[10px] font-bold uppercase">Candidate Participation: {standings.length}</span>
                      </div>
                    </div>
                  </div>
                </motion.div>

                {/* Secondary Info Card */}
                <motion.div
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: 0.4 }}
                  className="bg-indigo-600 p-8 rounded-3xl shadow-lg shadow-indigo-100 text-white relative overflow-hidden"
                >
                  <div className="relative z-10">
                    <h4 className="text-white/80 text-[10px] font-bold uppercase tracking-widest mb-2">Notice</h4>
                    <p className="text-sm font-medium leading-relaxed">
                      All results are finalized and cryptographically verified by the smartvoting engine.
                    </p>
                  </div>
                  <div className="absolute -bottom-4 -right-4 w-24 h-24 bg-white/10 rounded-full blur-xl"></div>
                </motion.div>
              </div>

              {/* Standings Table - Expanded Column */}
              <motion.div
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.5 }}
                className="lg:col-span-8 bg-white rounded-3xl shadow-sm border border-slate-100 overflow-hidden"
              >
                <div className="px-8 py-6 border-b border-slate-50 flex items-center justify-between bg-slate-50/30">
                  <div className="flex items-center gap-3">
                    <Medal className="w-5 h-5 text-indigo-600" />
                    <h3 className="text-slate-900 font-bold">Complete Standings</h3>
                  </div>
                </div>

                <div className="overflow-x-auto">
                  <table className="w-full">
                    <thead>
                      <tr className="text-left">
                        <th className="px-8 py-4 text-[10px] font-black text-slate-400 uppercase tracking-widest">Rank</th>
                        <th className="px-4 py-4 text-[10px] font-black text-slate-400 uppercase tracking-widest">Candidate</th>
                        <th className="px-4 py-4 text-[10px] font-black text-slate-400 uppercase tracking-widest text-right">Votes</th>
                        <th className="px-8 py-4 text-[10px] font-black text-slate-400 uppercase tracking-widest text-right">Impact</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-50">
                      {standings.map((candidate, index) => (
                        <tr
                          key={candidate._id}
                          className={`group hover:bg-slate-50/50 transition-colors ${index === 0 ? 'bg-indigo-50/20' : ''}`}
                        >
                          <td className="px-8 py-5">
                            <div className={`
                              w-8 h-8 rounded-lg flex items-center justify-center font-bold text-sm
                              ${index === 0 ? 'bg-[#d4af37] text-white shadow-md shadow-amber-100' :
                                index === 1 ? 'bg-slate-200 text-slate-600' :
                                  index === 2 ? 'bg-amber-100 text-amber-700' : 'bg-slate-50 text-slate-400'}
                            `}>
                              {index + 1}
                            </div>
                          </td>
                          <td className="px-4 py-5 font-bold">
                            <div className="flex items-center gap-4">
                              <div className="w-10 h-10 rounded-full bg-slate-100 overflow-hidden border-2 border-white shadow-sm shrink-0">
                                {candidate.photoUrl ? (
                                  <img src={candidate.photoUrl} alt="" className="w-full h-full object-cover" />
                                ) : (
                                  <div className="w-full h-full flex items-center justify-center text-slate-300">
                                    <User className="w-5 h-5" />
                                  </div>
                                )}
                              </div>
                              <div className="min-w-0">
                                <p className="text-slate-900 text-sm truncate">{candidate.name}</p>
                                <p className="text-[10px] text-slate-400 truncate uppercase font-bold">{candidate.department}</p>
                              </div>
                            </div>
                          </td>
                          <td className="px-4 py-5 text-right font-black text-slate-700">
                            {candidate.votes}
                          </td>
                          <td className="px-8 py-5">
                            <div className="flex flex-col items-end gap-1.5">
                              <span className="text-xs font-bold text-slate-900">{candidate.percentage}%</span>
                              <div className="w-24 h-1.5 bg-slate-100 rounded-full overflow-hidden">
                                <motion.div
                                  initial={{ width: 0 }}
                                  animate={{ width: `${candidate.percentage}%` }}
                                  transition={{ duration: 1, delay: 0.7 + (index * 0.1) }}
                                  className={`h-full rounded-full ${index === 0 ? 'bg-amber-400' : 'bg-indigo-500'}`}
                                />
                              </div>
                            </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </motion.div>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}
