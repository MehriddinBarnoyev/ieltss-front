"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Badge } from "@/components/ui/badge"
import { AuthGuard } from "@/components/auth-guard"
import { useRouter } from "next/navigation"
import { useAdminStore } from "@/lib/store"
import { apiClient } from "@/lib/api"
import { useToast } from "@/hooks/use-toast"
import { ArrowLeft, Plus, Save, Eye, Trash2, AlertCircle, CheckCircle } from "lucide-react"
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group"
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog"

export default function NewTestPage() {
  const router = useRouter()
  const { draftTest, setDraftTest, addQuestion, updateQuestion, removeQuestion, clearDraft } = useAdminStore()
  const { toast } = useToast()
  const [isPublishing, setIsPublishing] = useState(false)
  const [isSaving, setIsSaving] = useState(false)
  const [expandedQuestion, setExpandedQuestion] = useState<number | null>(0)

  const questionsRemaining = Math.max(0, 40 - draftTest.questions.length)
  const canPublish =
    draftTest.questions.length === 40 &&
    draftTest.questions.every(
      (q) => q.question_text.trim() && q.correct_option && q.options.every((opt) => opt.text.trim()),
    )

  const handleTestInfoChange = (field: string, value: string) => {
    setDraftTest({
      ...draftTest,
      [field]: value,
    })
  }

  const handleQuestionChange = (index: number, field: string, value: any) => {
    const updatedQuestion = { ...draftTest.questions[index], [field]: value }
    updateQuestion(index, updatedQuestion)
  }

  const handleOptionChange = (questionIndex: number, optionIndex: number, text: string) => {
    const question = draftTest.questions[questionIndex]
    const updatedOptions = question.options.map((opt, i) => (i === optionIndex ? { ...opt, text } : opt))
    handleQuestionChange(questionIndex, "options", updatedOptions)
  }

  const handleCorrectOptionChange = (questionIndex: number, optionLabel: string) => {
    handleQuestionChange(questionIndex, "correct_option", optionLabel as "A" | "B" | "C" | "D")
  }

  const handleAddQuestion = () => {
    if (draftTest.questions.length < 40) {
      addQuestion()
      setExpandedQuestion(draftTest.questions.length)
    }
  }

  const handleRemoveQuestion = (index: number) => {
    removeQuestion(index)
    if (expandedQuestion === index) {
      setExpandedQuestion(null)
    } else if (expandedQuestion && expandedQuestion > index) {
      setExpandedQuestion(expandedQuestion - 1)
    }
  }

  const handleSaveDraft = async () => {
    if (!draftTest.name.trim()) {
      toast({
        title: "Missing Information",
        description: "Please enter a test name before saving.",
        variant: "destructive",
      })
      return
    }

    setIsSaving(true)
    try {
      // Save draft locally (already handled by Zustand persist)
      toast({
        title: "Draft Saved",
        description: "Your test draft has been saved locally.",
      })
    } catch (error) {
      toast({
        title: "Save Failed",
        description: "Unable to save draft. Please try again.",
        variant: "destructive",
      })
    } finally {
      setIsSaving(false)
    }
  }

  const handlePublishTest = async () => {
    if (!canPublish) {
      toast({
        title: "Cannot Publish",
        description: "Please complete all 40 questions before publishing.",
        variant: "destructive",
      })
      return
    }

    setIsPublishing(true)
    try {
      const testData = {
        name: draftTest.name,
        description: draftTest.description,
        questions: draftTest.questions.map((q) => ({
          question_text: q.question_text,
          correct_option: q.correct_option!,
          options: q.options.map((opt) => ({
            label: opt.label,
            text: opt.text,
          })),
          ...(q.media && { media: q.media }),
        })),
      }

      await apiClient.createTest(testData)
      clearDraft()
      toast({
        title: "Test Published",
        description: "Your test has been published successfully!",
      })
      router.push("/admin/tests")
    } catch (error) {
      toast({
        title: "Publish Failed",
        description: "Unable to publish test. Please try again.",
        variant: "destructive",
      })
    } finally {
      setIsPublishing(false)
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
                <h1 className="text-xl font-semibold text-gray-900">Create New Test</h1>
                <Badge variant={questionsRemaining === 0 ? "default" : "secondary"}>
                  {draftTest.questions.length}/40 Questions
                </Badge>
              </div>
              <div className="flex items-center space-x-3">
                <Button variant="outline" onClick={handleSaveDraft} disabled={isSaving}>
                  <Save className="h-4 w-4 mr-2" />
                  {isSaving ? "Saving..." : "Save Draft"}
                </Button>
                <AlertDialog>
                  <AlertDialogTrigger asChild>
                    <Button className="bg-green-600 hover:bg-green-700" disabled={!canPublish || isPublishing}>
                      <Eye className="h-4 w-4 mr-2" />
                      {isPublishing ? "Publishing..." : "Publish Test"}
                    </Button>
                  </AlertDialogTrigger>
                  <AlertDialogContent>
                    <AlertDialogHeader>
                      <AlertDialogTitle>Publish Test</AlertDialogTitle>
                      <AlertDialogDescription>
                        Are you sure you want to publish this test? Once published, students will be able to take it.
                        {questionsRemaining > 0 && (
                          <span className="block mt-2 text-amber-600 font-medium">
                            Warning: You still need {questionsRemaining} more questions to reach the required 40.
                          </span>
                        )}
                      </AlertDialogDescription>
                    </AlertDialogHeader>
                    <AlertDialogFooter>
                      <AlertDialogCancel>Cancel</AlertDialogCancel>
                      <AlertDialogAction onClick={handlePublishTest} disabled={!canPublish}>
                        Publish Test
                      </AlertDialogAction>
                    </AlertDialogFooter>
                  </AlertDialogContent>
                </AlertDialog>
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
                      style={{ width: `${(draftTest.questions.length / 40) * 100}%` }}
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
                        Ready to publish!
                      </span>
                    )}
                  </p>
                </CardHeader>
                <CardContent>
                  <div className="space-y-2 max-h-96 overflow-y-auto">
                    {draftTest.questions.map((question, index) => {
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
                    {draftTest.questions.length < 40 && (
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
                      value={draftTest.name}
                      onChange={(e) => handleTestInfoChange("name", e.target.value)}
                      placeholder="e.g., IELTS Reading Practice Test 1"
                      className="mt-1"
                    />
                  </div>
                  <div>
                    <Label htmlFor="test-description">Description</Label>
                    <Textarea
                      id="test-description"
                      value={draftTest.description}
                      onChange={(e) => handleTestInfoChange("description", e.target.value)}
                      placeholder="Brief description of the test content and difficulty level"
                      className="mt-1"
                    />
                  </div>
                </CardContent>
              </Card>

              {/* Questions */}
              {draftTest.questions.length === 0 ? (
                <Card>
                  <CardContent className="pt-6">
                    <div className="text-center py-12">
                      <Plus className="h-12 w-12 mx-auto mb-4 text-gray-400" />
                      <h3 className="text-lg font-medium text-gray-900 mb-2">No questions yet</h3>
                      <p className="text-gray-500 mb-4">Start building your test by adding the first question.</p>
                      <Button onClick={handleAddQuestion} className="bg-blue-600 hover:bg-blue-700">
                        <Plus className="h-4 w-4 mr-2" />
                        Add First Question
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              ) : (
                draftTest.questions.map((question, index) => (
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
                ))
              )}

              {/* Add Question Button */}
              {draftTest.questions.length > 0 && draftTest.questions.length < 40 && (
                <Card>
                  <CardContent className="pt-6">
                    <Button
                      onClick={handleAddQuestion}
                      variant="outline"
                      className="w-full h-16 text-lg border-dashed border-2 hover:border-blue-500 hover:text-blue-600 bg-transparent"
                    >
                      <Plus className="h-6 w-6 mr-2" />
                      Add Question {draftTest.questions.length + 1}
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
