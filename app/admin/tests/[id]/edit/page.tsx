"use client"

import { useState, useEffect } from "react"
import { useParams, useRouter } from "next/navigation"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Badge } from "@/components/ui/badge"
import { AuthGuard } from "@/components/auth-guard"
import { useToast } from "@/hooks/use-toast"
import { ArrowLeft, Save, Trash2, AlertCircle, CheckCircle, Plus } from "lucide-react"
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group"

interface EditableTest {
  id: string
  name: string
  description: string
  questions: {
    id?: string
    question_text: string
    correct_option: "A" | "B" | "C" | "D" | null
    options: { label: "A" | "B" | "C" | "D"; text: string }[]
    media?: { type: "image" | "audio"; url: string }
  }[]
}

export default function EditTestPage() {
  const params = useParams()
  const router = useRouter()
  const testId = params.id as string
  const { toast } = useToast()

  const [test, setTest] = useState<EditableTest | null>(null)
  const [isLoading, setIsLoading] = useState(true)
  const [isSaving, setIsSaving] = useState(false)
  const [expandedQuestion, setExpandedQuestion] = useState<number | null>(0)

  useEffect(() => {
    // Mock loading test data - replace with actual API call
    setTimeout(() => {
      setTest({
        id: testId,
        name: "IELTS Reading Practice Test 1",
        description: "Comprehensive reading test with academic passages",
        questions: [
          {
            id: "q1",
            question_text: "What is the primary purpose of the passage about renewable energy?",
            correct_option: "C",
            options: [
              { label: "A", text: "To argue against the use of fossil fuels" },
              { label: "B", text: "To explain how solar panels work" },
              { label: "C", text: "To discuss the benefits of renewable energy sources" },
              { label: "D", text: "To compare different types of energy" },
            ],
          },
          // Add more mock questions as needed
        ],
      })
      setIsLoading(false)
    }, 1000)
  }, [testId])

  if (isLoading) {
    return (
      <AuthGuard>
        <div className="min-h-screen flex items-center justify-center">
          <div className="text-center">
            <p className="text-gray-600">Loading test...</p>
          </div>
        </div>
      </AuthGuard>
    )
  }

  if (!test) {
    return (
      <AuthGuard>
        <div className="min-h-screen flex items-center justify-center">
          <div className="text-center">
            <h2 className="text-2xl font-bold text-gray-900 mb-2">Test Not Found</h2>
            <p className="text-gray-600 mb-4">The test you're looking for doesn't exist.</p>
            <Button onClick={() => router.push("/admin/tests")}>Back to Tests</Button>
          </div>
        </div>
      </AuthGuard>
    )
  }

  const questionsRemaining = Math.max(0, 40 - test.questions.length)
  const canPublish =
    test.questions.length === 40 &&
    test.questions.every((q) => q.question_text.trim() && q.correct_option && q.options.every((opt) => opt.text.trim()))

  const handleTestInfoChange = (field: string, value: string) => {
    setTest((prev) => (prev ? { ...prev, [field]: value } : null))
  }

  const handleQuestionChange = (index: number, field: string, value: any) => {
    setTest((prev) => {
      if (!prev) return null
      const updatedQuestions = [...prev.questions]
      updatedQuestions[index] = { ...updatedQuestions[index], [field]: value }
      return { ...prev, questions: updatedQuestions }
    })
  }

  const handleOptionChange = (questionIndex: number, optionIndex: number, text: string) => {
    setTest((prev) => {
      if (!prev) return null
      const updatedQuestions = [...prev.questions]
      const updatedOptions = updatedQuestions[questionIndex].options.map((opt, i) =>
        i === optionIndex ? { ...opt, text } : opt,
      )
      updatedQuestions[questionIndex] = { ...updatedQuestions[questionIndex], options: updatedOptions }
      return { ...prev, questions: updatedQuestions }
    })
  }

  const handleCorrectOptionChange = (questionIndex: number, optionLabel: string) => {
    handleQuestionChange(questionIndex, "correct_option", optionLabel as "A" | "B" | "C" | "D")
  }

  const handleAddQuestion = () => {
    if (!test || test.questions.length >= 40) return

    const newQuestion = {
      question_text: "",
      correct_option: null,
      options: [
        { label: "A" as const, text: "" },
        { label: "B" as const, text: "" },
        { label: "C" as const, text: "" },
        { label: "D" as const, text: "" },
      ],
    }

    setTest((prev) =>
      prev
        ? {
            ...prev,
            questions: [...prev.questions, newQuestion],
          }
        : null,
    )
    setExpandedQuestion(test.questions.length)
  }

  const handleRemoveQuestion = (index: number) => {
    setTest((prev) => {
      if (!prev) return null
      const updatedQuestions = prev.questions.filter((_, i) => i !== index)
      return { ...prev, questions: updatedQuestions }
    })

    if (expandedQuestion === index) {
      setExpandedQuestion(null)
    } else if (expandedQuestion && expandedQuestion > index) {
      setExpandedQuestion(expandedQuestion - 1)
    }
  }

  const handleSaveTest = async () => {
    if (!test?.name.trim()) {
      toast({
        title: "Missing Information",
        description: "Please enter a test name before saving.",
        variant: "destructive",
      })
      return
    }

    setIsSaving(true)
    try {
      // Mock API call - replace with actual API call
      await new Promise((resolve) => setTimeout(resolve, 1000))
      toast({
        title: "Test Saved",
        description: "Your test has been saved successfully.",
      })
    } catch (error) {
      toast({
        title: "Save Failed",
        description: "Unable to save test. Please try again.",
        variant: "destructive",
      })
    } finally {
      setIsSaving(false)
    }
  }

  const getQuestionStatus = (question: any) => {
    if (!question.question_text.trim()) return "empty"
    if (!question.correct_option) return "incomplete"
    if (question.options.some((opt: any) => !opt.text.trim())) return "incomplete"
    return "complete"
  }

  return (
    <AuthGuard>
      <div className="min-h-screen bg-gray-50">
        {/* Header */}
        <header className="bg-white shadow-sm border-b sticky top-0 z-10">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="flex justify-between items-center h-16">
              <div className="flex items-center space-x-4">
                <Button
                  variant="ghost"
                  onClick={() => router.push("/admin/tests")}
                  className="text-gray-600 hover:text-gray-900"
                >
                  <ArrowLeft className="h-4 w-4 mr-2" />
                  Back to Tests
                </Button>
                <h1 className="text-xl font-semibold text-gray-900">Edit Test</h1>
                <Badge variant={questionsRemaining === 0 ? "default" : "secondary"}>
                  {test.questions.length}/40 Questions
                </Badge>
              </div>
              <div className="flex items-center space-x-3">
                <Button variant="outline" onClick={handleSaveTest} disabled={isSaving}>
                  <Save className="h-4 w-4 mr-2" />
                  {isSaving ? "Saving..." : "Save Changes"}
                </Button>
              </div>
            </div>
          </div>
        </header>

        <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <div className="grid lg:grid-cols-4 gap-8">
            {/* Sidebar */}
            <div className="lg:col-span-1">
              <Card className="sticky top-24">
                <CardHeader>
                  <CardTitle className="text-lg">Test Progress</CardTitle>
                  <div className="w-full bg-gray-200 rounded-full h-2">
                    <div
                      className="bg-blue-600 h-2 rounded-full transition-all duration-300"
                      style={{ width: `${(test.questions.length / 40) * 100}%` }}
                    />
                  </div>
                  <p className="text-sm text-gray-600">
                    {questionsRemaining > 0 ? (
                      <span className="flex items-center text-amber-600">
                        <AlertCircle className="h-4 w-4 mr-1" />
                        {questionsRemaining} questions remaining
                      </span>
                    ) : (
                      <span className="flex items-center text-green-600">
                        <CheckCircle className="h-4 w-4 mr-1" />
                        Complete!
                      </span>
                    )}
                  </p>
                </CardHeader>
                <CardContent>
                  <div className="space-y-2 max-h-96 overflow-y-auto">
                    {test.questions.map((question, index) => {
                      const status = getQuestionStatus(question)
                      return (
                        <Button
                          key={index}
                          variant={expandedQuestion === index ? "default" : "ghost"}
                          size="sm"
                          className={`w-full justify-start text-left ${
                            status === "complete"
                              ? "border-l-4 border-l-green-500"
                              : status === "incomplete"
                                ? "border-l-4 border-l-yellow-500"
                                : "border-l-4 border-l-gray-300"
                          }`}
                          onClick={() => setExpandedQuestion(expandedQuestion === index ? null : index)}
                        >
                          <span className="truncate">
                            Q{index + 1}: {question.question_text || "Untitled Question"}
                          </span>
                        </Button>
                      )
                    })}
                    {test.questions.length < 40 && (
                      <Button variant="outline" size="sm" className="w-full bg-transparent" onClick={handleAddQuestion}>
                        <Plus className="h-4 w-4 mr-2" />
                        Add Question
                      </Button>
                    )}
                  </div>
                </CardContent>
              </Card>
            </div>

            {/* Main Content */}
            <div className="lg:col-span-3 space-y-6">
              {/* Test Information */}
              <Card>
                <CardHeader>
                  <CardTitle>Test Information</CardTitle>
                  <CardDescription>Basic details about your IELTS practice test</CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div>
                    <Label htmlFor="test-name">Test Name *</Label>
                    <Input
                      id="test-name"
                      value={test.name}
                      onChange={(e) => handleTestInfoChange("name", e.target.value)}
                      placeholder="e.g., IELTS Reading Practice Test 1"
                      className="mt-1"
                    />
                  </div>
                  <div>
                    <Label htmlFor="test-description">Description</Label>
                    <Textarea
                      id="test-description"
                      value={test.description}
                      onChange={(e) => handleTestInfoChange("description", e.target.value)}
                      placeholder="Brief description of the test content and difficulty level"
                      className="mt-1"
                    />
                  </div>
                </CardContent>
              </Card>

              {/* Questions */}
              {test.questions.map((question, index) => (
                <Card key={index} className={expandedQuestion === index ? "ring-2 ring-blue-500" : ""}>
                  <CardHeader>
                    <div className="flex items-center justify-between">
                      <CardTitle className="text-lg">Question {index + 1}</CardTitle>
                      <div className="flex items-center space-x-2">
                        <Badge variant={getQuestionStatus(question) === "complete" ? "default" : "secondary"}>
                          {getQuestionStatus(question) === "complete"
                            ? "Complete"
                            : getQuestionStatus(question) === "incomplete"
                              ? "Incomplete"
                              : "Empty"}
                        </Badge>
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => handleRemoveQuestion(index)}
                          className="text-red-600 hover:text-red-700"
                        >
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </div>
                    </div>
                  </CardHeader>
                  {expandedQuestion === index && (
                    <CardContent className="space-y-6">
                      <div>
                        <Label htmlFor={`question-${index}`}>Question Text *</Label>
                        <Textarea
                          id={`question-${index}`}
                          value={question.question_text}
                          onChange={(e) => handleQuestionChange(index, "question_text", e.target.value)}
                          placeholder="Enter the question text here..."
                          className="mt-1 min-h-[100px]"
                        />
                      </div>

                      <div>
                        <Label>Answer Options *</Label>
                        <div className="mt-2 space-y-3">
                          {question.options.map((option, optIndex) => (
                            <div key={optIndex} className="flex items-center space-x-3">
                              <span className="font-medium text-blue-600 min-w-[20px]">{option.label}.</span>
                              <Input
                                value={option.text}
                                onChange={(e) => handleOptionChange(index, optIndex, e.target.value)}
                                placeholder={`Option ${option.label}`}
                                className="flex-1"
                              />
                            </div>
                          ))}
                        </div>
                      </div>

                      <div>
                        <Label>Correct Answer *</Label>
                        <RadioGroup
                          value={question.correct_option || ""}
                          onValueChange={(value) => handleCorrectOptionChange(index, value)}
                          className="mt-2"
                        >
                          <div className="flex space-x-6">
                            {question.options.map((option) => (
                              <div key={option.label} className="flex items-center space-x-2">
                                <RadioGroupItem value={option.label} id={`correct-${index}-${option.label}`} />
                                <Label
                                  htmlFor={`correct-${index}-${option.label}`}
                                  className="font-medium text-blue-600"
                                >
                                  {option.label}
                                </Label>
                              </div>
                            ))}
                          </div>
                        </RadioGroup>
                      </div>
                    </CardContent>
                  )}
                </Card>
              ))}

              {/* Add Question Button */}
              {test.questions.length < 40 && (
                <Card>
                  <CardContent className="pt-6">
                    <Button
                      onClick={handleAddQuestion}
                      variant="outline"
                      className="w-full h-16 text-lg border-dashed border-2 hover:border-blue-500 hover:text-blue-600 bg-transparent"
                    >
                      <Plus className="h-6 w-6 mr-2" />
                      Add Question {test.questions.length + 1}
                    </Button>
                  </CardContent>
                </Card>
              )}
            </div>
          </div>
        </main>
      </div>
    </AuthGuard>
  )
}
