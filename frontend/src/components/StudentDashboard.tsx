import { useState, useEffect } from "react";
import { motion } from "motion/react";
import { LogOut, Vote, TrendingUp } from "lucide-react";
import collegeLogo from "../assets/college-logo.png";
import { Button } from "./ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "./ui/tabs";
import { ElectionCard } from "./ElectionCard";
import { VoterCard } from "./VoterCard";
import { CandidateCard } from "./CandidateCard";
import { apiService, Election, Candidate } from "../services/api";

interface StudentDashboardProps {
  student: any;
  onLogout: () => void;
  votes: any[];
  onVote: (electionId: string, election?: any) => void;
  onViewResults: (electionId: string) => void;
  studentVotes?: any[];
  setStudentVotes?: (v: any[]) => void;
}

export function StudentDashboard({
  student,
  onLogout,
  votes,
  onVote,
  onViewResults,
  studentVotes: studentVotesProp,
  setStudentVotes: setStudentVotesProp,
}: StudentDashboardProps) {
  const [elections, setElections] = useState<Election[]>([]);
  const [candidates, setCandidates] = useState<Candidate[]>([]);
  const [studentVotes, setStudentVotes] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Load elections, candidates, and student votes from backend
  useEffect(() => {
    loadElections();
    loadCandidates();
    // If parent passed down studentVotes, use those immediately; otherwise fetch
    if (studentVotesProp && Array.isArray(studentVotesProp)) {
      setStudentVotes(studentVotesProp);
    } else {
      loadStudentVotes();
    }
  }, [student.studentId, studentVotesProp]);

  const loadElections = async () => {
    try {
      setIsLoading(true);
      const electionsData = await apiService.getAllElections();
      setElections(electionsData);
      setError(null);
    } catch (err) {
      setError('Failed to load elections');
    } finally {
      setIsLoading(false);
    }
  };

  const loadCandidates = async () => {
    try {
      const candidatesData = await apiService.getAllCandidates();
      setCandidates(candidatesData);
    } catch (err) {
      // Silently fail
    }
  };

  // Load student's votes from backend
  const loadStudentVotes = async () => {
    try {
      if (student && student.studentId) {
        const studentVotesData = await apiService.getStudentVotes(student.studentId);
        setStudentVotes(studentVotesData);
        if (setStudentVotesProp) setStudentVotesProp(studentVotesData);
      }
    } catch (err) {
      setStudentVotes([]);
      if (setStudentVotesProp) setStudentVotesProp([]);
    }
  };

  // Function to calculate real-time election status
  const getElectionStatus = (startDate: string, endDate: string): 'Upcoming' | 'Ongoing' | 'Ended' => {
    const now = new Date();
    const start = new Date(startDate);
    const end = new Date(endDate);

    if (now < start) return 'Upcoming';
    if (now > end) return 'Ended';
    return 'Ongoing';
  };

  // Function to get elections with real-time status
  const getElectionsWithRealTimeStatus = () => {
    return elections.map(election => ({
      ...election,
      status: getElectionStatus(election.startDate, election.endDate)
    }));
  };

  const electionsWithStatus = getElectionsWithRealTimeStatus();
  const ongoingElections = electionsWithStatus.filter((e) => e.status === "Ongoing");
  const upcomingElections = electionsWithStatus.filter((e) => e.status === "Upcoming");
  const endedElections = electionsWithStatus.filter((e) => e.status === "Ended" && e.isPublished);

  const hasVoted = (electionId: string) => {
    const voted = studentVotes.some((v) => {
      const vElectionId = String(v.electionId || '');
      const electionIdStr = String(electionId);
      return vElectionId === electionIdStr;
    });

    return voted;
  };

  // Function to get candidate count for an election
  const getCandidateCount = (electionId: string) => {
    const candidateElectionId = candidates.filter((c) => {
      const cElectionId = c.electionId?.toString() || c.electionId;
      return cElectionId === electionId;
    }).length;
    return candidateElectionId;
  };

  // Function to handle tab changes and refresh data
  const handleTabChange = (value: string) => {
    // Refresh data when switching tabs to ensure latest candidates
    loadElections();
    loadCandidates();
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-[#d4af37]/10 via-white to-[#1e3a8a]/10">
      {/* Header */}
      <header className="bg-gradient-to-r from-[#1e3a8a] to-[#1e3a8a]/90 shadow-lg border-b-4 border-[#d4af37]">
        <div className="container mx-auto px-6 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <img src={collegeLogo} alt="Logo" className="w-12 h-auto bg-white p-1.5 rounded shadow-sm" />
              <div>
                <h1 className="text-white font-bold text-xl">Student Portal</h1>
                <p className="text-[#d4af37] text-sm font-medium">Welcome, {student.fullName}</p>
              </div>
            </div>
            <Button
              onClick={onLogout}
              variant="outline"
              className="border-[#d4af37] text-[#d4af37] hover:bg-[#d4af37] hover:text-[#1e3a8a] font-medium"
            >
              <LogOut className="w-4 h-4 mr-2" />
              Logout
            </Button>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="container mx-auto px-6 py-8">
        <motion.div
          initial={{ opacity: 0, y: 25 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
        >
          {/* Student Info Card */}
          <motion.div
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4, delay: 0.1, ease: [0.16, 1, 0.3, 1] }}
            className="mb-8"
          >
            <VoterCard
              name={student.fullName}
              studentId={student.studentId}
              department={student.department}
              hasVoted={studentVotes.length > 0}
            />
          </motion.div>

          {/* Tabs */}
          <Tabs defaultValue="ongoing" className="space-y-6" onValueChange={handleTabChange}>
            <TabsList className="bg-gradient-to-r from-white to-[#d4af37]/10 shadow-lg p-1 border border-[#d4af37]/20">
              <TabsTrigger
                value="ongoing"
                className="data-[state=active]:bg-[#1e3a8a] data-[state=active]:text-white font-medium"
              >
                <Vote className="w-4 h-4 mr-2" />
                Ongoing Elections
              </TabsTrigger>
              <TabsTrigger
                value="upcoming"
                className="data-[state=active]:bg-[#1e3a8a] data-[state=active]:text-white font-medium"
              >
                Upcoming
              </TabsTrigger>
              <TabsTrigger
                value="results"
                className="data-[state=active]:bg-[#1e3a8a] data-[state=active]:text-white font-medium"
              >
                <TrendingUp className="w-4 h-4 mr-2" />
                Results
              </TabsTrigger>
            </TabsList>

            <TabsContent value="ongoing">
              <div className="bg-gradient-to-br from-white to-[#1e3a8a]/5 rounded-lg shadow-lg p-6 border border-[#d4af37]/20">
                <h3 className="text-[#1e3a8a] mb-6 font-bold">Cast Your Vote</h3>
                {isLoading ? (
                  <div className="text-center py-8">
                    <p className="text-gray-500">Loading elections...</p>
                  </div>
                ) : (
                  <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {ongoingElections.map((election, index) => {
                      const voted = hasVoted(election._id);
                      return (
                        <motion.div
                          key={election._id}
                          initial={{ opacity: 0, y: 20 }}
                          animate={{ opacity: 1, y: 0 }}
                          transition={{ delay: index * 0.1 }}
                          className="border-2 border-[#d4af37]/20 rounded-xl p-6 hover:border-[#d4af37] transition-all duration-300 bg-white shadow-md hover:shadow-xl transform hover:-translate-y-1 h-[320px] flex flex-col justify-between"
                        >
                          <div className="w-full">
                            <h4 className="text-[#1e3a8a] text-xl font-bold mb-3 line-clamp-2 h-14 leading-tight">{election.title}</h4>
                            <p className="text-gray-600 text-sm mb-4 line-clamp-3 h-[4.5em]">{election.description}</p>

                            <div className="flex items-center justify-between text-sm mb-3">
                              <span className="inline-block px-3 py-1 rounded-full text-xs font-bold uppercase bg-green-100 text-green-700">
                                {election.status}
                              </span>
                              <span className="text-xs text-gray-500 font-medium">
                                {getCandidateCount(election._id)} Candidates
                              </span>
                            </div>
                          </div>

                          <div className="mt-auto">
                            {!voted ? (
                              <Button
                                onClick={() => onVote(election._id, election)}
                                className="w-full bg-gradient-to-r from-[#1e3a8a] to-[#1e3a8a]/80 hover:from-[#1e3a8a]/90 hover:to-[#1e3a8a] text-white border-0 shadow-lg hover:shadow-xl transition-all duration-300"
                              >
                                <Vote className="w-4 h-4 mr-2" />
                                Vote Now
                              </Button>
                            ) : (
                              <div className="w-full">
                                <div className="flex items-center justify-center gap-2 p-3 bg-gradient-to-r from-green-50 to-green-100 border border-green-200 rounded-lg">
                                  <Vote className="w-4 h-4 text-green-600" />
                                  <span className="text-green-700 font-medium">Voted</span>
                                </div>
                              </div>
                            )}
                          </div>
                        </motion.div>
                      );
                    })}
                    {ongoingElections.length === 0 && !isLoading && (
                      <p className="text-gray-500 col-span-3 text-center py-8">
                        No ongoing elections at the moment
                      </p>
                    )}
                  </div>
                )}
              </div>
            </TabsContent>            <TabsContent value="upcoming">
              <div className="bg-gradient-to-br from-white to-[#1e3a8a]/5 rounded-lg shadow-lg p-6 border border-[#d4af37]/20">
                <h3 className="text-[#1e3a8a] mb-6 font-bold">Upcoming Elections</h3>
                <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
                  {upcomingElections.map((election, index) => (
                    <motion.div
                      key={election._id}
                      initial={{ opacity: 0, y: 20 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: index * 0.1 }}
                      className="border-2 border-blue-100 rounded-xl p-6 hover:border-blue-300 transition-all duration-300 bg-white shadow-md hover:shadow-xl transform hover:-translate-y-1 relative overflow-hidden h-[320px] flex flex-col justify-between"
                    >
                      <div className="absolute top-0 right-0 w-16 h-16 bg-blue-50 rounded-full -translate-y-1/2 translate-x-1/2" />
                      <div className="w-full relative z-10">
                        <h4 className="text-[#1e3a8a] text-xl font-bold mb-3 line-clamp-2 h-14 leading-tight">{election.title}</h4>
                        <p className="text-gray-600 text-sm mb-4 line-clamp-3 h-[4.5em]">{election.description}</p>

                        <div className="flex items-center text-sm text-gray-500 mb-2">
                          <span className="font-medium">Starts:</span>
                          <span className="ml-2">{new Date(election.startDate).toLocaleDateString()}</span>
                        </div>
                      </div>

                      <div className="mt-auto relative z-10 pt-4 border-t border-gray-100">
                        <div className="flex items-center justify-between">
                          <span className="inline-block px-3 py-1 rounded-full text-xs font-bold uppercase bg-blue-100 text-blue-700">
                            {election.status}
                          </span>
                          <span className="text-xs text-gray-500 font-medium">
                            {getCandidateCount(election._id)} Candidates
                          </span>
                        </div>
                      </div>
                    </motion.div>
                  ))}
                  {upcomingElections.length === 0 && !isLoading && (
                    <p className="text-gray-500 col-span-3 text-center py-8">
                      No upcoming elections scheduled
                    </p>
                  )}
                </div>
              </div>
            </TabsContent>

            <TabsContent value="results">
              <div className="bg-gradient-to-br from-white to-[#1e3a8a]/5 rounded-lg shadow-lg p-6 border border-[#d4af37]/20">
                <h3 className="text-[#1e3a8a] mb-6 font-bold">Election Results</h3>
                <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
                  {endedElections.map((election, index) => (
                    <motion.div
                      key={election._id}
                      initial={{ opacity: 0, y: 20 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: index * 0.1 }}
                      className="border-2 border-gray-100 rounded-xl p-6 hover:border-gray-300 transition-all duration-300 bg-white shadow-md hover:shadow-xl transform hover:-translate-y-1 h-[320px] flex flex-col justify-between"
                    >
                      <div className="w-full">
                        <h4 className="text-[#1e3a8a] text-xl font-bold mb-3 line-clamp-2 h-14 leading-tight">{election.title}</h4>
                        <p className="text-gray-600 text-sm mb-4 line-clamp-3 h-[4.5em]">{election.description}</p>

                        <div className="flex items-center justify-between text-sm mb-3">
                          <span className="inline-block px-3 py-1 rounded-full text-xs font-bold uppercase bg-gray-100 text-gray-700">
                            {election.status}
                          </span>
                          <span className="text-xs text-gray-500 font-medium">
                            {getCandidateCount(election._id)} Candidates
                          </span>
                        </div>
                      </div>

                      <div className="mt-auto">
                        <Button
                          onClick={() => onViewResults(election._id)}
                          variant="outline"
                          className="w-full border-[#d4af37] text-[#1e3a8a] bg-gradient-to-r from-white to-[#d4af37]/5 hover:bg-gradient-to-r hover:from-[#d4af37] hover:to-[#1e3a8a] hover:text-white transition-all duration-300 font-medium"
                        >
                          <TrendingUp className="w-4 h-4 mr-2" />
                          View Results
                        </Button>
                      </div>
                    </motion.div>
                  ))}
                  {endedElections.length === 0 && !isLoading && (
                    <p className="text-gray-500 col-span-3 text-center py-8">
                      No results available yet
                    </p>
                  )}
                </div>
              </div>
            </TabsContent>
          </Tabs>
        </motion.div>
      </main>
    </div>
  );
}
