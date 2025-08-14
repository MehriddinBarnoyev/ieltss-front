"use client"

import { useEffect, useState } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Input } from "@/components/ui/input"
import { AuthGuard } from "@/components/auth-guard"
import { useRouter } from "next/navigation"
import { ArrowLeft, Search, MessageSquare, Star, ThumbsUp, ThumbsDown } from "lucide-react"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"

interface FeedbackItem {
  id: string
  user_name: string
  user_email: string
  test_name: string
  feedback_text: string
  rating: number
  submitted_at: string
  attempt_id: string
}

export default function AdminFeedbackPage() {
  const router = useRouter()
  const [feedback, setFeedback] = useState<FeedbackItem[]>([])
  const [searchTerm, setSearchTerm] = useState("")
  const [filterRating, setFilterRating] = useState("all")
  const [isLoading, setIsLoading] = useState(true)

  useEffect(() => {
    // Mock data - replace with actual API call
    setTimeout(() => {
      setFeedback([
        {
          id: "1",
          user_name: "John Smith",
          user_email: "john@example.com",
          test_name: "IELTS Reading Practice Test 1",
          feedback_text:
            "Great test! The questions were challenging but fair. The interface was easy to use and the timer helped me manage my time effectively.",
          rating: 5,
          submitted_at: "2024-01-20T14:35:00Z",
          attempt_id: "att_001",
        },
        {
          id: "2",
          user_name: "Sarah Johnson",
          user_email: "sarah@example.com",
          test_name: "IELTS Listening Practice Test 1",
          feedback_text:
            "The audio quality could be improved. Some parts were difficult to hear clearly. Otherwise, good practice material.",
          rating: 3,
          submitted_at: "2024-01-20T10:20:00Z",
          attempt_id: "att_002",
        },
        {
          id: "3",
          user_name: "Mike Chen",
          user_email: "mike@example.com",
          test_name: "IELTS Reading Practice Test 1",
          feedback_text:
            "Excellent preparation tool! The questions are very similar to the actual IELTS exam. Would definitely recommend to other students.",
          rating: 5,
          submitted_at: "2024-01-19T16:50:00Z",
          attempt_id: "att_003",
        },
        {
          id: "4",
          user_name: "Emma Wilson",
          user_email: "emma@example.com",
          test_name: "IELTS Listening Practice Test 1",
          feedback_text:
            "The test was too difficult compared to other practice tests I've taken. Some questions seemed ambiguous.",
          rating: 2,
          submitted_at: "2024-01-19T12:15:00Z",
          attempt_id: "att_004",
        },
      ])
      setIsLoading(false)
    }, 1000)
  }, [])

  const filteredFeedback = feedback
    .filter(
      (item) =>
        item.user_name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        item.test_name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        item.feedback_text.toLowerCase().includes(searchTerm.toLowerCase()),
    )
    .filter((item) => filterRating === "all" || item.rating.toString() === filterRating)
    .sort((a, b) => new Date(b.submitted_at).getTime() - new Date(a.submitted_at).getTime())

  const getRatingColor = (rating: number) => {
    if (rating >= 4) return "text-green-600"
    if (rating >= 3) return "text-yellow-600"
    return "text-red-600"
  }

  const getRatingIcon = (rating: number) => {
    if (rating >= 4) return <ThumbsUp className="h-4 w-4" />
    if (rating >= 3) return <MessageSquare className="h-4 w-4" />
    return <ThumbsDown className="h-4 w-4" />
  }

  const averageRating = feedback.length > 0 ? feedback.reduce((acc, item) => acc + item.rating, 0) / feedback.length : 0

  return (
    <AuthGuard>
      <div className="min-h-screen bg-gray-50">
        {/* Header */}
        <header className="bg-white shadow-sm border-b">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="flex justify-between items-center h-16">
              <div className="flex items-center space-x-4">
                <Button
                  variant="ghost"
                  onClick={() => router.push("/admin/dashboard")}
                  className="text-gray-600 hover:text-gray-900"
                >
                  <ArrowLeft className="h-4 w-4 mr-2" />
                  Back to Dashboard
                </Button>
                <div className="flex items-center space-x-2">
                  <MessageSquare className="h-6 w-6 text-blue-600" />
                  <h1 className="text-xl font-semibold text-gray-900">Student Feedback</h1>
                </div>
              </div>
            </div>
          </div>
        </header>

        <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          {/* Stats Overview */}
          <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-6">
            <Card>
              <CardContent className="pt-6">
                <div className="flex items-center">
                  <MessageSquare className="h-8 w-8 text-blue-600" />
                  <div className="ml-4">
                    <p className="text-sm font-medium text-gray-600">Total Feedback</p>
                    <p className="text-2xl font-bold text-gray-900">{feedback.length}</p>
                  </div>
                </div>
              </CardContent>
            </Card>
            <Card>
              <CardContent className="pt-6">
                <div className="flex items-center">
                  <Star className="h-8 w-8 text-yellow-600" />
                  <div className="ml-4">
                    <p className="text-sm font-medium text-gray-600">Average Rating</p>
                    <p className="text-2xl font-bold text-gray-900">{averageRating.toFixed(1)}/5</p>
                  </div>
                </div>
              </CardContent>
            </Card>
            <Card>
              <CardContent className="pt-6">
                <div className="flex items-center">
                  <ThumbsUp className="h-8 w-8 text-green-600" />
                  <div className="ml-4">
                    <p className="text-sm font-medium text-gray-600">Positive</p>
                    <p className="text-2xl font-bold text-gray-900">{feedback.filter((f) => f.rating >= 4).length}</p>
                  </div>
                </div>
              </CardContent>
            </Card>
            <Card>
              <CardContent className="pt-6">
                <div className="flex items-center">
                  <ThumbsDown className="h-8 w-8 text-red-600" />
                  <div className="ml-4">
                    <p className="text-sm font-medium text-gray-600">Needs Attention</p>
                    <p className="text-2xl font-bold text-gray-900">{feedback.filter((f) => f.rating <= 2).length}</p>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Filters */}
          <Card className="mb-6">
            <CardContent className="pt-6">
              <div className="flex items-center space-x-4">
                <div className="relative flex-1">
                  <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-4 w-4" />
                  <Input
                    placeholder="Search feedback by name, test, or content..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="pl-10"
                  />
                </div>
                <Select value={filterRating} onValueChange={setFilterRating}>
                  <SelectTrigger className="w-48">
                    <SelectValue placeholder="Filter by rating..." />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All Ratings</SelectItem>
                    <SelectItem value="5">5 Stars</SelectItem>
                    <SelectItem value="4">4 Stars</SelectItem>
                    <SelectItem value="3">3 Stars</SelectItem>
                    <SelectItem value="2">2 Stars</SelectItem>
                    <SelectItem value="1">1 Star</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </CardContent>
          </Card>

          {/* Feedback List */}
          <div className="space-y-6">
            {isLoading ? (
              <Card>
                <CardContent className="pt-6">
                  <div className="text-center py-8">
                    <p className="text-gray-500">Loading feedback...</p>
                  </div>
                </CardContent>
              </Card>
            ) : filteredFeedback.length === 0 ? (
              <Card>
                <CardContent className="pt-6">
                  <div className="text-center py-8">
                    <MessageSquare className="h-12 w-12 mx-auto mb-4 text-gray-400" />
                    <h3 className="text-lg font-medium text-gray-900 mb-2">No feedback found</h3>
                    <p className="text-gray-500">
                      {searchTerm || filterRating !== "all"
                        ? "No feedback matches your search criteria."
                        : "Feedback will appear here once students submit their thoughts."}
                    </p>
                  </div>
                </CardContent>
              </Card>
            ) : (
              filteredFeedback.map((item) => (
                <Card key={item.id}>
                  <CardHeader>
                    <div className="flex items-start justify-between">
                      <div>
                        <CardTitle className="text-lg">{item.user_name}</CardTitle>
                        <CardDescription>{item.user_email}</CardDescription>
                      </div>
                      <div className="flex items-center space-x-2">
                        <div className={`flex items-center space-x-1 ${getRatingColor(item.rating)}`}>
                          {getRatingIcon(item.rating)}
                          <span className="font-medium">{item.rating}/5</span>
                        </div>
                        <Badge variant="outline">{item.test_name}</Badge>
                      </div>
                    </div>
                  </CardHeader>
                  <CardContent>
                    <p className="text-gray-700 mb-4">{item.feedback_text}</p>
                    <p className="text-sm text-gray-500">
                      Submitted on {new Date(item.submitted_at).toLocaleDateString()} at{" "}
                      {new Date(item.submitted_at).toLocaleTimeString()}
                    </p>
                  </CardContent>
                </Card>
              ))
            )}
          </div>
        </main>
      </div>
    </AuthGuard>
  )
}
