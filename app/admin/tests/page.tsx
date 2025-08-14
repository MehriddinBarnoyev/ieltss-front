"use client"

import { useEffect, useState } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Input } from "@/components/ui/input"
import { AuthGuard } from "@/components/auth-guard"
import { useRouter } from "next/navigation"
import { apiClient } from "@/lib/api"
import { useToast } from "@/hooks/use-toast"
import { Plus, Search, Edit, Trash2, Eye, BookOpen, ArrowLeft, Loader2 } from "lucide-react"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import type { Test } from "@/lib/types"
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

export default function AdminTestsPage() {
  const router = useRouter()
  const { toast } = useToast()
  const [tests, setTests] = useState<Test[]>([])
  const [searchTerm, setSearchTerm] = useState("")
  const [isLoading, setIsLoading] = useState(true)

  useEffect(() => {
    const fetchTests = async () => {
      try {
        const allTests = await apiClient.getAllTests()
        setTests(allTests)
      } catch (error) {
        console.warn("Failed to fetch tests, using mock data")
        // Fallback to mock data
        setTests([
          {
            id: "1",
            name: "IELTS Reading Practice Test 1",
            description: "Comprehensive reading test with academic passages",
            questionCount: 40,
            attempts: 156,
            averageScore: 72,
            created_at: "2024-01-15",
            status: "published",
          },
          {
            id: "2",
            name: "IELTS Listening Practice Test 1",
            description: "Full listening test with various audio formats",
            questionCount: 40,
            attempts: 89,
            averageScore: 68,
            created_at: "2024-01-10",
            status: "published",
          },
          {
            id: "3",
            name: "Draft Test - Academic Writing",
            description: "Work in progress writing assessment",
            questionCount: 25,
            attempts: 0,
            averageScore: 0,
            created_at: "2024-01-20",
            status: "draft",
          },
        ])
      } finally {
        setIsLoading(false)
      }
    }

    fetchTests()
  }, [])

  const filteredTests = tests.filter(
    (test) =>
      test.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      test.description.toLowerCase().includes(searchTerm.toLowerCase()),
  )

  const handleDeleteTest = async (testId: string) => {
    try {
      await apiClient.deleteTest(testId)
      setTests(tests.filter((test) => test.id !== testId))
      toast({
        title: "Test Deleted",
        description: "The test has been successfully deleted.",
      })
    } catch (error) {
      toast({
        title: "Delete Failed",
        description: "Unable to delete the test. Please try again.",
        variant: "destructive",
      })
    }
  }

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
                  <BookOpen className="h-6 w-6 text-blue-600" />
                  <h1 className="text-xl font-semibold text-gray-900">Manage Tests</h1>
                </div>
              </div>
              <Button onClick={() => router.push("/admin/tests/new")} className="bg-blue-600 hover:bg-blue-700">
                <Plus className="h-4 w-4 mr-2" />
                Create New Test
              </Button>
            </div>
          </div>
        </header>

        <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          {/* Search and Filters */}
          <Card className="mb-6">
            <CardContent className="pt-6">
              <div className="flex items-center space-x-4">
                <div className="relative flex-1">
                  <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-4 w-4" />
                  <Input
                    placeholder="Search tests by name or description..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="pl-10"
                  />
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Tests Table */}
          <Card>
            <CardHeader>
              <CardTitle>All Tests ({filteredTests.length})</CardTitle>
              <CardDescription>Manage your IELTS practice tests and view performance metrics</CardDescription>
            </CardHeader>
            <CardContent>
              {isLoading ? (
                <div className="text-center py-8">
                  <Loader2 className="h-8 w-8 animate-spin mx-auto mb-4" />
                  <p className="text-gray-500">Loading tests...</p>
                </div>
              ) : filteredTests.length === 0 ? (
                <div className="text-center py-8">
                  <BookOpen className="h-12 w-12 mx-auto mb-4 text-gray-400" />
                  <h3 className="text-lg font-medium text-gray-900 mb-2">No tests found</h3>
                  <p className="text-gray-500 mb-4">
                    {searchTerm ? "No tests match your search criteria." : "Get started by creating your first test."}
                  </p>
                  <Button onClick={() => router.push("/admin/tests/new")} className="bg-blue-600 hover:bg-blue-700">
                    <Plus className="h-4 w-4 mr-2" />
                    Create New Test
                  </Button>
                </div>
              ) : (
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Test Name</TableHead>
                      <TableHead>Status</TableHead>
                      <TableHead>Questions</TableHead>
                      <TableHead>Attempts</TableHead>
                      <TableHead>Avg Score</TableHead>
                      <TableHead>Created</TableHead>
                      <TableHead className="text-right">Actions</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {filteredTests.map((test) => (
                      <TableRow key={test.id}>
                        <TableCell>
                          <div>
                            <p className="font-medium text-gray-900">{test.name}</p>
                            <p className="text-sm text-gray-500">{test.description}</p>
                          </div>
                        </TableCell>
                        <TableCell>
                          <Badge variant={test.status === "published" ? "default" : "secondary"}>
                            {test.status === "published" ? "Published" : "Draft"}
                          </Badge>
                        </TableCell>
                        <TableCell>{test.questionCount || 0}</TableCell>
                        <TableCell>{test.attempts || 0}</TableCell>
                        <TableCell>{test.averageScore || 0}%</TableCell>
                        <TableCell>
                          {test.created_at ? new Date(test.created_at).toLocaleDateString() : "N/A"}
                        </TableCell>
                        <TableCell className="text-right">
                          <div className="flex items-center justify-end space-x-2">
                            <Button
                              variant="ghost"
                              size="sm"
                              onClick={() => router.push(`/admin/tests/${test.id}/results`)}
                            >
                              <Eye className="h-4 w-4" />
                            </Button>
                            <Button
                              variant="ghost"
                              size="sm"
                              onClick={() => router.push(`/admin/tests/${test.id}/edit`)}
                            >
                              <Edit className="h-4 w-4" />
                            </Button>
                            <AlertDialog>
                              <AlertDialogTrigger asChild>
                                <Button variant="ghost" size="sm" className="text-red-600 hover:text-red-700">
                                  <Trash2 className="h-4 w-4" />
                                </Button>
                              </AlertDialogTrigger>
                              <AlertDialogContent>
                                <AlertDialogHeader>
                                  <AlertDialogTitle>Delete Test</AlertDialogTitle>
                                  <AlertDialogDescription>
                                    Are you sure you want to delete "{test.name}"? This action cannot be undone and will
                                    remove all associated data.
                                  </AlertDialogDescription>
                                </AlertDialogHeader>
                                <AlertDialogFooter>
                                  <AlertDialogCancel>Cancel</AlertDialogCancel>
                                  <AlertDialogAction
                                    onClick={() => handleDeleteTest(test.id)}
                                    className="bg-red-600 hover:bg-red-700"
                                  >
                                    Delete Test
                                  </AlertDialogAction>
                                </AlertDialogFooter>
                              </AlertDialogContent>
                            </AlertDialog>
                          </div>
                        </TableCell>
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
