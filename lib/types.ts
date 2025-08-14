// API Types based on the Swagger specification
export interface User {
  id: string
  full_name: string
  email: string
  role: "admin" | "user"
}

export interface Question {
  question_id: string
  test_id: string
  question_text: string
  correct_option: "A" | "B" | "C" | "D"
  media_type?: "image" | "audio" | null
  media_url?: string | null
  options: Option[]
}

export interface Option {
  id: string
  question_id: string
  option_label: "A" | "B" | "C" | "D"
  option_text: string
}

export interface Answer {
  question_id: string
  options: Option[]
}

export interface Test {
  id: string
  name: string
  description: string
  created_at?: string
  questions?: Question[]
  questionCount?: number
  attempts?: number
  averageScore?: number
  status?: "draft" | "published"
}

export interface TestStartResponse {
  user: User
  testId: string
  questions: Question[]
}

export interface TestSubmission {
  user_id: string
  answers: {
    question_id: string
    selected_option: "A" | "B" | "C" | "D" | null
  }[]
}

export interface TestResult {
  id?: string
  score: number
  total_questions: number
  correct_answers: number
  attempt_id: string
  band_score?: number
  user_name?: string
  user_email?: string
  test_name?: string
  time_taken?: number
  submitted_at?: string
}

export interface AuthResponse {
  token: string
  user: User
}

export interface CreateTestRequest {
  name: string
  description: string
  questions: {
    question_text: string
    correct_option: "A" | "B" | "C" | "D"
    options: {
      label: "A" | "B" | "C" | "D"
      text: string
    }[]
    media?: {
      type: "image" | "audio"
      url: string
    }
  }[]
}

export interface FeedbackItem {
  id: string
  user_name: string
  user_email: string
  test_name: string
  feedback_text: string
  rating?: number
  submitted_at: string
  attempt_id: string
}
