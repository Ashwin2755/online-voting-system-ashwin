const isLocal = window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1';

// Robust API URL selection:
// 1. Get from env
let envApiUrl = import.meta.env.VITE_API_URL;

// 2. Safety check: If we are NOT local, but the env var points to localhost, ignore it.
// This prevents production builds from accidentally trying to hit localhost if .env was included.
if (!isLocal && envApiUrl && envApiUrl.includes('localhost')) {
  console.warn('Detected localhost API URL in production environment. Switching to production backend.');
  envApiUrl = undefined;
}

const API_BASE_URL = envApiUrl ||
  (isLocal ? 'http://localhost:5000' : 'https://online-voting-system-ashwin-1.onrender.com');


export interface LoginResponse {
  message: string;
  token: string;
  user: {
    id: string;
    email?: string;
    username?: string;
    role: string;
    fullName?: string;
    studentId?: string;
    department?: string;
    year?: string;
  };
}

export interface RegisterData {
  fullName: string;
  email: string;
  studentId: string;
  department: string;
  year: string;
  password: string;
}

export interface LoginLog {
  _id: string;
  email: string;
  studentId?: string;
  userType: 'admin' | 'student';
  loginTime: string;
  ipAddress: string;
  userAgent: string;
}

export interface Election {
  _id: string;
  title: string;
  description: string;
  startDate: string;
  endDate: string;
  status: 'Upcoming' | 'Ongoing' | 'Ended';
  createdBy: string;
  isPublished?: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface CreateElectionData {
  title: string;
  description: string;
  startDate: string;
  endDate: string;
}

export interface Candidate {
  _id: string;
  name: string;
  position: string;
  electionId: string | any; // Allow both string and ObjectId types
  department: string;
  photoUrl?: string;
  votes: number;
  createdAt: string;
  updatedAt: string;
}

export interface CreateCandidateData {
  name: string;
  position: string;
  electionId: string;
  department: string;
  photoUrl?: string;
}

export interface VoteData {
  electionId: string;
  candidateId: string;
  studentId: string;
}

export interface VoteStatus {
  hasVoted: boolean;
  votedFor?: string;
  votedAt?: string;
}

export interface ElectionResults {
  totalVotes: number;
  results: {
    _id: string;
    name: string;
    position: string;
    department: string;
    photoUrl?: string;
    votes: number;
    percentage: string;
  }[];
}

export interface ForgotPasswordResponse {
  message: string;
  email?: string;
}

export interface VerifyOTPResponse {
  message: string;
  verified: boolean;
}

export interface ResetPasswordResponse {
  message: string;
  success: boolean;
}

class ApiService {
  private getAuthHeaders() {
    const token = localStorage.getItem('token');
    if (token) {
      console.log("TOKEN (localStorage):", token);
    } else {
      console.log("TOKEN: null");
    }
    return {
      'Content-Type': 'application/json',
      ...(token && { Authorization: `Bearer ${token}` }),
    };
  }

  private async callApi(endpoint: string, options: RequestInit = {}): Promise<Response> {
    const url = endpoint.startsWith('http') ? endpoint : `${API_BASE_URL}${endpoint}`;

    const response = await fetch(url, {
      ...options,
      credentials: 'include',
      headers: {
        ...this.getAuthHeaders(),
        ...options.headers,
      },
    });

    // Handle session expiry (401 Unauthorized)
    if (response.status === 401 && !url.includes('/auth/login') && !url.includes('/api/login')) {
      console.warn('Session expired (401). Clearing storage.');
      localStorage.removeItem('token');
      localStorage.removeItem('user');
      localStorage.removeItem('currentPage');
      // Dispatch event or just let the app handle the throw
    }

    return response;
  }

  async adminLogin(username: string, password: string): Promise<LoginResponse> {
    const response = await this.callApi('/auth/admin-login', {
      method: 'POST',
      body: JSON.stringify({ username, password }),
    });

    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.message || 'Login failed');
    }

