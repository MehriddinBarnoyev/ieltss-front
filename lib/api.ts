import type { AuthResponse, CreateTestRequest, TestResult, TestStartResponse, TestSubmission, Test } from "./types"

const API_BASE_URL = process.env.NEXT_PUBLIC_API_BASE_URL || "http://localhost:3001"

class ApiClient {
  private getAuthHeaders(): HeadersInit {
    const token = localStorage.getItem("auth_token")
    return {
      "Content-Type": "application/json",
      ...(token && { Authorization: `Bearer ${token}` }),
    }
  }

  private async request<T>(endpoint: string, options: RequestInit = {}): Promise<T> {
    const url = `${API_BASE_URL}${endpoint}`
    const response = await fetch(url, {
      ...options,
      headers: {
        ...this.getAuthHeaders(),
        ...options.headers,
      },
    })

    if (response.status === 401 || response.status === 403) {
      // Clear auth state on unauthorized
      localStorage.removeItem("auth_token")
      document.cookie = "auth_token=; path=/; expires=Thu, 01 Jan 1970 00:00:00 GMT"

      // Redirect to admin login if on admin route
      if (typeof window !== "undefined" && window.location.pathname.startsWith("/admin")) {
        window.location.href = "/admin"
      }

      throw new Error("Authentication required")
    }

    if (!response.ok) {
      const error = await response.text()
      throw new Error(`API Error: ${response.status} - ${error}`)
    }

    return response.json()
  }

  // Auth endpoints
  async login(email: string, password: string): Promise<AuthResponse> {
    return this.request<AuthResponse>("/api/auth/login", {
      method: "POST",
      body: JSON.stringify({ email, password }),
    })
  }

  async register(
    full_name: string,
    email: string,
    password: string,
    role: "admin" | "user" = "admin",
  ): Promise<AuthResponse> {
    return this.request<AuthResponse>("/api/auth/register", {
      method: "POST",
      body: JSON.stringify({ full_name, email, password, role }),
    })
  }

  // User test endpoints
  async startTest(full_name: string, email: string): Promise<TestStartResponse> {
    const response = await this.request<TestStartResponse>("/api/tests/start", {
      method: "POST",
      body: JSON.stringify({ full_name, email }),
    })

    return response
  }

  async submitTest(testId: string, submission: TestSubmission): Promise<TestResult> {
    return this.request<TestResult>(`/api/tests/${testId}/submit`, {
      method: "POST",
      body: JSON.stringify(submission),
    })
  }

  async submitFeedback(testId: string, attempt_id: string, feedback_text: string): Promise<void> {
    return this.request<void>(`/api/tests/${testId}/feedback`, {
      method: "POST",
      body: JSON.stringify({ attempt_id, feedback_text }),
    })
  }

  // Admin test management endpoints
  async getAllTests(): Promise<Test[]> {
    return this.request<Test[]>("/api/admin/tests")
  }

  async getTest(testId: string): Promise<Test> {
    return this.request<Test>(`/api/admin/tests/${testId}`)
  }

  async createTest(testData: CreateTestRequest): Promise<{ message: string; testId: string; questionIds: string[] }> {
    return this.request("/api/admin/tests", {
      method: "POST",
      body: JSON.stringify(testData),
    })
  }

  async updateTest(testId: string, testData: CreateTestRequest): Promise<void> {
    return this.request(`/api/admin/tests/${testId}`, {
      method: "PUT",
      body: JSON.stringify(testData),
    })
  }

  async deleteTest(testId: string): Promise<void> {
    return this.request(`/api/admin/tests/${testId}`, {
      method: "DELETE",
    })
  }

  // Admin analytics endpoints
  async getTestResults(testId: string): Promise<TestResult[]> {
    return this.request<TestResult[]>(`/api/admin/tests/${testId}/results`)
  }

  async getAllTestResults(): Promise<TestResult[]> {
    return this.request<TestResult[]>("/api/admin/tests/results")
  }

  async getTestFeedback(testId: string): Promise<any[]> {
    return this.request<any[]>(`/api/admin/tests/${testId}/feedback`)
  }

  async getAllFeedback(): Promise<any[]> {
    return this.request<any[]>("/api/admin/feedback")
  }

  async getDashboardStats(): Promise<{
    totalTests: number
    totalAttempts: number
    averageScore: number
    activeUsers: number
  }> {
    return this.request("/api/admin/stats")
  }
}

export const apiClient = new ApiClient()
