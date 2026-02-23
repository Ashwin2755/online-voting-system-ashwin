import { useState, useEffect } from "react";
import { LandingPage } from "./components/LandingPage";
import { AdminLogin } from "./components/AdminLogin";
import { StudentLogin } from "./components/StudentLogin";
import { StudentRegister } from "./components/StudentRegister";
import { ForgotPassword } from "./components/ForgotPassword";
import { ResetPassword } from "./components/ResetPassword";
import { AdminDashboard } from "./components/AdminDashboard";
import { StudentDashboard } from "./components/StudentDashboard";
import { VotingPage } from "./components/VotingPage";
import { ResultsPage } from "./components/ResultsPage";
import { Toaster } from "./components/ui/sonner";
import { toast } from "sonner";
import { apiService } from "./services/api";

type Page =
  | "landing"
  | "admin-login"
  | "student-login"
  | "student-register"
  | "forgot-password"
  | "reset-password"
  | "admin-dashboard"
  | "student-dashboard"
  | "voting"
  | "results";

interface Election {
  id: string;
  title: string;
  description: string;
  startDate: string;
  endDate: string;
  status: "Ongoing" | "Upcoming" | "Ended";
}

interface Candidate {
  id: string;
  name: string;
  position: string;
  electionId: string;
  department: string;
  photoUrl: string;
}

interface Vote {
  id: string;
  electionId: string;
  candidateId: string;
  studentId: string;
  timestamp: string;
}

interface Student {
  fullName: string;
  email: string;
  studentId: string;
  department: string;
  year: string;
}

interface User {
  id: string;
  email: string;
  role: string;
  fullName?: string;
  studentId?: string;
  department?: string;
  year?: string;
}

