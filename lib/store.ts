import { create } from "zustand"
import { persist } from "zustand/middleware"
import type { User, Question, Answer, TestResult } from "./types"

interface AuthState {
  user: User | null
  token: string | null
  isAuthenticated: boolean
  login: (user: User, token: string) => void
  logout: () => void
}

interface TestState {
  currentTest: {
    testId: string | null
    userId: string | null // Added userId to store user from API response
    questions: Question[]
    answers: Answer[]
    userAnswers: Record<string, "A" | "B" | "C" | "D" | null>
    startTime: number | null
  }
  result: TestResult | null
  setCurrentTest: (testId: string, userId: string, questions: Question[], answers: Answer[]) => void // Removed answers parameter, added userId
  setUserAnswer: (questionId: string, answer: "A" | "B" | "C" | "D" | null) => void
  setResult: (result: TestResult) => void
  clearTest: () => void
}

interface AdminState {
  draftTest: {
    name: string
    description: string
    questions: {
      question_text: string
      correct_option: "A" | "B" | "C" | "D" | null
      options: { label: "A" | "B" | "C" | "D"; text: string }[]
      media?: { type: "image" | "audio"; url: string }
    }[]
  }
  setDraftTest: (draft: AdminState["draftTest"]) => void
  addQuestion: () => void
  updateQuestion: (index: number, question: AdminState["draftTest"]["questions"][0]) => void
  removeQuestion: (index: number) => void
  clearDraft: () => void
}

export const useAuthStore = create<AuthState>()(
  persist(
    (set) => ({
      user: null,
      token: null,
      isAuthenticated: false,
      login: (user, token) => {
        localStorage.setItem("auth_token", token)
        document.cookie = `auth_token=${token}; path=/; max-age=${7 * 24 * 60 * 60}` // 7 days
        set({ user, token, isAuthenticated: true })
      },
      logout: () => {
        localStorage.removeItem("auth_token")
        document.cookie = "auth_token=; path=/; expires=Thu, 01 Jan 1970 00:00:00 GMT"
        set({ user: null, token: null, isAuthenticated: false })
      },
    }),
    {
      name: "auth-storage",
    },
  ),
)

export const useTestStore = create<TestState>((set) => ({
  currentTest: {
    testId: null,
    userId: null, // Added userId field
    questions: [],
    answers: [],
    userAnswers: {},
    startTime: null,
  },
  result: null,
  setCurrentTest: (
    testId,
    userId,
    questions,
    answers, // Updated function signature
  ) =>
    set({
      currentTest: {
        testId,
        userId, // Store userId from API response
        questions,
        answers,
        userAnswers: {},
        startTime: Date.now(),
      },
    }),
  setUserAnswer: (questionId, answer) =>
    set((state) => ({
      currentTest: {
        ...state.currentTest,
        userAnswers: {
          ...state.currentTest.userAnswers,
          [questionId]: answer,
        },
      },
    })),
  setResult: (result) => set({ result }),
  clearTest: () =>
    set({
      currentTest: {
        testId: null,
        userId: null, // Reset userId
        questions: [],
        answers: [],
        userAnswers: {},
        startTime: null,
      },
      result: null,
    }),
}))

export const useAdminStore = create<AdminState>()(
  persist(
    (set) => ({
      draftTest: {
        name: "",
        description: "",
        questions: [],
      },
      setDraftTest: (draft) => set({ draftTest: draft }),
      addQuestion: () =>
        set((state) => ({
          draftTest: {
            ...state.draftTest,
            questions: [
              ...state.draftTest.questions,
              {
                question_text: "",
                correct_option: null,
                options: [
                  { label: "A", text: "" },
                  { label: "B", text: "" },
                  { label: "C", text: "" },
                  { label: "D", text: "" },
                ],
              },
            ],
          },
        })),
      updateQuestion: (index, question) =>
        set((state) => ({
          draftTest: {
            ...state.draftTest,
            questions: state.draftTest.questions.map((q, i) => (i === index ? question : q)),
          },
        })),
      removeQuestion: (index) =>
        set((state) => ({
          draftTest: {
            ...state.draftTest,
            questions: state.draftTest.questions.filter((_, i) => i !== index),
          },
        })),
      clearDraft: () =>
        set({
          draftTest: {
            name: "",
            description: "",
            questions: [],
          },
        }),
    }),
    {
      name: "admin-draft-storage",
    },
  ),
)
