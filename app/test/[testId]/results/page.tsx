"use client"

import { useEffect, useState } from "react"
import { useParams, useRouter } from "next/navigation"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Textarea } from "@/components/ui/textarea"
import { Label } from "@/components/ui/label"
import { useTestStore } from "@/lib/store"
import { apiClient } from "@/lib/api"
import { useToast } from "@/hooks/use-toast"
import { Trophy, Clock, CheckCircle, XCircle, Home, RotateCcw, MessageSquare } from "lucide-react"

export default function TestResultsPage() {
  const params = useParams()
  const router = useRouter()
  const testId = params.testId as string
  const { result, currentTest, clearTest } = useTestStore()
  const { toast } = useToast()

  const [feedback, setFeedback] = useState("")
  const [isSubmittingFeedback, setIsSubmittingFeedback] = useState(false)
  const [feedbackSubmitted, setFeedbackSubmitted] = useState(false)

  useEffect(() => {
    if (!result) {
      router.push("/")
    }
  }, [result, router])

  const handleSubmitFeedback = async () => {
    if (!feedback.trim() || !result) return

    setIsSubmittingFeedback(true)
    try {
      await apiClient.submitFeedback(testId, result.attempt_id, feedback.trim())
      setFeedbackSubmitted(true)
      toast({
        title: "Feedback Submitted",
        description: "Thank you for your feedback!",
      })
    } catch (error) {
      toast({
        title: "Feedback Failed",
        description: "Unable to submit feedback. Please try again.",
        variant: "destructive",
      })
    } finally {
      setIsSubmittingFeedback(false)
    }
  }

  const handleRetakeTest = () => {
    clearTest()
    router.push("/")
  }

  const handleGoHome = () => {
    clearTest()
    router.push("/")
  }

  if (!result) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <p className="text-gray-600">Loading results...</p>
        </div>
      </div>
    )
  }

  const percentage = Math.round((result.correct_answers / result.total_questions) * 100)
  const getBandScore = (percentage: number) => {
    if (percentage >= 90) return 9.0
    if (percentage >= 80) return 8.0
    if (percentage >= 70) return 7.0
    if (percentage >= 60) return 6.5
    if (percentage >= 50) return 6.0
    if (percentage >= 40) return 5.5
    if (percentage >= 30) return 5.0
    return 4.5
  }

  const bandScore = result.band_score || getBandScore(percentage)
  const testDuration = currentTest.startTime ? Math.floor((Date.now() - currentTest.startTime) / 1000 / 60) : 0

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100">
      {/* Header */}
      <header className="bg-white shadow-sm border-b">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <h1 className="text-2xl font-bold text-gray-900">Test Results</h1>
            <div className="flex space-x-3">
              <Button variant="outline" onClick={handleGoHome}>
                <Home className="h-4 w-4 mr-2" />
                Home
              </Button>
              <Button onClick={handleRetakeTest} className="bg-blue-600 hover:bg-blue-700">
                <RotateCcw className="h-4 w-4 mr-2" />
                Take Another Test
              </Button>
            </div>
          </div>
        </div>
      </header>

      <main className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Results Overview */}
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-20 h-20 bg-blue-600 rounded-full mb-4">
            <Trophy className="h-10 w-10 text-white" />
          </div>
          <h2 className="text-3xl font-bold text-gray-900 mb-2">Test Completed!</h2>
          <p className="text-gray-600">Here are your results for this IELTS practice test</p>
        </div>

        {/* Score Cards */}
        <div className="grid md:grid-cols-3 gap-6 mb-8">
          <Card className="text-center">
            <CardHeader>
              <CardTitle className="text-4xl font-bold text-blue-600">{bandScore}</CardTitle>
              <CardDescription>Estimated Band Score</CardDescription>
            </CardHeader>
            <CardContent>
              <Badge variant="secondary" className="text-sm">
                {bandScore >= 7 ? "Good" : bandScore >= 6 ? "Competent" : "Developing"}
              </Badge>
            </CardContent>
          </Card>

          <Card className="text-center">
            <CardHeader>
              <CardTitle className="text-4xl font-bold text-green-600">{percentage}%</CardTitle>
              <CardDescription>Overall Score</CardDescription>
            </CardHeader>
            <CardContent>
              <p className="text-sm text-gray-600">
                {result.correct_answers} out of {result.total_questions} correct
              </p>
            </CardContent>
          </Card>

          <Card className="text-center">
            <CardHeader>
              <CardTitle className="text-4xl font-bold text-purple-600">{testDuration}</CardTitle>
              <CardDescription>Minutes Taken</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="flex items-center justify-center space-x-1 text-sm text-gray-600">
                <Clock className="h-4 w-4" />
                <span>Time used</span>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Detailed Breakdown */}
        <Card className="mb-8">
          <CardHeader>
            <CardTitle>Performance Breakdown</CardTitle>
            <CardDescription>Detailed analysis of your test performance</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="grid md:grid-cols-2 gap-6">
              <div className="space-y-4">
                <div className="flex items-center justify-between p-4 bg-green-50 rounded-lg">
                  <div className="flex items-center space-x-3">
                    <CheckCircle className="h-6 w-6 text-green-600" />
                    <span className="font-medium text-green-800">Correct Answers</span>
                  </div>
                  <span className="text-2xl font-bold text-green-600">{result.correct_answers}</span>
                </div>
                <div className="flex items-center justify-between p-4 bg-red-50 rounded-lg">
                  <div className="flex items-center space-x-3">
                    <XCircle className="h-6 w-6 text-red-600" />
                    <span className="font-medium text-red-800">Incorrect Answers</span>
                  </div>
                  <span className="text-2xl font-bold text-red-600">
                    {result.total_questions - result.correct_answers}
                  </span>
                </div>
              </div>
              <div className="space-y-4">
                <div className="p-4 bg-blue-50 rounded-lg">
                  <h4 className="font-medium text-blue-800 mb-2">Band Score Guide</h4>
                  <div className="text-sm text-blue-700 space-y-1">
                    <p>• 9.0: Expert user</p>
                    <p>• 8.0: Very good user</p>
                    <p>• 7.0: Good user</p>
                    <p>• 6.0-6.5: Competent user</p>
                    <p>• 5.0-5.5: Modest user</p>
                  </div>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Feedback Section */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center space-x-2">
              <MessageSquare className="h-5 w-5" />
              <span>Share Your Feedback</span>
            </CardTitle>
            <CardDescription>Help us improve the test experience by sharing your thoughts</CardDescription>
          </CardHeader>
          <CardContent>
            {feedbackSubmitted ? (
              <div className="text-center py-8">
                <CheckCircle className="h-12 w-12 text-green-600 mx-auto mb-4" />
                <h3 className="text-lg font-semibold text-gray-900 mb-2">Thank You!</h3>
                <p className="text-gray-600">Your feedback has been submitted successfully.</p>
              </div>
            ) : (
              <div className="space-y-4">
                <div>
                  <Label htmlFor="feedback">Your feedback (optional)</Label>
                  <Textarea
                    id="feedback"
                    value={feedback}
                    onChange={(e) => setFeedback(e.target.value)}
                    placeholder="Share your thoughts about the test difficulty, question clarity, or overall experience..."
                    className="mt-1 min-h-[100px]"
                  />
                </div>
                <Button
                  onClick={handleSubmitFeedback}
                  disabled={!feedback.trim() || isSubmittingFeedback}
                  className="bg-blue-600 hover:bg-blue-700"
                >
                  {isSubmittingFeedback ? "Submitting..." : "Submit Feedback"}
                </Button>
              </div>
            )}
          </CardContent>
        </Card>
      </main>
    </div>
  )
}
