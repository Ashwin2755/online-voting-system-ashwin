import { useState, useEffect } from "react";
import { motion } from "motion/react";
import { LogOut, Users, Plus, Calendar, BarChart3, Edit, Trash2, X, TrendingUp, Activity } from "lucide-react";
import collegeLogo from "../assets/college-logo.png";
import { Button } from "./ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "./ui/tabs";
import { CreateElection } from "./CreateElection";
import { EditElection } from "./EditElection";
import { CreateCandidate } from "./CreateCandidate";
import { PublishResult } from "./PublishResult";
import { apiService, Election, CreateElectionData, Candidate, CreateCandidateData } from "../services/api";
import { toast } from "sonner";

interface AdminDashboardProps {
  onLogout: () => void;
  onPublishResult: (electionId: string) => void;
}

export function AdminDashboard({
  onLogout,
  onPublishResult,
}: AdminDashboardProps) {
  const [elections, setElections] = useState<Election[]>([]);
  const [candidates, setCandidates] = useState<Candidate[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isLoadingCandidates, setIsLoadingCandidates] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState("elections");
  const [editingElection, setEditingElection] = useState<Election | null>(null);
  const [showEditDialog, setShowEditDialog] = useState(false);



  // Load elections and candidates from backend
  useEffect(() => {
    loadElections();
    loadCandidates();
  }, []);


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
      setIsLoadingCandidates(true);
      const candidatesData = await apiService.getAllCandidates();
      setCandidates(candidatesData);
    } catch (err) {
      // Silently fail
    } finally {
      setIsLoadingCandidates(false);
    }
  };

  const handleCreateElection = async (electionData: CreateElectionData) => {
    try {
      await apiService.createElection(electionData);
      await loadElections(); // Reload elections after creation
      setError(null);
    } catch (err) {
      setError('Failed to create election');
    }
  };

  const handleCreateCandidate = async (candidateData: CreateCandidateData) => {
    try {
      await apiService.createCandidate(candidateData);

      // Force immediate reload of both datasets
      await Promise.all([loadCandidates(), loadElections()]);

      // Additional refresh after a short delay to ensure database consistency
      setTimeout(async () => {
        await loadCandidates();
      }, 1000);

      setError(null);
    } catch (err) {
      setError('Failed to create candidate');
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

  const handleEditElection = (election: Election) => {
    setEditingElection(election);
    setShowEditDialog(true);
  };

  const handleUpdateElection = async (electionData: CreateElectionData) => {
    if (!editingElection) return;

    try {
      await apiService.updateElection(editingElection._id, electionData);

      // Close modal and reset state immediately for responsiveness
      setShowEditDialog(false);
      setEditingElection(null);
      setError(null);
      toast.success('Election updated successfully');

      // Trigger background refresh
      await loadElections();
      toast.success('Dashboard data refreshed');
    } catch (err: any) {
      const message = err.message || 'Failed to update election';
      setError(message);
      toast.error(message);
    }
  };

  const handleDeleteElection = async (election: Election) => {
    if (!confirm(`Are you sure you want to delete "${election.title}"? This action cannot be undone.`)) {
      return;
    }

    try {
      await apiService.deleteElection(election._id);
      await loadElections();
      setError(null);
      toast.success('Election deleted successfully');
    } catch (err: any) {
      const message = err.message || 'Failed to delete election';
      setError(message);
      toast.error(message);
    }
  };

  const handleCancelEdit = () => {
    setShowEditDialog(false);
    setEditingElection(null);
  };

  // Function to get elections with real-time status
  const getElectionsWithRealTimeStatus = () => {
    return elections.map(election => ({
      ...election,
      status: getElectionStatus(election.startDate, election.endDate)
    }));
  };

  const electionsWithStatus = getElectionsWithRealTimeStatus();

  // Function to get candidate count for an election
  const getCandidateCount = (electionId: string) => {
    // Ensure both IDs are strings for comparison
    const count = candidates.filter((c) => {
      // Handle both string and ObjectId types
      const candidateElectionId = c.electionId?.toString() || c.electionId;
      return candidateElectionId === electionId;
    }).length;

    return count;
  };

  // Handle tab changes to refresh data
  const handleTabChange = (value: string) => {
    setActiveTab(value);
    // Close edit dialog when switching tabs
    setShowEditDialog(false);
    setEditingElection(null);

    if (value === 'elections') {
      // Refresh data when viewing elections tab
      loadElections();
      loadCandidates();
    }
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
                <h1 className="text-white font-bold text-xl">Admin Dashboard</h1>
                <p className="text-[#d4af37] text-sm font-medium">Nandha Engineering College</p>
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
          {/* Stats Cards */}
          <div className="grid md:grid-cols-3 gap-6 mb-8">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              whileHover={{ y: -6, boxShadow: "0 25px 50px -12px rgba(0, 0, 0, 0.15)" }}
              transition={{ type: "spring", stiffness: 300, damping: 20, delay: 0.1 }}
              className="bg-white rounded-xl shadow-md p-6 border-t-4 border-[#1e3a8a]"
            >
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-gray-500 text-sm mb-2 font-medium uppercase tracking-wide">Total Elections</p>
                  <h3 className="text-3xl font-bold text-[#1e3a8a]">{electionsWithStatus.length}</h3>
                </div>
                <div className="w-14 h-14 bg-gradient-to-br from-[#1e3a8a] to-[#1e3a8a]/80 rounded-xl flex items-center justify-center shadow-lg">
                  <TrendingUp className="w-8 h-8 text-white" strokeWidth={2.5} />
                </div>
              </div>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              whileHover={{ y: -6, boxShadow: "0 25px 50px -12px rgba(0, 0, 0, 0.15)" }}
              transition={{ type: "spring", stiffness: 300, damping: 20, delay: 0.2 }}
              className="bg-white rounded-xl shadow-md p-6 border-t-4 border-[#d4af37]"
            >
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-gray-500 text-sm mb-2 font-medium uppercase tracking-wide">Total Candidates</p>
                  <h3 className="text-3xl font-bold text-[#1e3a8a]">{candidates.length}</h3>
                </div>
                <div className="w-14 h-14 bg-gradient-to-br from-[#d4af37] to-[#d4af37]/80 rounded-xl flex items-center justify-center shadow-lg">
                  <Users className="w-8 h-8 text-white" strokeWidth={2.5} />
                </div>
              </div>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              whileHover={{ y: -6, boxShadow: "0 25px 50px -12px rgba(0, 0, 0, 0.15)" }}
              transition={{ type: "spring", stiffness: 300, damping: 20, delay: 0.3 }}
              className="bg-white rounded-xl shadow-md p-6 border-t-4 border-green-500"
            >
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-gray-500 text-sm mb-2 font-medium uppercase tracking-wide">Active Elections</p>
                  <h3 className="text-3xl font-bold text-[#1e3a8a]">
                    {electionsWithStatus.filter((e) => e.status === "Ongoing").length}
                  </h3>
                </div>
                <div className="w-14 h-14 bg-gradient-to-br from-green-500 to-green-600 rounded-xl flex items-center justify-center shadow-lg">
                  <span className="text-3xl">✓</span>
                </div>
              </div>
            </motion.div>
          </div>

          {/* Welcome Section */}
          <motion.div
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.4, ease: [0.16, 1, 0.3, 1] }}
            className="bg-gradient-to-r from-[#1e3a8a] to-[#1e3a8a]/90 rounded-xl shadow-lg p-8 mb-8 relative overflow-hidden"
          >
            <div className="absolute top-0 right-0 w-64 h-64 bg-[#d4af37]/10 rounded-full -translate-y-1/2 translate-x-1/2"></div>
            <div className="relative z-10">
              <h2 className="text-2xl text-white mb-2 font-bold">Welcome to Admin Dashboard</h2>
              <p className="text-[#d4af37] font-medium">Manage elections, candidates, and view results from this central hub.</p>
            </div>
            {error && (
              <div className="mt-4 p-3 bg-red-50 border border-red-200 rounded-md relative z-10">
                <p className="text-red-600 text-sm">{error}</p>
              </div>
            )}
          </motion.div>

          {/* Tabs */}
          <Tabs value={activeTab} className="space-y-6" onValueChange={handleTabChange}>
            <TabsList className="bg-gradient-to-r from-white to-[#d4af37]/10 shadow-lg p-1 border border-[#d4af37]/20 flex-wrap h-auto">
              <TabsTrigger
                value="create-election"
                className="data-[state=active]:bg-[#1e3a8a] data-[state=active]:text-white font-medium"
              >
                Create Election
              </TabsTrigger>
              <TabsTrigger
                value="create-candidate"
                className="data-[state=active]:bg-[#1e3a8a] data-[state=active]:text-white font-medium"
              >
                Create Candidate
              </TabsTrigger>
              <TabsTrigger
                value="publish-result"
                className="data-[state=active]:bg-[#1e3a8a] data-[state=active]:text-white font-medium"
              >
                Publish Result
              </TabsTrigger>
            </TabsList>

            <TabsContent value="elections">
              <div className="bg-gradient-to-br from-white to-[#1e3a8a]/5 rounded-lg shadow-lg p-6 border border-[#d4af37]/20">
                <div className="flex items-center justify-between mb-6">
                  <h3 className="text-[#1e3a8a] font-bold">All Elections</h3>
                  <Button
                    onClick={() => {
                      loadElections();
                      loadCandidates();
                    }}
                    variant="outline"
                    size="sm"
                    className="border-[#1e3a8a] text-[#1e3a8a] hover:bg-[#1e3a8a] hover:text-white font-medium"
                  >
                    Refresh Data
                  </Button>
                </div>
                {isLoading || isLoadingCandidates ? (
                  <div className="text-center py-8">
                    <p className="text-gray-500">Loading elections and candidates...</p>
                  </div>
                ) : (
                  <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {electionsWithStatus.map((election) => {
                      const displayStatus = election.status || getElectionStatus(election.startDate, election.endDate);
                      const candidateCount = getCandidateCount(election._id);
                      return (
                        <motion.div
                          key={election._id}
                          initial={{ opacity: 0, y: 20 }}
                          animate={{ opacity: 1, y: 0 }}
                          className="group relative bg-white border border-gray-200 rounded-xl p-6 hover:shadow-xl hover:border-[#1e3a8a]/30 transition-all duration-300 h-[320px] flex flex-col justify-between"
                        >
                          <div className="w-full">
                            <div className="flex items-start justify-between mb-4">
                              <div className="flex-1 pr-2">
                                <h4 className="text-[#1e3a8a] text-xl font-bold line-clamp-2 leading-tight h-14">{election.title}</h4>
                              </div>
                              <div className="flex gap-1 shrink-0">
                                {displayStatus !== "Ended" && (
                                  <>
                                    <Button
                                      variant="ghost"
                                      size="sm"
                                      onClick={() => handleEditElection(election)}
                                      className="h-8 w-8 p-0 hover:bg-blue-50"
                                      title="Edit Election"
                                    >
                                      <Edit className="w-4 h-4 text-blue-600" />
                                    </Button>
                                    <Button
                                      variant="ghost"
                                      size="sm"
                                      onClick={() => handleDeleteElection(election)}
                                      className="h-8 w-8 p-0 hover:bg-red-50"
                                      title="Delete Election"
                                    >
                                      <Trash2 className="w-4 h-4 text-red-600" />
                                    </Button>
                                  </>
                                )}
                                {displayStatus === "Ended" && (
                                  <Button
                                    variant="ghost"
                                    size="sm"
                                    onClick={() => handleDeleteElection(election)}
                                    className="h-8 w-8 p-0 hover:bg-red-50"
                                    title="Delete Completed Election"
                                  >
                                    <Trash2 className="w-4 h-4 text-red-600" />
                                  </Button>
                                )}
                              </div>
                            </div>

                            <p className="text-gray-600 text-sm mb-4 line-clamp-3 h-[4.5em]">{election.description}</p>

                            <div className="flex items-center text-sm text-gray-500 mb-2">
                              <Calendar className="w-4 h-4 mr-2 text-[#d4af37]" />
                              {new Date(election.startDate).toLocaleDateString()}
                            </div>
                          </div>

                          <div className="mt-auto pt-4 border-t border-gray-100">
                            <div className="flex items-center justify-between">
                              <span className={`inline-block px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wide ${displayStatus === "Ongoing" ? "bg-green-100 text-green-700" :
                                displayStatus === "Upcoming" ? "bg-blue-100 text-blue-700" :
                                  "bg-gray-100 text-gray-700"
                                }`}>
                                {displayStatus}
                              </span>

                              {displayStatus === "Ended" ? (
                                <Button
                                  variant="ghost"
                                  size="sm"
                                  className="text-[#1e3a8a] hover:text-[#d4af37] p-0 h-auto font-medium"
                                  onClick={() => onPublishResult(election._id)}
                                >
                                  Publish <TrendingUp className="w-3 h-3 ml-1" />
                                </Button>
                              ) : (
                                <span className="text-xs font-semibold text-gray-500 flex items-center">
                                  <Users className="w-3 h-3 mr-1" />
                                  {candidateCount} Candidates
                                </span>
                              )}
                            </div>
                          </div>
                        </motion.div>
                      );
                    })}

                    {electionsWithStatus.length === 0 && !isLoading && (
                      <p className="text-gray-500 col-span-3 text-center py-8">
                        No elections created yet
                      </p>
                    )}
                  </div>
                )}
              </div>
            </TabsContent>

            <TabsContent value="create-election">
              <div className="bg-gradient-to-br from-white to-[#1e3a8a]/5 rounded-lg shadow-lg border border-[#d4af37]/20">
                <CreateElection
                  onSubmit={handleCreateElection}
                  onBackToElections={() => setActiveTab("elections")}
                />
              </div>
            </TabsContent>

            <TabsContent value="create-candidate">
              <div className="bg-gradient-to-br from-white to-[#1e3a8a]/5 rounded-lg shadow-lg border border-[#d4af37]/20">
                <CreateCandidate
                  elections={electionsWithStatus}
                  onSubmit={handleCreateCandidate}
                  onBackToElections={() => setActiveTab("elections")}
                />
              </div>
            </TabsContent>

            <TabsContent value="publish-result">
              <div className="bg-gradient-to-br from-white to-[#1e3a8a]/5 rounded-lg shadow-lg border border-[#d4af37]/20">
                <PublishResult
                  elections={elections.filter((e) => getElectionStatus(e.startDate, e.endDate) === "Ended" && !e.isPublished)}
                  onPublish={async (id) => {
                    await onPublishResult(id);
                    loadElections(); // Refresh elections after publishing
                  }}
                  onBackToElections={() => setActiveTab("elections")}
                />
              </div>
            </TabsContent>
          </Tabs>

          {/* Edit Election Dialog */}
          {showEditDialog && (
            <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
              <div className="bg-gradient-to-br from-white to-[#1e3a8a]/5 rounded-lg shadow-xl max-w-2xl w-full max-h-[90vh] overflow-y-auto m-4 border border-[#d4af37]/20">
                <div className="flex items-center justify-between p-4 border-b border-[#d4af37]/30 bg-gradient-to-r from-[#1e3a8a] to-[#1e3a8a]/90">
                  <h3 className="text-lg font-semibold text-white">Edit Election</h3>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={handleCancelEdit}
                    className="h-8 w-8 p-0 text-white hover:bg-white/20"
                  >
                    <X className="w-4 h-4" />
                  </Button>
                </div>
                <div className="p-4">
                  <EditElection
                    election={editingElection}
                    onSubmit={handleUpdateElection}
                    onCancel={handleCancelEdit}
                  />
                </div>
              </div>
            </div>
          )}
        </motion.div>
      </main>
    </div>
  );
}
