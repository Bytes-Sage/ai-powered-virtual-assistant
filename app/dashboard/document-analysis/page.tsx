"use client"

import type React from "react"

import { useState, useRef } from "react"
import { AuthProvider } from "@/lib/auth-context"
import { ProtectedRoute } from "@/components/protected-route"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { FileText, ArrowLeft, Upload, Loader2, CheckCircle, AlertCircle } from "lucide-react"
import Link from "next/link"
import { AIService } from "@/lib/ai-service"

function DocumentAnalysisContent() {
  const [selectedFile, setSelectedFile] = useState<File | null>(null)
  const [result, setResult] = useState<{ summary: string; keyPoints: string[] } | null>(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState("")
  const fileInputRef = useRef<HTMLInputElement>(null)

  const acceptedFileTypes = [
    "application/pdf",
    "application/msword",
    "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
    "text/plain",
    "image/jpeg",
    "image/png",
    "image/gif",
  ]

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (file) {
      if (acceptedFileTypes.includes(file.type) || file.size <= 10 * 1024 * 1024) {
        // 10MB limit
        setSelectedFile(file)
        setResult(null)
        setError("")
      } else {
        setError("Please select a valid document file (PDF, Word, Text, or Image) under 10MB")
      }
    }
  }

  const analyzeDocument = async () => {
    if (!selectedFile) return

    setLoading(true)
    setError("")

    try {
      const result = await AIService.analyzeDocument(selectedFile)
      setResult(result)
    } catch (error) {
      setError("Failed to analyze document. Please try again.")
    } finally {
      setLoading(false)
    }
  }

  const resetForm = () => {
    setSelectedFile(null)
    setResult(null)
    setError("")
    if (fileInputRef.current) fileInputRef.current.value = ""
  }

  const formatFileSize = (bytes: number) => {
    if (bytes === 0) return "0 Bytes"
    const k = 1024
    const sizes = ["Bytes", "KB", "MB", "GB"]
    const i = Math.floor(Math.log(bytes) / Math.log(k))
    return Number.parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + " " + sizes[i]
  }

  const getFileIcon = (fileType: string) => {
    if (fileType.includes("pdf")) return "📄"
    if (fileType.includes("word")) return "📝"
    if (fileType.includes("text")) return "📃"
    if (fileType.includes("image")) return "🖼️"
    return "📄"
  }

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="border-b border-border bg-card">
        <div className="container mx-auto px-4 py-4">
          <div className="flex items-center space-x-4">
            <Link href="/dashboard">
              <Button variant="ghost" size="sm">
                <ArrowLeft className="h-4 w-4 mr-2" />
                Back to Dashboard
              </Button>
            </Link>
            <div className="flex items-center space-x-3">
              <FileText className="h-6 w-6 text-primary" />
              <div>
                <h1 className="text-xl font-bold text-foreground">Document Analysis</h1>
                <p className="text-sm text-muted-foreground">Upload documents for AI-powered analysis and summaries</p>
              </div>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="container mx-auto px-4 py-8">
        <div className="max-w-4xl mx-auto space-y-6">
          {/* Upload Section */}
          <Card className="bg-card border-border">
            <CardHeader>
              <CardTitle className="text-card-foreground">Upload Document</CardTitle>
              <CardDescription>
                Upload PDF, Word documents, text files, or images for comprehensive analysis
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div
                className="border-2 border-dashed border-border rounded-lg p-8 text-center cursor-pointer hover:border-primary/50 transition-colors"
                onClick={() => fileInputRef.current?.click()}
              >
                <Upload className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                <p className="text-lg font-medium text-foreground mb-2">Click to upload or drag and drop</p>
                <p className="text-sm text-muted-foreground">Supports PDF, Word, Text files, and Images (Max 10MB)</p>
              </div>

              <input
                ref={fileInputRef}
                type="file"
                accept=".pdf,.doc,.docx,.txt,.jpg,.jpeg,.png,.gif"
                onChange={handleFileSelect}
                className="hidden"
              />

              {error && (
                <div className="flex items-center space-x-2 text-destructive text-sm">
                  <AlertCircle className="h-4 w-4" />
                  <span>{error}</span>
                </div>
              )}
            </CardContent>
          </Card>

          {/* File Preview */}
          {selectedFile && (
            <Card className="bg-card border-border">
              <CardHeader>
                <CardTitle className="text-card-foreground">Selected Document</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex items-center space-x-4 p-4 bg-secondary rounded-lg">
                  <div className="text-2xl">{getFileIcon(selectedFile.type)}</div>
                  <div className="flex-1">
                    <p className="font-medium text-secondary-foreground">{selectedFile.name}</p>
                    <p className="text-sm text-muted-foreground">
                      {formatFileSize(selectedFile.size)} • {selectedFile.type}
                    </p>
                  </div>
                  <CheckCircle className="h-5 w-5 text-primary" />
                </div>

                <div className="flex justify-center space-x-4">
                  <Button onClick={analyzeDocument} disabled={loading} className="min-w-32">
                    {loading ? (
                      <>
                        <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                        Analyzing...
                      </>
                    ) : (
                      <>
                        <FileText className="mr-2 h-4 w-4" />
                        Analyze Document
                      </>
                    )}
                  </Button>
                  <Button variant="outline" onClick={resetForm}>
                    Choose Different File
                  </Button>
                </div>
              </CardContent>
            </Card>
          )}

          {/* Results Section */}
          {result && (
            <div className="space-y-4">
              <Card className="bg-card border-border">
                <CardHeader>
                  <CardTitle className="text-card-foreground">Document Summary</CardTitle>
                  <CardDescription>AI-generated overview of your document</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="prose prose-sm max-w-none text-card-foreground">
                    <p className="leading-relaxed">{result.summary}</p>
                  </div>
                </CardContent>
              </Card>

              <Card className="bg-card border-border">
                <CardHeader>
                  <CardTitle className="text-card-foreground">Key Points</CardTitle>
                  <CardDescription>Important insights and highlights</CardDescription>
                </CardHeader>
                <CardContent>
                  <ul className="space-y-3">
                    {result.keyPoints.map((point, index) => (
                      <li key={index} className="flex items-start space-x-3">
                        <div className="flex-shrink-0 w-6 h-6 bg-primary rounded-full flex items-center justify-center text-primary-foreground text-xs font-bold mt-0.5">
                          {index + 1}
                        </div>
                        <p className="text-card-foreground leading-relaxed">{point}</p>
                      </li>
                    ))}
                  </ul>
                </CardContent>
              </Card>

              <div className="flex justify-center">
                <Button variant="outline" onClick={resetForm}>
                  Analyze Another Document
                </Button>
              </div>
            </div>
          )}

          {/* Instructions */}
          {!selectedFile && (
            <Card className="bg-muted/50 border-border">
              <CardHeader>
                <CardTitle className="text-card-foreground">Supported File Types</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
                  <div>
                    <h4 className="font-medium text-card-foreground mb-2">Documents</h4>
                    <ul className="space-y-1 text-muted-foreground">
                      <li>• PDF files (.pdf)</li>
                      <li>• Word documents (.doc, .docx)</li>
                      <li>• Text files (.txt)</li>
                    </ul>
                  </div>
                  <div>
                    <h4 className="font-medium text-card-foreground mb-2">Images</h4>
                    <ul className="space-y-1 text-muted-foreground">
                      <li>• JPEG images (.jpg, .jpeg)</li>
                      <li>• PNG images (.png)</li>
                      <li>• GIF images (.gif)</li>
                    </ul>
                  </div>
                </div>
                <div className="pt-4 border-t border-border">
                  <h4 className="font-medium text-card-foreground mb-2">What you'll get:</h4>
                  <ul className="space-y-1 text-sm text-muted-foreground">
                    <li>• Comprehensive document summary</li>
                    <li>• Key points and insights extraction</li>
                    <li>• Important concepts identification</li>
                    <li>• Contextual explanations and analysis</li>
                  </ul>
                </div>
              </CardContent>
            </Card>
          )}
        </div>
      </main>
    </div>
  )
}

export default function DocumentAnalysisPage() {
  return (
    <AuthProvider>
      <ProtectedRoute>
        <DocumentAnalysisContent />
      </ProtectedRoute>
    </AuthProvider>
  )
}
