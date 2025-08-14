"use client"

import { useEffect, useState } from "react"
import { useParams, useRouter } from "next/navigation"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Progress } from "@/components/ui/progress"
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group"
import { Label } from "@/components/ui/label"
import { Badge } from "@/components/ui/badge"
import { useTestStore } from "@/lib/store"
import { apiClient } from "@/lib/api"
import { useToast } from "@/hooks/use-toast"
import { Clock, ChevronLeft, ChevronRight, Flag, CheckCircle } from "lucide-react"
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

export default function TestPage() {
  const params = useParams()
  const router = useRouter()
  const testId = params.testId as string
  const { currentTest, setUserAnswer, setResult } = useTestStore()
  const { toast } = useToast()

  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0)
  const [timeRemaining, setTimeRemaining] = useState(60 * 60) // 60 minutes in seconds
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [showSubmitDialog, setShowSubmitDialog] = useState(false)

  // Timer effect
  useEffect(() => {
    if (timeRemaining <= 0) {
      handleSubmitTest()
      return
    }

    const timer = setInterval(() => {
      setTimeRemaining((prev) => prev - 1)
    }, 1000)

    return () => clearInterval(timer)
  }, [timeRemaining])

  // Redirect if no test data
  useEffect(() => {
    if (!currentTest.testId || currentTest.testId !== testId) {
      router.push("/")
    }
  }, [currentTest.testId, testId, router])

  const formatTime = (seconds: number) => {
    const hours = Math.floor(seconds / 3600)
    const minutes = Math.floor((seconds % 3600) / 60)
    const secs = seconds % 60
    return `${hours.toString().padStart(2, "0")}:${minutes.toString().padStart(2, "0")}:${secs.toString().padStart(2, "0")}`
  }

  const currentQuestion = currentTest.questions[currentQuestionIndex]
  const selectedAnswer = currentTest.userAnswers[currentQuestion?.question_id] || null

  const handleAnswerChange = (value: string) => {
    if (currentQuestion) {
      setUserAnswer(currentQuestion.question_id, value as "A" | "B" | "C" | "D")
    }
  }

  const goToQuestion = (index: number) => {
    if (index >= 0 && index < currentTest.questions.length) {
      setCurrentQuestionIndex(index)
    }
  }

  const getAnsweredCount = () => {
    return Object.values(currentTest.userAnswers).filter(Boolean).length
  }

  const handleSubmitTest = async () => {
    if (isSubmitting) return

    setIsSubmitting(true)
    try {
      // Get user ID from the test start response stored in the test store
      const userId = currentTest.userId // Updated to use actual user ID from test start response

      const submission = {
        user_id: userId || "temp-user-id",
        answers: currentTest.questions.map((question) => ({
          question_id: question.question_id,
          selected_option: currentTest.userAnswers[question.question_id] || null,
        })),
      }

      const result = await apiClient.submitTest(testId, submission)
      setResult(result)
      router.push(`/test/${testId}/results`)
    } catch (error) {
      toast({
        title: "Submission Failed",
        description: "Unable to submit your test. Please try again.",
        variant: "destructive",
      })
    } finally {
      setIsSubmitting(false)
      setShowSubmitDialog(false)
    }
  }

  if (!currentQuestion) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <p className="text-gray-600">Loading test...</p>
        </div>
      </div>
    )
  }

  const progress = ((currentQuestionIndex + 1) / currentTest.questions.length) * 100
  const answeredCount = getAnsweredCount()
  const unansweredCount = currentTest.questions.length - answeredCount

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white shadow-sm border-b sticky top-0 z-10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <div className="flex items-center space-x-4">
              <h1 className="text-xl font-semibold text-gray-900">IELTS Practice Test</h1>
              <Badge variant="outline" className="text-blue-600 border-blue-600">
                Question {currentQuestionIndex + 1} of {currentTest.questions.length}
              </Badge>
            </div>
            <div className="flex items-center space-x-4">
              <div className="flex items-center space-x-2 text-sm text-gray-600">
                <CheckCircle className="h-4 w-4 text-green-600" />
                <span>{answeredCount} answered</span>
              </div>
              <div className="flex items-center space-x-2 text-sm">
                <Clock className={`h-4 w-4 ${timeRemaining < 300 ? "text-red-600" : "text-gray-600"}`} />
                <span className={timeRemaining < 300 ? "text-red-600 font-semibold" : "text-gray-600"}>
                  {formatTime(timeRemaining)}
                </span>
              </div>
              <AlertDialog open={showSubmitDialog} onOpenChange={setShowSubmitDialog}>
                <AlertDialogTrigger asChild>
                  <Button variant="outline" className="text-blue-600 border-blue-600 hover:bg-blue-50 bg-transparent">
                    <Flag className="h-4 w-4 mr-2" />
                    Submit Test
                  </Button>
                </AlertDialogTrigger>
                <AlertDialogContent>
                  <AlertDialogHeader>
                    <AlertDialogTitle>Submit Test</AlertDialogTitle>
                    <AlertDialogDescription>
                      Are you sure you want to submit your test? You have answered {answeredCount} out of{" "}
                      {currentTest.questions.length} questions.
                      {unansweredCount > 0 && (
                        <span className="block mt-2 text-amber-600 font-medium">
                          Warning: {unansweredCount} questions remain unanswered and will be marked as incorrect.
                        </span>
                      )}
                    </AlertDialogDescription>
                  </AlertDialogHeader>
                  <AlertDialogFooter>
                    <AlertDialogCancel>Continue Test</AlertDialogCancel>
                    <AlertDialogAction onClick={handleSubmitTest} disabled={isSubmitting}>
                      {isSubmitting ? "Submitting..." : "Submit Test"}
                    </AlertDialogAction>
                  </AlertDialogFooter>
                </AlertDialogContent>
              </AlertDialog>
            </div>
          </div>
        </div>
      </header>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="grid lg:grid-cols-4 gap-8">
          {/* Question Navigation Sidebar */}
          <div className="lg:col-span-1">
            <Card className="sticky top-24">
              <CardHeader>
                <CardTitle className="text-lg">Question Navigation</CardTitle>
                <Progress value={progress} className="w-full" />
                <p className="text-sm text-gray-600">
                  {answeredCount} of {currentTest.questions.length} completed
                </p>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-5 gap-2">
                  {currentTest.questions.map((_, index) => {
                    const isAnswered = currentTest.userAnswers[currentTest.questions[index].question_id]
                    const isCurrent = index === currentQuestionIndex
                    return (
                      <Button
                        key={index}
                        variant={isCurrent ? "default" : isAnswered ? "secondary" : "outline"}
                        size="sm"
                        className={`h-10 w-10 p-0 ${
                          isCurrent
                            ? "bg-blue-600 hover:bg-blue-700"
                            : isAnswered
                              ? "bg-green-100 text-green-800 hover:bg-green-200"
                              : "hover:bg-gray-100"
                        }`}
                        onClick={() => goToQuestion(index)}
                      >
                        {index + 1}
                      </Button>
                    )
                  })}
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Main Question Area */}
          <div className="lg:col-span-3">
            <Card>
              <CardHeader>
                <div className="flex justify-between items-start">
                  <CardTitle className="text-xl">Question {currentQuestionIndex + 1}</CardTitle>
                  <Badge variant={selectedAnswer ? "default" : "secondary"}>
                    {selectedAnswer ? "Answered" : "Not Answered"}
                  </Badge>
                </div>
              </CardHeader>
              <CardContent className="space-y-6">
                {/* Media Content */}
                {currentQuestion.media_url && (
                  <div className="bg-gray-100 rounded-lg p-4">
                    {currentQuestion.media_type === "image" ? (
                      <img
                        src={currentQuestion.media_url || "/placeholder.svg"}
                        alt="Question media"
                        className="max-w-full h-auto rounded"
                      />
                    ) : currentQuestion.media_type === "audio" ? (
                      <audio controls className="w-full">
                        <source src={currentQuestion.media_url} type="audio/mpeg" />
                        Your browser does not support the audio element.
                      </audio>
                    ) : null}
                  </div>
                )}

                {/* Question Text */}
                <div className="prose max-w-none">
                  <p className="text-lg leading-relaxed text-gray-900">{currentQuestion.question_text}</p>
                </div>

                {/* Answer Options */}
                <div className="space-y-4">
                  <h3 className="font-semibold text-gray-900">Choose the correct answer:</h3>
                  <RadioGroup value={selectedAnswer || ""} onValueChange={handleAnswerChange}>
                    {currentQuestion.options?.map((option) => (
                      <div
                        key={option.id}
                        className="flex items-start space-x-3 p-4 rounded-lg border hover:bg-gray-50"
                      >
                        <RadioGroupItem value={option.option_label} id={option.id} className="mt-1" />
                        <Label htmlFor={option.id} className="flex-1 cursor-pointer">
                          <span className="font-medium text-blue-600 mr-2">{option.option_label}.</span>
                          <span className="text-gray-900">{option.option_text}</span>
                        </Label>
                      </div>
                    ))}
                  </RadioGroup>
                </div>

                {/* Navigation Buttons */}
                <div className="flex justify-between pt-6 border-t">
                  <Button
                    variant="outline"
                    onClick={() => goToQuestion(currentQuestionIndex - 1)}
                    disabled={currentQuestionIndex === 0}
                  >
                    <ChevronLeft className="h-4 w-4 mr-2" />
                    Previous
                  </Button>
                  <Button
                    onClick={() => goToQuestion(currentQuestionIndex + 1)}
                    disabled={currentQuestionIndex === currentTest.questions.length - 1}
                    className="bg-blue-600 hover:bg-blue-700"
                  >
                    Next
                    <ChevronRight className="h-4 w-4 ml-2" />
                  </Button>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </div>
  )
}
