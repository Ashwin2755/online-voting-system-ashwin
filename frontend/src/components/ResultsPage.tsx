import { motion } from "motion/react";
import { ArrowLeft, Trophy, User, Medal } from "lucide-react";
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

  return (
    <div className="min-h-screen bg-gray-50/50">
      {/* Header */}
      <header className="bg-white shadow-md border-b-4 border-[#d4af37] sticky top-0 z-10">
        <div className="container mx-auto px-6 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <img src={collegeLogo} alt="Logo" className="w-12 h-12 object-contain" />
              <div>
                <h1 className="text-[#1e3a8a] font-bold text-xl leading-tight">{election.title}</h1>
                <p className="text-[#d4af37] text-sm font-semibold uppercase tracking-wide">Election Results</p>
              </div>
            </div>
            <Button
              onClick={onBack}
              variant="outline"
              className="border-[#1e3a8a] text-[#1e3a8a] hover:bg-[#1e3a8a] hover:text-white transition-colors"
            >
              <ArrowLeft className="w-4 h-4 mr-2" />
              Back
            </Button>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="container mx-auto px-4 sm:px-6 py-8 pb-20">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
          className="max-w-4xl mx-auto"
        >
          {isLoading ? (
            <div className="flex flex-col items-center justify-center py-20">
              <div className="w-12 h-12 border-4 border-[#d4af37] border-t-transparent rounded-full animate-spin mb-4"></div>
              <p className="text-gray-500 font-medium">Calculating results...</p>
            </div>
          ) : error ? (
            <div className="text-center py-12 bg-white rounded-xl shadow-sm border border-red-100">
              <p className="text-red-500">{error}</p>
              <Button onClick={loadResults} variant="link" className="mt-2 text-[#1e3a8a]">
                Try Again
              </Button>
            </div>
          ) : (
            <>
              {/* Winner Section */}
              {winner && winner.votes > 0 ? (
                <div className="mb-12 relative">
                  <div className="absolute inset-0 bg-gradient-to-r from-[#1e3a8a] to-[#2563eb] transform -skew-y-2 rounded-3xl shadow-xl opacity-90"></div>
                  <div className="relative bg-white rounded-2xl shadow-2xl overflow-hidden border border-gray-100 p-8 md:p-10 flex flex-col md:flex-row items-center gap-8 md:gap-12">

                    {/* Winner Photo */}
                    <div className="relative group">
                      <div className="absolute inset-0 bg-[#d4af37] rounded-full blur-lg opacity-30 group-hover:opacity-50 transition-opacity"></div>
                      <div className="relative w-40 h-40 md:w-48 md:h-48 rounded-full border-4 border-[#d4af37] shadow-lg overflow-hidden bg-gray-100 flex items-center justify-center">
                        {winner.photoUrl ? (
                          <img
                            src={winner.photoUrl}
                            alt={winner.name}
                            className="w-full h-full object-cover"
                          />
                        ) : (
                          <User className="w-20 h-20 text-gray-400" />
                        )}
                      </div>
                      <div className="absolute -bottom-4 left-1/2 -translate-x-1/2 bg-[#d4af37] text-white px-6 py-1.5 rounded-full shadow-lg flex items-center gap-2 whitespace-nowrap z-10">
                        <Trophy className="w-4 h-4 fill-current" />
                        <span className="font-bold text-sm tracking-wide uppercase">Winner</span>
                      </div>
                    </div>

                    {/* Winner Info */}
                    <div className="text-center md:text-left flex-1">
                      <h2 className="text-3xl md:text-4xl font-extrabold text-[#1e3a8a] mb-2">{winner.name}</h2>
                      <p className="text-xl text-gray-600 mb-6 font-medium">{winner.position}</p>

                      <div className="grid grid-cols-2 gap-4 max-w-sm mx-auto md:mx-0">
                        <div className="bg-gray-50 rounded-xl p-4 border border-gray-100">
                          <p className="text-gray-500 text-sm mb-1 uppercase tracking-wider font-semibold">Total Votes</p>
                          <p className="text-3xl font-bold text-[#1e3a8a]">{winner.votes}</p>
                        </div>
                        <div className="bg-gray-50 rounded-xl p-4 border border-gray-100">
                          <p className="text-gray-500 text-sm mb-1 uppercase tracking-wider font-semibold">Percentage</p>
                          <p className="text-3xl font-bold text-[#d4af37]">{winner.percentage}%</p>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              ) : (
                <div className="text-center py-12 bg-white rounded-xl shadow-sm mb-8">
                  <p className="text-gray-500 text-lg">No votes have been cast yet.</p>
                </div>
              )}

              {/* All Results List */}
              <div className="bg-white rounded-2xl shadow-xl overflow-hidden border border-gray-100">
                <div className="bg-gray-50/80 px-6 py-4 border-b border-gray-100 flex items-center justify-between">
                  <h3 className="text-lg font-bold text-[#1e3a8a] flex items-center gap-2">
                    <Medal className="w-5 h-5 text-[#d4af37]" />
                    Complete Standings
                  </h3>
                  <span className="text-sm font-medium text-gray-500 bg-white px-3 py-1 rounded-full border shadow-sm">
                    Total Votes: {results?.totalVotes || 0}
                  </span>
                </div>

                <div className="divide-y divide-gray-100">
                  {results?.results.map((candidate, index) => (
                    <motion.div
                      key={candidate._id}
                      initial={{ opacity: 0, x: -20 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: index * 0.1 }}
                      className={`p-5 hover:bg-gray-50 transition-colors ${index === 0 ? 'bg-blue-50/30' : ''}`}
                    >
                      <div className="flex items-center gap-4 md:gap-6">
                        {/* Rank */}
                        <div className={`
                          flex text-lg font-bold w-8 h-8 md:w-10 md:h-10 rounded-full items-center justify-center shrink-0 shadow-sm
                          ${index === 0 ? 'bg-[#d4af37] text-white' :
                            index === 1 ? 'bg-gray-300 text-gray-700' :
                              index === 2 ? 'bg-amber-600/80 text-white' : 'bg-gray-100 text-gray-500'}
                        `}>
                          {index + 1}
                        </div>

                        {/* Photo */}
                        <div className="relative w-12 h-12 md:w-14 md:h-14 rounded-full overflow-hidden bg-gray-200 border-2 border-white shadow-md shrink-0">
                          {candidate.photoUrl ? (
                            <img
                              src={candidate.photoUrl}
                              alt={candidate.name}
                              className="w-full h-full object-cover"
                            />
                          ) : (
                            <div className="w-full h-full flex items-center justify-center text-gray-400 bg-gray-100">
                              <User className="w-6 h-6" />
                            </div>
                          )}
                        </div>

                        {/* Info */}
                        <div className="flex-1 min-w-0">
                          <h4 className="font-bold text-gray-900 truncate text-lg">{candidate.name}</h4>
                          <p className="text-sm text-gray-500 truncate">{candidate.department}</p>

                          {/* Progress Bar for Mobile */}
                          <div className="mt-2 h-1.5 w-full bg-gray-100 rounded-full overflow-hidden md:hidden">
                            <div
                              className={`h-full rounded-full ${index === 0 ? 'bg-[#d4af37]' : 'bg-[#1e3a8a]'}`}
                              style={{ width: `${parseFloat(candidate.percentage)}%` }}
                            ></div>
                          </div>
                        </div>

                        {/* Stats */}
                        <div className="text-right shrink-0 min-w-[80px]">
                          <p className="text-xl md:text-2xl font-bold text-[#1e3a8a]">{candidate.votes}</p>
                          <p className="text-xs md:text-sm text-gray-500 font-medium">{candidate.percentage}%</p>
                        </div>
                      </div>

                      {/* Progress Bar for Desktop */}
                      <div className="mt-4 hidden md:block">
                        <div className="h-2 w-full bg-gray-100 rounded-full overflow-hidden">
                          <motion.div
                            initial={{ width: 0 }}
                            animate={{ width: `${parseFloat(candidate.percentage)}%` }}
                            transition={{ duration: 1, ease: "easeOut" }}
                            className={`h-full rounded-full ${index === 0 ? 'bg-gradient-to-r from-[#d4af37] to-amber-300' : 'bg-[#1e3a8a]'}`}
                          />
                        </div>
                      </div>
                    </motion.div>
                  ))}
                </div>
              </div>
            </>
          )}
        </motion.div>
      </main>
    </div>
  );
}