    const data = await response.json();
    localStorage.setItem('token', data.token);
    localStorage.setItem('user', JSON.stringify(data.user));
    return data;
  }

  async studentLogin(email: string, studentId: string, password: string): Promise<LoginResponse> {
    const response = await this.callApi('/auth/login', {
      method: 'POST',
      body: JSON.stringify({ email, studentId, password }),
    });

    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.message || 'Login failed');
    }

    const data = await response.json();
    localStorage.setItem('token', data.token);
    localStorage.setItem('user', JSON.stringify(data.user));
    return data;
  }

  async studentRegister(registerData: RegisterData): Promise<{ message: string; student: any }> {
    const response = await this.callApi('/auth/register', {
      method: 'POST',
      body: JSON.stringify(registerData),
    });

    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.message || 'Registration failed');
    }

    return await response.json();
  }

  async getLoginLogs(): Promise<LoginLog[]> {
    const response = await this.callApi('/api/admin/login-logs', {
      method: 'GET',
    });

    if (!response.ok) {
      throw new Error('Failed to fetch login logs');
    }

    return await response.json();
  }

  async getRegisteredStudents(): Promise<any[]> {
    const response = await this.callApi('/admin/students', {
      method: 'GET',
    });

    if (!response.ok) {
      throw new Error('Failed to fetch students');
    }

    return await response.json();
  }

  async testConnection(): Promise<{ message: string }> {
    const response = await this.callApi('/test');
    return await response.json();
  }

  // Election methods
  async createElection(electionData: CreateElectionData): Promise<{ message: string; election: Election }> {
    const user = this.getCurrentUser();
    const response = await this.callApi('/admin/elections', {
      method: 'POST',
      body: JSON.stringify({
        ...electionData,
        createdBy: user?.email || 'admin'
      }),
    });

    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.message || 'Failed to create election');
    }

    return await response.json();
  }

  async getAllElections(): Promise<Election[]> {
    const response = await this.callApi('/elections', {
      method: 'GET',
    });

    if (!response.ok) {
      throw new Error('Failed to fetch elections');
    }

    return await response.json();
  }

  async getElectionById(id: string): Promise<Election> {
    const response = await this.callApi(`/elections/${id}`, {
      method: 'GET',
    });

    if (!response.ok) {
      throw new Error('Failed to fetch election');
    }

    return await response.json();
  }

  async updateElectionStatus(id: string, status: 'Upcoming' | 'Ongoing' | 'Ended'): Promise<{ message: string; election: Election }> {
    const response = await this.callApi(`/admin/elections/${id}/status`, {
      method: 'PUT',
      body: JSON.stringify({ status }),
    });

    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.message || 'Failed to update election status');
    }

    return await response.json();
  }

  async publishResults(id: string): Promise<{ message: string; election: Election }> {
    const response = await this.callApi(`/admin/elections/${id}/publish`, {
      method: 'PUT',
    });

    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.message || 'Failed to publish results');
    }

    return await response.json();
  }

  async updateElection(id: string, electionData: CreateElectionData): Promise<{ message: string; election: Election }> {
    const response = await this.callApi(`/admin/elections/${id}`, {
      method: 'PUT',
      body: JSON.stringify(electionData),
    });

    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.message || 'Failed to update election');
    }

    return await response.json();
  }

  async deleteElection(id: string): Promise<{ message: string }> {
    const response = await this.callApi(`/admin/elections/${id}`, {
      method: 'DELETE',
    });

    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.message || 'Failed to delete election');
    }

    return await response.json();
  }

  // Candidate methods
  async createCandidate(candidateData: CreateCandidateData): Promise<{ message: string; candidate: Candidate }> {
    const response = await this.callApi('/admin/candidates', {
      method: 'POST',
      body: JSON.stringify(candidateData),
    });

    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.message || 'Failed to create candidate');
    }

    return await response.json();
  }

  async getAllCandidates(): Promise<Candidate[]> {
    const response = await this.callApi('/candidates', {
      method: 'GET',
    });

    if (!response.ok) {
      throw new Error('Failed to fetch candidates');
    }

    return await response.json();
  }

  async getCandidatesByElection(electionId: string): Promise<Candidate[]> {
    const response = await this.callApi(`/candidates/election/${electionId}`, {
      method: 'GET',
    });

    if (!response.ok) {
      throw new Error('Failed to fetch candidates for election');
    }

    return await response.json();
  }

  async deleteCandidate(candidateId: string): Promise<{ message: string }> {
    const response = await this.callApi(`/admin/candidates/${candidateId}`, {
      method: 'DELETE',
    });

    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.message || 'Failed to delete candidate');
    }

    return await response.json();
  }

  // Vote methods
  async submitVote(voteData: VoteData): Promise<{ message: string; voteId: string }> {
    const response = await this.callApi('/votes/submit', {
      method: 'POST',
      body: JSON.stringify(voteData),
    });

    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.message || 'Failed to submit vote');
    }

    return await response.json();
  }

  async getStudentVotes(studentId: string): Promise<any[]> {
    try {
      const response = await this.callApi(`/votes/student/${studentId}`, {
        method: 'GET',
      });

      if (!response.ok) {
        console.error('Failed to fetch student votes:', response.status);
        return [];
      }

      const data = await response.json();

      if (!Array.isArray(data)) {
        return [];
      }

      // Normalize the vote data to ensure electionId is always accessible
      const normalizedVotes = data.map((vote) => {
        return {
          ...vote,
          // Ensure electionId is a string ID
          electionId: typeof vote.electionId === 'string'
            ? vote.electionId
            : vote.electionId?._id || vote.electionId?.id
        };
      });

      return normalizedVotes;
    } catch (error) {
      console.error('Error fetching student votes:', error);
      return [];
    }
  }

  async getVoteStatus(electionId: string, studentId: string): Promise<VoteStatus> {
    const response = await this.callApi(`/votes/status/${electionId}/${studentId}`, {
      method: 'GET',
    });

    if (!response.ok) {
      throw new Error('Failed to fetch vote status');
    }

    return await response.json();
  }

  async getElectionResults(electionId: string): Promise<ElectionResults> {
    const response = await this.callApi(`/results/${electionId}`, {
      method: 'GET',
    });

    if (!response.ok) {
      throw new Error('Failed to fetch election results');
    }

    return await response.json();
  }

  async deleteVote(voteId: string): Promise<{ message: string }> {
    const response = await this.callApi(`/votes/${voteId}`, {
      method: 'DELETE',
    });

    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.message || 'Failed to delete vote');
    }

    return await response.json();
  }

  // Forgot Password methods
  async forgotPassword(email: string): Promise<ForgotPasswordResponse> {
    const response = await this.callApi('/auth/forgot-password', {
      method: 'POST',
      body: JSON.stringify({ email }),
    });

    if (!response.ok) {
      const error = await response.json();
      // Prefer the specific error detail if available
      throw new Error(error.error || error.message || 'Failed to send reset link');
    }

    return await response.json();
  }

  async verifyOTP(email: string, otp: string): Promise<VerifyOTPResponse> {
    const response = await this.callApi('/auth/verify-otp', {
      method: 'POST',
      body: JSON.stringify({ email, otp }),
    });

    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.message || 'Failed to verify OTP');
    }

    return await response.json();
  }

  async resetPassword(email: string, otp: string, newPassword: string): Promise<ResetPasswordResponse> {
    const response = await this.callApi('/auth/reset-password', {
      method: 'POST',
      body: JSON.stringify({ email, otp, newPassword }),
    });

    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.message || 'Failed to reset password');
    }

    return await response.json();
  }

  async resetPasswordWithToken(token: string, email: string, newPassword: string): Promise<ResetPasswordResponse> {
    const response = await this.callApi('/auth/reset-password-token', {
      method: 'POST',
      body: JSON.stringify({ token, email, newPassword }),
    });

    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.message || 'Failed to reset password');
    }

    return await response.json();
  }

  async logout() {
    try {
      // Call backend to clear server-side session/cookie
      await this.callApi('/auth/logout', { method: 'POST' });
    } catch (e) {
      console.error('Logout error:', e);
    }

    // Clear all session-related storage
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    localStorage.removeItem('currentPage');

    // Clear session storage as well
    sessionStorage.clear();

    // Clear any cookies on client side (for browsers that support it)
    document.cookie = 'token=; expires=Thu, 01 Jan 1970 00:00:00 UTC; path=/;';
  }

  getCurrentUser() {
    const user = localStorage.getItem('user');
    return user ? JSON.parse(user) : null;
  }

  isAuthenticated(): boolean {
    return !!localStorage.getItem('token');
  }

  async verifySession(timeoutMs: number = 5000): Promise<any> {
    // Create a timeout promise to avoid long waits on slow/cold servers
    const timeoutPromise = new Promise<never>((_, reject) => {
      setTimeout(() => reject(new Error('Session verification timeout')), timeoutMs);
    });

    try {
      const response = await Promise.race([
        this.callApi('/auth/verify'),
        timeoutPromise
      ]);

      if (!response.ok) {
        throw new Error('Session invalid');
      }
      const data = await response.json();
      if (data.user) {
        localStorage.setItem('user', JSON.stringify(data.user));
      }
      return data.user;
    } catch (error: any) {
      console.error('Session verification failed:', error.message);

      // If it's a timeout, we MIGHT fall back to cache IF token exists
      // but if it's a 401 (handled in callApi), we should definitely fail
      const token = localStorage.getItem('token');
      const cachedUser = localStorage.getItem('user');

      if (error.message === 'Session verification timeout' && token && cachedUser) {
        console.log('Using cached session data due to timeout');
        return JSON.parse(cachedUser);
      }

      // Always clear on hard failure or invalid token
      localStorage.removeItem('user');
      localStorage.removeItem('token');
      localStorage.removeItem('currentPage');
      throw error;
    }
  }
}

export const apiService = new ApiService();