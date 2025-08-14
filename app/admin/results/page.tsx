"use client"

import { useEffect, useState } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Input } from "@/components/ui/input"
import { AuthGuard } from "@/components/auth-guard"
import { useRouter } from "next/navigation"
import { ArrowLeft, Download, Search, Calendar, User, Trophy } from "lucide-react"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { apiClient } from "@/lib/api"

interface TestResult {
  attempt_date: string | number | Date
  percentage: ReactNode
  full_name: any
  email: any
  id: string
  user_name: string
  user_email: string
  test_name: string
  score: number
  total_questions: number
  correct_answers: number
  band_score: number
  submitted_at: string
  attempt_id: string
}

export default function AdminResultsPage() {
  const router = useRouter()
  const [results, setResults] = useState<TestResult[]>([])
  const [searchTerm, setSearchTerm] = useState("")
  const [sortBy, setSortBy] = useState("date")
  const [isLoading, setIsLoading] = useState(true)

  useEffect(() => {
    const fetchResults = async () => {
      // Mock data - replace with actual API call
      try {
        const res = await apiClient.getAllTestResults()
        setResults(res)
        console.log(res, "API Response");
      } catch (error) {
        console.log(error);
      }

      setTimeout(() => {

        setIsLoading(false)
      }, 1000)
    }

    fetchResults()
  }, [])

  const filteredResults = results
    .filter(
      (result) =>
        result.full_name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        result.email.toLowerCase().includes(searchTerm.toLowerCase()) ||
        result.test_name.toLowerCase().includes(searchTerm.toLowerCase()),
    )
    .sort((a, b) => {
      switch (sortBy) {
        case "score":
          return b.score - a.score
        case "band":
          return b.band_score - a.band_score
        case "name":
          return a.full_name.localeCompare(b.full_name)
        default:
          return new Date(b.submitted_at).getTime() - new Date(a.submitted_at).getTime()
      }
    })

  const getBandColor = (band: number) => {
    if (band >= 8) return "bg-green-100 text-green-800"
    if (band >= 7) return "bg-blue-100 text-blue-800"
    if (band >= 6) return "bg-yellow-100 text-yellow-800"
    return "bg-red-100 text-red-800"
  }

  const exportResults = () => {
    // Mock export functionality
    const csvContent = [
      "Name,Email,Test,Score,Band Score,Time Taken,Date",
      ...filteredResults.map(
        (result) =>
          `${result.full_name},${result.email},${result.test_name},${result.score}%,${result.score},${new Date(result.attempt_date).toLocaleDateString()}`,
      ),
    ].join("\n")

    const blob = new Blob([csvContent], { type: "text/csv" })
    const url = window.URL.createObjectURL(blob)
    const a = document.createElement("a")
    a.href = url
    a.download = "test-results.csv"
    a.click()
    window.URL.revokeObjectURL(url)
  }

  console.log(filteredResults);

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
                  <Trophy className="h-6 w-6 text-blue-600" />
                  <h1 className="text-xl font-semibold text-gray-900">Test Results</h1>
                </div>
              </div>
              <Button onClick={exportResults} variant="outline">
                <Download className="h-4 w-4 mr-2" />
                Export CSV
              </Button>
            </div>
          </div>
        </header>

        <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          {/* Stats Overview */}
          <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-6">
            <Card>
              <CardContent className="pt-6">
                <div className="flex items-center">
                  <User className="h-8 w-8 text-blue-600" />
                  <div className="ml-4">
                    <p className="text-sm font-medium text-gray-600">Total Attempts</p>
                    <p className="text-2xl font-bold text-gray-900">{results.length}</p>
                  </div>
                </div>
              </CardContent>
            </Card>
            <Card>
              <CardContent className="pt-6">
                <div className="flex items-center">
                  <Trophy className="h-8 w-8 text-green-600" />
                  <div className="ml-4">
                    <p className="text-sm font-medium text-gray-600">Average Score</p>
                    <p className="text-2xl font-bold text-gray-900">
                      {results.length > 0
                        ? Math.round(results.reduce((acc, r) => acc + r.score, 0) / results.length)
                        : 0}
                      %
                    </p>
                  </div>
                </div>
              </CardContent>
            </Card>
            <Card>
              <CardContent className="pt-6">
                <div className="flex items-center">
                  <Calendar className="h-8 w-8 text-purple-600" />
                  <div className="ml-4">
                    <p className="text-sm font-medium text-gray-600">Average Band</p>
                    <p className="text-2xl font-bold text-gray-900">
                      {results.length > 0
                        ? (results.reduce((acc, r) => acc + r.band_score, 0) / results.length).toFixed(1)
                        : "0.0"}
                    </p>
                  </div>
                </div>
              </CardContent>
            </Card>
            <Card>
              <CardContent className="pt-6">
                <div className="flex items-center">
                  <Trophy className="h-8 w-8 text-orange-600" />
                  <div className="ml-4">
                    <p className="text-sm font-medium text-gray-600">High Scorers</p>
                    <p className="text-2xl font-bold text-gray-900">
                      {results.filter((r) => r.band_score >= 7).length}
                    </p>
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
                    placeholder="Search by name, email, or test..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="pl-10"
                  />
                </div>
                <Select value={sortBy} onValueChange={setSortBy}>
                  <SelectTrigger className="w-48">
                    <SelectValue placeholder="Sort by..." />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="date">Latest First</SelectItem>
                    <SelectItem value="score">Highest Score</SelectItem>
                    <SelectItem value="band">Highest Band</SelectItem>
                    <SelectItem value="name">Name A-Z</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </CardContent>
          </Card>

          {/* Results Table */}
          <Card>
            <CardHeader>
              <CardTitle>All Results ({filteredResults.length})</CardTitle>
              <CardDescription>Detailed view of all test submissions and performance metrics</CardDescription>
            </CardHeader>
            <CardContent>
              {isLoading ? (
                <div className="text-center py-8">
                  <p className="text-gray-500">Loading results...</p>
                </div>
              ) : filteredResults.length === 0 ? (
                <div className="text-center py-8">
                  <Trophy className="h-12 w-12 mx-auto mb-4 text-gray-400" />
                  <h3 className="text-lg font-medium text-gray-900 mb-2">No results found</h3>
                  <p className="text-gray-500">
                    {searchTerm
                      ? "No results match your search criteria."
                      : "Results will appear here once students complete tests."}
                  </p>
                </div>
              ) : (
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Student</TableHead>
                      <TableHead>Test</TableHead>
                      <TableHead>Score</TableHead>
                      {/* <TableHead>Band Score</TableHead> */}
                      {/* <TableHead>Time</TableHead> */}
                      <TableHead>Date</TableHead>
                      <TableHead>Email</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {filteredResults.map((result) => (
                      <TableRow key={result.id}>
                        <TableCell>
                          <div>
                            <p className="font-medium text-gray-900">{result.full_name}</p>
                            <p className="text-sm text-gray-500">{result.user_email}</p>
                          </div>
                        </TableCell>
                        <TableCell>
                          <p className="text-sm text-gray-900">{result.test_name}</p>
                        </TableCell>
                        <TableCell>
                          <div>
                            <p className="font-medium">{result.percentage}%</p>
                            <p className="text-sm text-gray-500">
                              {result.correct_answers}/{result.total_questions}
                            </p>
                          </div>
                        </TableCell>
                        {/* <TableCell>
                          <Badge className={getBandColor(result.band_score)}>{result.band_score}</Badge>
                        </TableCell> */}
                        {/* <TableCell>{result.time_taken} min</TableCell> */}
                        <TableCell>{new Date(result.attempt_date).toLocaleDateString()}</TableCell>
                        <TableCell>{result.email}</TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              )}
            </CardContent>
          </Card>
        </main>
      </div>
    </AuthGuard>
  )
}
