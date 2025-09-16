"use client"

import type React from "react"

import { useState, useRef } from "react"
import { AuthProvider } from "@/lib/auth-context"
import { ProtectedRoute } from "@/components/protected-route"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Camera, Upload, ArrowLeft, Loader2, FileImage, Eye } from "lucide-react"
import Link from "next/link"
import { AIService } from "@/lib/ai-service"
import Image from "next/image"

function ScanToTextContent() {
  const [selectedFile, setSelectedFile] = useState<File | null>(null)
  const [previewUrl, setPreviewUrl] = useState<string | null>(null)
  const [result, setResult] = useState<{ text: string; explanation: string } | null>(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState("")
  const fileInputRef = useRef<HTMLInputElement>(null)
  const cameraInputRef = useRef<HTMLInputElement>(null)

  const handleFileSelect = (file: File) => {
    if (file && file.type.startsWith("image/")) {
      setSelectedFile(file)
      setPreviewUrl(URL.createObjectURL(file))
      setResult(null)
      setError("")
    } else {
      setError("Please select a valid image file")
    }
  }

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (file) {
      handleFileSelect(file)
    }
  }

  const handleCameraCapture = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (file) {
      handleFileSelect(file)
    }
  }

  const processImage = async () => {
    if (!selectedFile) return

    setLoading(true)
    setError("")

    try {
      const result = await AIService.processOCR(selectedFile)
      setResult(result)
    } catch (error) {
      setError("Failed to process image. Please try again.")
    } finally {
      setLoading(false)
    }
  }

  const resetForm = () => {
    setSelectedFile(null)
    setPreviewUrl(null)
    setResult(null)
    setError("")
    if (fileInputRef.current) fileInputRef.current.value = ""
    if (cameraInputRef.current) cameraInputRef.current.value = ""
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
              <Camera className="h-6 w-6 text-primary" />
              <div>
                <h1 className="text-xl font-bold text-foreground">Scan to Text</h1>
                <p className="text-sm text-muted-foreground">Extract and explain text from images</p>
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
              <CardTitle className="text-card-foreground">Upload Image</CardTitle>
              <CardDescription>Choose an image to extract text and get AI explanations</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <Button
                  variant="outline"
                  className="h-24 flex flex-col items-center justify-center space-y-2 bg-transparent"
                  onClick={() => fileInputRef.current?.click()}
                >
                  <Upload className="h-6 w-6" />
                  <span>Upload from Device</span>
                </Button>
                <Button
                  variant="outline"
                  className="h-24 flex flex-col items-center justify-center space-y-2 bg-transparent"
                  onClick={() => cameraInputRef.current?.click()}
                >
                  <Camera className="h-6 w-6" />
                  <span>Take Photo</span>
                </Button>
              </div>

              <input ref={fileInputRef} type="file" accept="image/*" onChange={handleFileUpload} className="hidden" />
              <input
                ref={cameraInputRef}
                type="file"
                accept="image/*"
                capture="environment"
                onChange={handleCameraCapture}
                className="hidden"
              />

              {error && <div className="text-destructive text-sm">{error}</div>}
            </CardContent>
          </Card>

          {/* Preview Section */}
          {previewUrl && (
            <Card className="bg-card border-border">
              <CardHeader>
                <CardTitle className="flex items-center space-x-2 text-card-foreground">
                  <Eye className="h-5 w-5" />
                  <span>Image Preview</span>
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="relative w-full max-w-md mx-auto">
                  <Image
                    src={previewUrl || "/placeholder.svg"}
                    alt="Selected image"
                    width={400}
                    height={300}
                    className="rounded-lg border border-border object-contain"
                  />
                </div>
                <div className="flex justify-center space-x-4">
                  <Button onClick={processImage} disabled={loading} className="min-w-32">
                    {loading ? (
                      <>
                        <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                        Processing...
                      </>
                    ) : (
                      <>
                        <FileImage className="mr-2 h-4 w-4" />
                        Extract Text
                      </>
                    )}
                  </Button>
                  <Button variant="outline" onClick={resetForm}>
                    Choose Different Image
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
                  <CardTitle className="text-card-foreground">Extracted Text</CardTitle>
                  <CardDescription>Text found in your image</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="bg-secondary p-4 rounded-lg">
                    <p className="text-secondary-foreground font-mono text-sm whitespace-pre-wrap">{result.text}</p>
                  </div>
                </CardContent>
              </Card>

              <Card className="bg-card border-border">
                <CardHeader>
                  <CardTitle className="text-card-foreground">AI Explanation</CardTitle>
                  <CardDescription>Contextual explanation and insights</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="prose prose-sm max-w-none text-card-foreground">
                    <p className="whitespace-pre-wrap">{result.explanation}</p>
                  </div>
                </CardContent>
              </Card>

              <div className="flex justify-center">
                <Button variant="outline" onClick={resetForm}>
                  Process Another Image
                </Button>
              </div>
            </div>
          )}

          {/* Instructions */}
          {!selectedFile && (
            <Card className="bg-muted/50 border-border">
              <CardHeader>
                <CardTitle className="text-card-foreground">How it works</CardTitle>
              </CardHeader>
              <CardContent className="space-y-2 text-sm text-muted-foreground">
                <p>1. Upload an image or take a photo containing text</p>
                <p>2. Our AI will extract all readable text from the image</p>
                <p>3. Get contextual explanations and insights about the content</p>
                <p>4. Perfect for homework, notes, signs, documents, and more!</p>
              </CardContent>
            </Card>
          )}
        </div>
      </main>
    </div>
  )
}

export default function ScanToTextPage() {
  return (
    <AuthProvider>
      <ProtectedRoute>
        <ScanToTextContent />
      </ProtectedRoute>
    </AuthProvider>
  )
}
