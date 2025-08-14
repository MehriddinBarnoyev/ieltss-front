"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog"
import { BookOpen, Clock, Users, Award, ArrowRight, Shield, Globe, Target } from "lucide-react"
import { apiClient } from "@/lib/api"
import { useTestStore } from "@/lib/store"
import { useRouter } from "next/navigation"
import { useToast } from "@/hooks/use-toast"

export default function HomePage() {
  const [isModalOpen, setIsModalOpen] = useState(false)
  const [fullName, setFullName] = useState("")
  const [email, setEmail] = useState("")
  const [isLoading, setIsLoading] = useState(false)
  const { setCurrentTest } = useTestStore()
  const router = useRouter()
  const { toast } = useToast()

  const handleStartTest = async () => {
    if (!fullName.trim() || !email.trim()) {
      toast({
        title: "Missing Information",
        description: "Please enter your full name and email address.",
        variant: "destructive",
      })
      return
    }

    setIsLoading(true)
    try {
      const response = await apiClient.startTest(fullName.trim(), email.trim())
      setCurrentTest(response.testId, response.user.id, response.questions, [])
      router.push(`/test/${response.testId}`)
    } catch (error) {
      toast({
        title: "Error Starting Test",
        description: "Unable to start the test. Please try again.",
        variant: "destructive",
      })
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <div className="min-h-screen ielts-gradient">
      {/* Header */}
      <header className="bg-white/95 backdrop-blur-sm shadow-sm border-b border-blue-100 sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-20">
            <div className="flex items-center space-x-3">
              <div className="bg-gradient-to-br from-blue-600 to-blue-800 p-2 rounded-xl">
                <BookOpen className="h-8 w-8 text-white" />
              </div>
              <div>
                <span className="text-2xl font-bold ielts-text-gradient ielts-heading">IELTS Online</span>
                <p className="text-sm text-gray-600 font-medium">Official Practice Platform</p>
              </div>
            </div>
            <Button
              variant="outline"
              onClick={() => router.push("/admin")}
              className="text-blue-700 border-blue-200 hover:bg-blue-50 hover:border-blue-300 font-semibold"
            >
              Admin Portal
            </Button>
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <div className="text-center mb-20">
          <div className="mb-6">
            <span className="inline-flex items-center px-4 py-2 rounded-full bg-blue-100 text-blue-800 text-sm font-semibold mb-6">
              <Shield className="h-4 w-4 mr-2" />
              Authentic IELTS Practice Experience
            </span>
          </div>
          <h1 className="text-5xl md:text-7xl font-bold ielts-heading ielts-text-gradient mb-8 leading-tight">
            Master Your IELTS
            <br />
            <span className="text-gray-700">Practice Test</span>
          </h1>
          <p className="text-xl text-gray-700 mb-12 max-w-4xl mx-auto ielts-body leading-relaxed">
            Experience the most realistic IELTS examination environment with our comprehensive online testing platform.
            Get instant band scores, detailed performance analysis, and expert feedback to achieve your target score.
          </p>

          <Dialog open={isModalOpen} onOpenChange={setIsModalOpen}>
            <DialogTrigger asChild>
              <Button
                size="lg"
                className="btn-ielts-primary text-white px-12 py-6 text-xl font-semibold rounded-xl shadow-lg"
              >
                Start Practice Test
                <ArrowRight className="ml-3 h-6 w-6" />
              </Button>
            </DialogTrigger>
            <DialogContent className="sm:max-w-md">
              <DialogHeader>
                <DialogTitle className="ielts-heading text-xl">Start Your IELTS Practice Test</DialogTitle>
                <DialogDescription className="ielts-body">
                  Please provide your details to begin the test. Your information will be used to track your progress
                  and provide personalized feedback.
                </DialogDescription>
              </DialogHeader>
              <div className="space-y-6">
                <div>
                  <Label htmlFor="fullName" className="text-sm font-semibold text-gray-700">
                    Full Name
                  </Label>
                  <Input
                    id="fullName"
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    placeholder="Enter your full name"
                    className="mt-2 ielts-input focus:ring-ielts"
                  />
                </div>
                <div>
                  <Label htmlFor="email" className="text-sm font-semibold text-gray-700">
                    Email Address
                  </Label>
                  <Input
                    id="email"
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="Enter your email address"
                    className="mt-2 ielts-input focus:ring-ielts"
                  />
                </div>
                <Button
                  onClick={handleStartTest}
                  disabled={isLoading}
                  className="w-full btn-ielts-primary text-white py-3 font-semibold rounded-lg"
                >
                  {isLoading ? "Starting Test..." : "Begin Test"}
                </Button>
              </div>
            </DialogContent>
          </Dialog>

          <div className="mt-12 flex flex-wrap justify-center gap-8 text-sm text-gray-600">
            <div className="flex items-center">
              <Clock className="h-4 w-4 mr-2 text-blue-600" />
              60 minutes • 40 questions
            </div>
            <div className="flex items-center">
              <Globe className="h-4 w-4 mr-2 text-green-600" />
              Instant band score
            </div>
            <div className="flex items-center">
              <Target className="h-4 w-4 mr-2 text-purple-600" />
              Detailed feedback
            </div>
          </div>
        </div>

        {/* Features Grid */}
        <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-8 mb-20">
          <Card className="ielts-feature-card bg-white/80 backdrop-blur-sm">
            <CardHeader className="text-center pb-4">
              <div className="bg-blue-100 w-16 h-16 rounded-2xl flex items-center justify-center mx-auto mb-4">
                <Clock className="h-8 w-8 text-blue-600" />
              </div>
              <CardTitle className="ielts-heading text-lg">Timed Practice</CardTitle>
            </CardHeader>
            <CardContent className="text-center">
              <CardDescription className="ielts-body text-gray-600">
                Experience real exam conditions with accurate timing and authentic test environment
              </CardDescription>
            </CardContent>
          </Card>

          <Card className="ielts-feature-card bg-white/80 backdrop-blur-sm">
            <CardHeader className="text-center pb-4">
              <div className="bg-green-100 w-16 h-16 rounded-2xl flex items-center justify-center mx-auto mb-4">
                <BookOpen className="h-8 w-8 text-green-600" />
              </div>
              <CardTitle className="ielts-heading text-lg">Comprehensive Tests</CardTitle>
            </CardHeader>
            <CardContent className="text-center">
              <CardDescription className="ielts-body text-gray-600">
                Full-length practice tests covering all IELTS question types and difficulty levels
              </CardDescription>
            </CardContent>
          </Card>

          <Card className="ielts-feature-card bg-white/80 backdrop-blur-sm">
            <CardHeader className="text-center pb-4">
              <div className="bg-purple-100 w-16 h-16 rounded-2xl flex items-center justify-center mx-auto mb-4">
                <Award className="h-8 w-8 text-purple-600" />
              </div>
              <CardTitle className="ielts-heading text-lg">Instant Results</CardTitle>
            </CardHeader>
            <CardContent className="text-center">
              <CardDescription className="ielts-body text-gray-600">
                Get your band score and detailed performance analysis immediately after completion
              </CardDescription>
            </CardContent>
          </Card>

          <Card className="ielts-feature-card bg-white/80 backdrop-blur-sm">
            <CardHeader className="text-center pb-4">
              <div className="bg-orange-100 w-16 h-16 rounded-2xl flex items-center justify-center mx-auto mb-4">
                <Users className="h-8 w-8 text-orange-600" />
              </div>
              <CardTitle className="ielts-heading text-lg">Expert Content</CardTitle>
            </CardHeader>
            <CardContent className="text-center">
              <CardDescription className="ielts-body text-gray-600">
                Questions designed by IELTS experts to match official exam standards and formats
              </CardDescription>
            </CardContent>
          </Card>
        </div>

        {/* About Section */}
        <Card className="ielts-card-shadow bg-white/90 backdrop-blur-sm border-blue-100">
          <CardHeader className="text-center pb-6">
            <CardTitle className="text-3xl ielts-heading ielts-text-gradient">About IELTS Practice</CardTitle>
          </CardHeader>
          <CardContent className="text-center">
            <p className="text-gray-700 max-w-5xl mx-auto leading-relaxed ielts-body text-lg">
              Our IELTS practice platform provides you with the most authentic test experience available online. Each
              practice test includes 40 carefully crafted questions that mirror the exact format, difficulty, and
              content of the actual IELTS examination. Whether you're preparing for Academic or General Training IELTS,
              our platform offers comprehensive practice with instant feedback, detailed explanations, and personalized
              study recommendations to help you achieve your target band score.
            </p>
            <div className="mt-8 grid md:grid-cols-3 gap-6 text-center">
              <div className="p-4">
                <div className="text-3xl font-bold text-blue-600 ielts-heading">40</div>
                <div className="text-sm text-gray-600 font-medium">Questions per test</div>
              </div>
              <div className="p-4">
                <div className="text-3xl font-bold text-green-600 ielts-heading">60</div>
                <div className="text-sm text-gray-600 font-medium">Minutes duration</div>
              </div>
              <div className="p-4">
                <div className="text-3xl font-bold text-purple-600 ielts-heading">9.0</div>
                <div className="text-sm text-gray-600 font-medium">Maximum band score</div>
              </div>
            </div>
          </CardContent>
        </Card>
      </main>

      {/* Footer */}
      <footer className="bg-gray-900 text-white py-12 mt-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center">
            <div className="flex items-center justify-center space-x-3 mb-4">
              <div className="bg-blue-600 p-2 rounded-lg">
                <BookOpen className="h-6 w-6 text-white" />
              </div>
              <span className="text-xl font-bold">IELTS Online Practice</span>
            </div>
            <p className="text-gray-400 mb-4">Authentic IELTS preparation for your success</p>
            <p className="text-gray-500 text-sm">&copy; 2024 IELTS Online Practice. All rights reserved.</p>
          </div>
        </div>
      </footer>
    </div>
  )
}