export default function App() {
  const [currentPage, setCurrentPage] = useState<Page>("landing");
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [currentStudent, setCurrentStudent] = useState<Student | null>(null);
  const [selectedElectionId, setSelectedElectionId] = useState<string | null>(null);
  const [selectedElection, setSelectedElection] = useState<any | null>(null);
  const [refreshKey, setRefreshKey] = useState<number>(0);
  const [studentVotes, setStudentVotes] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [resetToken, setResetToken] = useState<string | null>(null);
  const [resetEmail, setResetEmail] = useState<string | null>(null);

  // A set of pages that require authentication — never accessible via direct URL
  const PROTECTED_PAGES: Page[] = ['admin-dashboard', 'student-dashboard', 'voting', 'results'];

  // Restore session and page on mount
  useEffect(() => {
    const restoreSession = async () => {
      console.log('Restoring session...');
      try {
        // Check for reset password token in URL — the ONLY page allowed via URL param
        const params = new URLSearchParams(window.location.search);
        const action = params.get('action');
        const tokenParam = params.get('token');
        const emailParam = params.get('email');

        if (tokenParam && action === 'reset-password') {
          console.log('Reset password link detected. Capturing token.');
          setResetToken(tokenParam);
          setResetEmail(emailParam);
          setCurrentPage('reset-password');
          setIsLoading(false);
          return;
        }

        // Clean any ?page= param from URL immediately
        // DO NOT clean ?token= yet if we are on reset-password page
        if (params.get('page') && action !== 'reset-password') {
          window.history.replaceState({}, '', window.location.pathname);
        }

        const token = localStorage.getItem('token');
        console.log("Session Restoration TOKEN:", token ? "Found" : "Not Found");

        // IMPROVEMENT: No token? Go straight to landing instantly. 
        if (!token) {
          localStorage.removeItem('currentPage');
          setCurrentPage('landing');
          setIsLoading(false);
          return;
        }

        // Verify session with the backend - Only hits this if token exists
        try {
          const user = await apiService.verifySession(4000);

          if (user) {
            console.log('Session verified successfully for:', user.role);
            setCurrentUser(user);

            const savedPage = localStorage.getItem('currentPage') as Page;

            // If it's a student, restore student state
            if (user.role === 'student') {
              setCurrentStudent({
                fullName: user.fullName || '',
                email: user.email,
                studentId: user.studentId || '',
                department: user.department || '',
                year: user.year || ''
              });

              // Lazy load student votes (don't block initial render)
              if (user.studentId) {
                apiService.getStudentVotes(user.studentId)
                  .then(votes => setStudentVotes(votes || []))
                  .catch(() => setStudentVotes([]));
              }
            }

            // Restore any pending election context (for results or voting)
            let electionRestored = false;
            const savedElectionId = localStorage.getItem('selectedElectionId');

            if (savedElectionId && (savedPage === 'results' || savedPage === 'voting')) {
              console.log('Restoring election context for ID:', savedElectionId);
              try {
                const election = await apiService.getElectionById(savedElectionId);
                if (election) {
                  setSelectedElectionId(savedElectionId);
                  setSelectedElection(election);
                  electionRestored = true;
                }
              } catch (err) {
                console.error('Failed to restore election details:', err);
              }
            }

            // Determine which page to show
            if (savedPage && PROTECTED_PAGES.includes(savedPage)) {
              if ((savedPage === 'results' || savedPage === 'voting') && !electionRestored) {
                console.warn('Election data missing for results/voting page. Falling back to dashboard.');
                setCurrentPage(user.role === 'admin' ? 'admin-dashboard' : 'student-dashboard');
              } else {
                setCurrentPage(savedPage);
              }
            } else if (user.role === 'admin') {
              setCurrentPage('admin-dashboard');
            } else if (user.role === 'student') {
              setCurrentPage('student-dashboard');
            }
          } else {
            // Session invalid — clear storage and stay on landing
            console.warn('Session verification returned no user');
            localStorage.removeItem('user');
            localStorage.removeItem('token');
            localStorage.removeItem('currentPage');
            setCurrentPage('landing');
          }
        } catch (verifyErr: any) {
          console.error('Session verification error:', verifyErr.message);
          // If verifySession specifically threw/handled a 401, it cleared storage already
          // But we must ensure we navigate to landing and stop loading
          localStorage.removeItem('user');
          localStorage.removeItem('token');
          localStorage.removeItem('currentPage');
          setCurrentPage('landing');
        }
      } catch (e: any) {
        console.error('Core restoration error:', e.message);
        localStorage.removeItem('user');
        localStorage.removeItem('token');
        localStorage.removeItem('currentPage');
        setCurrentPage('landing');
      } finally {
        setIsLoading(false);
      }
    };

    restoreSession();
  }, []);

  // Handle browser back/forward buttons
  useEffect(() => {
    const handlePopState = (event: PopStateEvent) => {
      // Only navigate to a page stored in history state (state we pushed ourselves)
      // Never read ?page= from URL — it is unsafe for protected pages
      if (event.state && event.state.page) {
        const targetPage = event.state.page as Page;
        // If the target is a protected page, only allow if the user is authenticated
        if (PROTECTED_PAGES.includes(targetPage)) {
          const token = localStorage.getItem('token');
          if (!token) {
            // Not authenticated — go back to landing and clean URL
            window.history.replaceState({ page: 'landing' }, '', window.location.pathname);
            setCurrentPage('landing');
            return;
          }
        }
        setCurrentPage(targetPage);
      } else {
        setCurrentPage('landing');
      }
    };

    window.addEventListener('popstate', handlePopState);
    return () => window.removeEventListener('popstate', handlePopState);
  }, []);

  // Sync state to browser history (but do NOT expose protected pages in URL)
  useEffect(() => {
    const currentState = window.history.state;
    if (currentState?.page !== currentPage) {
      // For protected pages: store state but keep URL clean (no ?page= param)
      if (PROTECTED_PAGES.includes(currentPage)) {
        window.history.pushState({ page: currentPage }, '', window.location.pathname);
      } else if (currentPage === 'reset-password') {
        // Keep reset-password URL as-is (it has a token in it)
        window.history.pushState({ page: currentPage }, '', window.location.href);
      } else {
        // For public pages just clean the URL
        window.history.pushState({ page: currentPage }, '', window.location.pathname);
      }
    }
  }, [currentPage]);

  // Persist current page whenever it changes
  useEffect(() => {
    if (currentPage !== 'landing') {
      localStorage.setItem('currentPage', currentPage);
    }

    // Also sync selectedElectionId if it's set
    if (selectedElectionId) {
      localStorage.setItem('selectedElectionId', selectedElectionId);
    } else if (currentPage !== 'results' && currentPage !== 'voting') {
      // Clear it if we aren't on a page that needs it
      localStorage.removeItem('selectedElectionId');
    }
  }, [currentPage, selectedElectionId]);

  // Mock data
  const [elections, setElections] = useState<Election[]>([
    {
      id: "1",
      title: "Student Council Election 2025",
      description: "Annual student council leadership election",
      startDate: "2025-10-01T09:00",
      endDate: "2025-10-15T17:00",
      status: "Ongoing",
    },
    {
      id: "2",
      title: "Sports Committee Election 2025",
      description: "Election for sports committee representatives",
      startDate: "2025-10-20T09:00",
      endDate: "2025-10-25T17:00",
      status: "Upcoming",
    },
    {
      id: "3",
      title: "Cultural Committee Election 2024",
      description: "Previous year cultural committee election",
      startDate: "2024-09-01T09:00",
      endDate: "2024-09-10T17:00",
      status: "Ended",
    },
  ]);

  const [candidates, setCandidates] = useState<Candidate[]>([
    {
      id: "1",
      name: "Rajesh Kumar",
      position: "President",
      electionId: "1",
      department: "Computer Science",
      photoUrl: "https://images.unsplash.com/photo-1672685667592-0392f458f46f?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxwcm9mZXNzaW9uYWwlMjBwb3J0cmFpdCUyMG1hbnxlbnwxfHx8fDE3NTk5OTA5OTd8MA&ixlib=rb-4.1.0&q=80&w=1080",
    },
    {
      id: "2",
      name: "Priya Sharma",
      position: "President",
      electionId: "1",
      department: "Electronics & Communication",
      photoUrl: "https://images.unsplash.com/photo-1581065178026-390bc4e78dad?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxwcm9mZXNzaW9uYWwlMjBwb3J0cmFpdCUyMHdvbWFufGVufDF8fHx8MTc1OTk3MDg1NHww&ixlib=rb-4.1.0&q=80&w=1080",
    },
    {
      id: "3",
      name: "Arun Patel",
      position: "Vice President",
      electionId: "1",
      department: "Mechanical",
      photoUrl: "https://images.unsplash.com/photo-1672685667592-0392f458f46f?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxwcm9mZXNzaW9uYWwlMjBwb3J0cmFpdCUyMG1hbnxlbnwxfHx8fDE3NTk5OTA5OTd8MA&ixlib=rb-4.1.0&q=80&w=1080",
    },
    {
      id: "4",
      name: "Sneha Reddy",
      position: "Vice President",
      electionId: "1",
      department: "Information Technology",
      photoUrl: "https://images.unsplash.com/photo-1581065178026-390bc4e78dad?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxwcm9mZXNzaW9uYWwlMjBwb3J0cmFpdCUyMHdvbWFufGVufDF8fHx8MTc1OTk3MDg1NHww&ixlib=rb-4.1.0&q=80&w=1080",
    },
    {
      id: "5",
      name: "Karthik Vijay",
      position: "Sports Captain",
      electionId: "2",
      department: "Civil",
      photoUrl: "https://images.unsplash.com/photo-1672685667592-0392f458f46f?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxwcm9mZXNzaW9uYWwlMjBwb3J0cmFpdCUyMG1hbnxlbnwxfHx8fDE3NTk5OTA5OTd8MA&ixlib=rb-4.1.0&q=80&w=1080",
    },
    {
      id: "6",
      name: "Divya Menon",
      position: "Sports Captain",
      electionId: "2",
      department: "Electrical & Electronics",
      photoUrl: "https://images.unsplash.com/photo-1581065178026-390bc4e78dad?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxwcm9mZXNzaW9uYWwlMjBwb3J0cmFpdCUyMHdvbWFufGVufDF8fHx8MTc1OTk3MDg1NHww&ixlib=rb-4.1.0&q=80&w=1080",
    },
  ]);

  const [votes, setVotes] = useState<Vote[]>([]);

  const [registeredStudents, setRegisteredStudents] = useState<Student[]>([
    {
      fullName: "Demo Student",
      email: "student@nec.edu",
      studentId: "NEC2025001",
      department: "Computer Science",
      year: "3",
    },
  ]);

  // Helper function to determine election status
  const getElectionStatus = (startDate: string, endDate: string): "Ongoing" | "Upcoming" | "Ended" => {
    const now = new Date();
    const start = new Date(startDate);
    const end = new Date(endDate);

    if (now < start) return "Upcoming";
    if (now > end) return "Ended";
    return "Ongoing";
  };

  // Handlers
  const handlePortalSelect = (portal: "admin" | "student") => {
    if (portal === "admin") {
      setCurrentPage("admin-login");
    } else {
      setCurrentPage("student-login");
    }
  };

  const handleAdminLogin = (userData: User) => {
    setCurrentUser(userData);
    setCurrentPage("admin-dashboard");
  };

  const handleStudentLogin = (userData: User) => {
    setCurrentUser(userData);
    setCurrentStudent({
      fullName: userData.fullName || '',
      email: userData.email,
      studentId: userData.studentId || '',
      department: userData.department || '',
      year: userData.year || ''
    });
    setCurrentPage("student-dashboard");

    // Load the student's votes immediately after login so the dashboard
    // can show correct "Voted" state without extra refresh.
    if (userData.studentId) {
      apiService.getStudentVotes(userData.studentId)
        .then((data) => setStudentVotes(data || []))
        .catch((err) => {
          setStudentVotes([]);
        });
    }
  };

  const handleStudentRegister = () => {
    toast.success("Registration successful! Please login with your credentials.");
    setCurrentPage("student-login");
  };

  const handleCreateElection = (electionData: Omit<Election, "id" | "status">) => {
    const status = getElectionStatus(electionData.startDate, electionData.endDate);
    const newElection: Election = {
      ...electionData,
      id: Date.now().toString(),
      status,
    };
    setElections([...elections, newElection]);
    toast.success("Election created successfully!");
  };

  const handleCreateCandidate = (candidateData: Omit<Candidate, "id">) => {
    const newCandidate: Candidate = {
      ...candidateData,
      id: Date.now().toString(),
    };
    setCandidates([...candidates, newCandidate]);
    toast.success("Candidate added successfully!");
  };

  const handleEditCandidate = (candidateId: string, updatedData: Omit<Candidate, "id">) => {
    setCandidates(candidates.map(candidate =>
      candidate.id === candidateId
        ? { ...candidate, ...updatedData }
        : candidate
    ));
  };

  const handleDeleteCandidate = (candidateId: string) => {
    setCandidates(candidates.filter(candidate => candidate.id !== candidateId));
  };

  const handlePublishResult = async (electionId: string) => {
    try {
      await apiService.publishResults(electionId);
      toast.success("Results published successfully!");
      // If we are in admin dashboard, we might want to refresh elections
      // But App.tsx doesn't have an easy way to trigger refresh in AdminDashboard
      // unless we use a key or similar. 
      // Fortunately AdminDashboard has its own loadElections.
    } catch (err) {
      console.error('Failed to publish results:', err);
      toast.error('Failed to publish results');
    }
  };

  const handleVoteClick = (electionId: string, election?: any) => {
    setSelectedElectionId(electionId);
    setSelectedElection(election);
    setCurrentPage("voting");
  };

  const handleSubmitVote = async (candidateId: string) => {
    if (!currentStudent || !selectedElectionId) return;

    try {
      // Update studentVotes from backend FIRST before navigating
      // so the dashboard receives the updated votes immediately
      if (currentStudent && currentStudent.studentId) {
        const updated = await apiService.getStudentVotes(currentStudent.studentId);
        setStudentVotes(updated || []);
      }

      // Add to local votes for any other local state tracking
      const newVote: Vote = {
        id: Date.now().toString(),
        electionId: selectedElectionId,
        candidateId,
        studentId: currentStudent.studentId,
        timestamp: new Date().toISOString(),
      };
      setVotes([...votes, newVote]);

      toast.success("Vote submitted successfully!");

      // Force refresh of StudentDashboard (key change) and navigate
      setRefreshKey(prev => prev + 1);
      setCurrentPage("student-dashboard");
      setSelectedElectionId(null);
      setSelectedElection(null);
    } catch (err) {
      console.error('Failed to process vote submission:', err);
      toast.error('Error processing your vote');
    }
  };

  const handleViewResults = async (electionId: string) => {
    try {
      // Fetch the election details from backend
      const election = await apiService.getElectionById(electionId);
      setSelectedElectionId(electionId);
      setSelectedElection(election);
      setCurrentPage("results");
    } catch (error) {
      console.error("Error fetching election for results:", error);
      toast.error("Failed to load election details");
    }
  };

  const handleForgotPassword = () => {
    setCurrentPage("forgot-password");
  };

  const handleForgotPasswordSuccess = () => {
    toast.success("Password reset successfully! Please login with your new password.");
    setCurrentPage("student-login");
  };

  const handleLogout = async () => {
    try {
      await apiService.logout();
    } catch (e) {
      console.error('Logout error:', e);
    }
    // Clear all local state
    setCurrentUser(null);
    setCurrentStudent(null);
    setSelectedElectionId(null);
    setSelectedElection(null);
    setStudentVotes([]);
    setRefreshKey(0);
    // Clean the URL and go to landing — prevents back-button re-entry into protected pages
    window.history.replaceState({ page: 'landing' }, '', window.location.pathname);
    setCurrentPage("landing");
    toast.info("Logged out successfully");
  };

  // Render current page
  const renderPage = () => {
    switch (currentPage) {
      case "landing":
        return <LandingPage onSelectPortal={handlePortalSelect} />;

      case "admin-login":
        return (
          <AdminLogin
            onLogin={handleAdminLogin}
            onBack={() => setCurrentPage("landing")}
          />
        );

      case "student-login":
        return (
          <StudentLogin
            onLogin={handleStudentLogin}
            onBack={() => setCurrentPage("landing")}
            onForgotPassword={handleForgotPassword}
          />
        );

      case "student-register":
        return (
          <StudentRegister
            onRegister={handleStudentRegister}
            onBack={() => setCurrentPage("student-login")}
          />
        );

      case "forgot-password":
        return (
          <ForgotPassword
            onBack={() => setCurrentPage("student-login")}
            onSuccess={handleForgotPasswordSuccess}
          />
        );

      case "reset-password": {
        return (
          <ResetPassword
            token={resetToken || ''}
            email={resetEmail || ''}
            onBack={() => {
              window.history.replaceState({}, '', window.location.pathname);
              setResetToken(null);
              setResetEmail(null);
              setCurrentPage("student-login");
            }}
            onSuccess={() => {
              window.history.replaceState({}, '', window.location.pathname);
              setResetToken(null);
              setResetEmail(null);
              handleForgotPasswordSuccess();
            }}
          />
        );
      }

      case "admin-dashboard":
        return (
          <AdminDashboard
            onLogout={handleLogout}
            onPublishResult={handlePublishResult}
            onViewResults={handleViewResults}
          />
        );

      case "student-dashboard":
        if (!currentStudent) {
          return (
            <div className="min-h-screen flex flex-col items-center justify-center bg-slate-50">
              <div className="w-12 h-12 border-4 border-indigo-600 border-t-transparent rounded-full animate-spin mb-4" />
              <p className="text-slate-500 font-medium">Restoring student portal...</p>
            </div>
          );
        }
        return (
          <StudentDashboard
            key={refreshKey}
            student={currentStudent}
            onLogout={handleLogout}
            votes={votes}
            onVote={handleVoteClick}
            studentVotes={studentVotes}
            setStudentVotes={setStudentVotes}
            onViewResults={handleViewResults}
          />
        );

      case "voting":
        return selectedElection && currentUser ? (
          <VotingPage
            election={selectedElection}
            currentUser={currentUser}
            onSubmitVote={handleSubmitVote}
            onBack={() => setCurrentPage("student-dashboard")}
          />
        ) : (
          <div className="min-h-screen flex items-center justify-center">
            <p className="text-gray-500">Loading voting page...</p>
          </div>
        );

      case "results":
        if (!selectedElection) {
          return (
            <div className="min-h-screen flex flex-col items-center justify-center bg-slate-50">
              <div className="w-12 h-12 border-4 border-amber-500 border-t-transparent rounded-full animate-spin mb-4" />
              <p className="text-slate-500 font-medium">Loading election results...</p>
            </div>
          );
        }
        return (
          <ResultsPage
            election={selectedElection}
            currentUser={currentUser}
            onLogout={handleLogout}
            onBack={() => setCurrentPage(currentUser?.role === 'admin' ? "admin-dashboard" : "student-dashboard")}
          />
        );

      default:
        return <LandingPage onSelectPortal={handlePortalSelect} />;
    }
  };

  // Show loading screen while restoring session
  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-blue-50 to-indigo-100">
        <div className="text-center">
          <div className="relative">
            <div className="animate-spin rounded-full h-16 w-16 border-4 border-blue-200 border-t-blue-600 mx-auto"></div>
            <div className="absolute inset-0 flex items-center justify-center">
              <div className="h-8 w-8 rounded-full bg-blue-600 animate-pulse"></div>
            </div>
          </div>
          <p className="text-gray-600 mt-4 font-medium italic">Waking up secure server...</p>
          <p className="text-gray-400 text-sm mt-1">SmartVoting leverages cloud security which may take a moment to initialize.</p>
        </div>
      </div>
    );
  }

  return (
    <>
      {renderPage()}
      <Toaster position="top-right" />
    </>
  );
}
