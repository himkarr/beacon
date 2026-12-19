import axios from "axios";

const TOKEN_KEY = "beacon_token";

export function getToken() {
  return localStorage.getItem(TOKEN_KEY);
}

export function setToken(token: string) {
  localStorage.setItem(TOKEN_KEY, token);
}

export function clearToken() {
  localStorage.removeItem(TOKEN_KEY);
}

export const api = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL ?? "http://127.0.0.1:8000",
});

api.interceptors.request.use(config => {
  const token = getToken();
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

api.interceptors.response.use(
  response => response,
  error => {
    if (error.response?.status === 401) {
      clearToken();
      if (!window.location.pathname.startsWith("/login")) {
        window.location.href = "/login";
      }
    }
    return Promise.reject(error);
  },
);

export interface User {
  id: string;
  email: string;
}

export interface AuthResponse {
  access_token: string;
  token_type: string;
  user: User;
}

export interface Finding {
  tool: string;
  severity: string;
  title: string;
  message: string;
  file: string;
  line: number | null;
  category: string | null;
  recommendation: string | null;
  package: string | null;
  fingerprint?: string | null;
}

export interface AIFindingExplanation {
  finding_index: number;
  explanation: string;
  remediation: string;
  priority: number;
}

export interface AIAnalysis {
  executive_summary: string;
  security_score: number;
  risk_level: string;
  top_recommendations: string[];
  findings: AIFindingExplanation[];
}

export interface ScanResult {
  summary: {
    total: number;
    severity: Record<string, number>;
    tools: Record<string, number>;
  };
  findings: Finding[];
  errors: Record<string, string>;
  ai_analysis: AIAnalysis | null;
  ai_error: string | null;
}

export interface ScanJobResponse {
  job_id: string;
  owner?: string;
  repository?: string;
  status: "QUEUED" | "RUNNING" | "COMPLETED" | "FAILED";
  result: ScanResult | null;
  error: string | null;
}

export interface ScanSummary {
  job_id: string;
  owner: string;
  repository: string;
  status: "QUEUED" | "RUNNING" | "COMPLETED" | "FAILED";
  created_at: string | null;
  summary: ScanResult["summary"] | null;
}

export const registerUser = (email: string, password: string) =>
  api.post<AuthResponse>("/auth/register", { email, password });

export const loginUser = (email: string, password: string) =>
  api.post<AuthResponse>("/auth/login", { email, password });

export const getMe = () => api.get<User>("/auth/me");

export const scanGithubRepository = (github_url: string) =>
  api.post<Pick<ScanJobResponse, "job_id" | "status">>("/scan/github", { github_url });

export const getScanJob = (jobId: string) =>
  api.get<ScanJobResponse>(`/scan/job/${jobId}`);

export const listScans = (limit = 10) =>
  api.get<{ scans: ScanSummary[] }>("/scans", { params: { limit } });
