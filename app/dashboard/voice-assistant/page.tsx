"use client"

import { useState, useRef, useEffect } from "react"
import { AuthProvider } from "@/lib/auth-context"
import { ProtectedRoute } from "@/components/protected-route"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Mic, ArrowLeft, Square, Loader2, Volume2, Play, Pause } from "lucide-react"
import Link from "next/link"
import { AIService } from "@/lib/ai-service"

function VoiceAssistantContent() {
  const [isRecording, setIsRecording] = useState(false)
  const [audioBlob, setAudioBlob] = useState<Blob | null>(null)
  const [result, setResult] = useState<{ transcript: string; explanation: string } | null>(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState("")
  const [recordingTime, setRecordingTime] = useState(0)
  const [isPlaying, setIsPlaying] = useState(false)
  const [mediaRecorder, setMediaRecorder] = useState<MediaRecorder | null>(null)
  const [audioUrl, setAudioUrl] = useState<string | null>(null)
  const audioRef = useRef<HTMLAudioElement>(null)
  const intervalRef = useRef<NodeJS.Timeout | null>(null)

  useEffect(() => {
    return () => {
      if (intervalRef.current) {
        clearInterval(intervalRef.current)
      }
      if (audioUrl) {
        URL.revokeObjectURL(audioUrl)
      }
    }
  }, [audioUrl])

  const startRecording = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true })
      const recorder = new MediaRecorder(stream)
      const chunks: BlobPart[] = []

      recorder.ondataavailable = (e) => {
        if (e.data.size > 0) {
          chunks.push(e.data)
        }
      }

      recorder.onstop = () => {
        const blob = new Blob(chunks, { type: "audio/webm" })
        setAudioBlob(blob)
        setAudioUrl(URL.createObjectURL(blob))
        stream.getTracks().forEach((track) => track.stop())
      }

      recorder.start()
      setMediaRecorder(recorder)
      setIsRecording(true)
      setRecordingTime(0)
      setResult(null)
      setError("")

      // Start timer
      intervalRef.current = setInterval(() => {
        setRecordingTime((prev) => prev + 1)
      }, 1000)
    } catch (error) {
      setError("Unable to access microphone. Please check your permissions.")
    }
  }

  const stopRecording = () => {
    if (mediaRecorder && mediaRecorder.state === "recording") {
      mediaRecorder.stop()
      setIsRecording(false)
      if (intervalRef.current) {
        clearInterval(intervalRef.current)
      }
    }
  }

  const processAudio = async () => {
    if (!audioBlob) return

    setLoading(true)
    setError("")

    try {
      const result = await AIService.processSpeechToText(audioBlob)
      setResult(result)
    } catch (error) {
      setError("Failed to process audio. Please try again.")
    } finally {
      setLoading(false)
    }
  }

  const playAudio = () => {
    if (audioRef.current) {
      if (isPlaying) {
        audioRef.current.pause()
        setIsPlaying(false)
      } else {
        audioRef.current.play()
        setIsPlaying(true)
      }
    }
  }

  const resetRecording = () => {
    setAudioBlob(null)
    setResult(null)
    setError("")
    setRecordingTime(0)
    setIsPlaying(false)
    if (audioUrl) {
      URL.revokeObjectURL(audioUrl)
      setAudioUrl(null)
    }
  }

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60)
    const secs = seconds % 60
    return `${mins}:${secs.toString().padStart(2, "0")}`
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
              <Mic className="h-6 w-6 text-primary" />
              <div>
                <h1 className="text-xl font-bold text-foreground">Voice Assistant</h1>
                <p className="text-sm text-muted-foreground">Ask questions using your voice and get AI explanations</p>
              </div>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="container mx-auto px-4 py-8">
        <div className="max-w-4xl mx-auto space-y-6">
          {/* Recording Section */}
          <Card className="bg-card border-border">
            <CardHeader className="text-center">
              <CardTitle className="text-card-foreground">Voice Recording</CardTitle>
              <CardDescription>
                {isRecording
                  ? "Recording in progress... Click stop when finished"
                  : "Click the microphone to start recording your question"}
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="flex flex-col items-center space-y-4">
                {/* Recording Button */}
                <div className="relative">
                  <Button
                    size="lg"
                    className={`w-24 h-24 rounded-full ${
                      isRecording
                        ? "bg-destructive hover:bg-destructive/90 animate-pulse"
                        : "bg-primary hover:bg-primary/90"
                    }`}
                    onClick={isRecording ? stopRecording : startRecording}
                    disabled={loading}
                  >
                    {isRecording ? <Square className="h-8 w-8" /> : <Mic className="h-8 w-8" />}
                  </Button>
                  {isRecording && (
                    <div className="absolute -inset-2 border-2 border-destructive rounded-full animate-ping" />
                  )}
                </div>

                {/* Recording Timer */}
                {isRecording && (
                  <div className="text-center">
                    <div className="text-2xl font-mono font-bold text-destructive">{formatTime(recordingTime)}</div>
                    <p className="text-sm text-muted-foreground">Recording...</p>
                  </div>
                )}

                {/* Instructions */}
                {!isRecording && !audioBlob && (
                  <div className="text-center space-y-2">
                    <p className="text-foreground font-medium">Ready to listen</p>
                    <p className="text-sm text-muted-foreground">
                      Press and hold the microphone button to record your question
                    </p>
                  </div>
                )}
              </div>

              {error && (
                <div className="text-destructive text-sm text-center bg-destructive/10 p-3 rounded-lg">{error}</div>
              )}
            </CardContent>
          </Card>

          {/* Audio Playback */}
          {audioBlob && audioUrl && (
            <Card className="bg-card border-border">
              <CardHeader>
                <CardTitle className="text-card-foreground">Recorded Audio</CardTitle>
                <CardDescription>Review your recording before processing</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex items-center justify-center space-x-4">
                  <Button variant="outline" onClick={playAudio} className="flex items-center space-x-2 bg-transparent">
                    {isPlaying ? <Pause className="h-4 w-4" /> : <Play className="h-4 w-4" />}
                    <span>{isPlaying ? "Pause" : "Play"} Recording</span>
                  </Button>
                  <div className="flex items-center space-x-2 text-sm text-muted-foreground">
                    <Volume2 className="h-4 w-4" />
                    <span>Duration: {formatTime(recordingTime)}</span>
                  </div>
                </div>

                <audio
                  ref={audioRef}
                  src={audioUrl}
                  onEnded={() => setIsPlaying(false)}
                  onPlay={() => setIsPlaying(true)}
                  onPause={() => setIsPlaying(false)}
                  className="hidden"
                />

                <div className="flex justify-center space-x-4">
                  <Button onClick={processAudio} disabled={loading} className="min-w-32">
                    {loading ? (
                      <>
                        <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                        Processing...
                      </>
                    ) : (
                      <>
                        <Mic className="mr-2 h-4 w-4" />
                        Process Audio
                      </>
                    )}
                  </Button>
                  <Button variant="outline" onClick={resetRecording}>
                    Record Again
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
                  <CardTitle className="text-card-foreground">Speech Transcript</CardTitle>
                  <CardDescription>What you said</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="bg-secondary p-4 rounded-lg">
                    <p className="text-secondary-foreground font-medium italic">"{result.transcript}"</p>
                  </div>
                </CardContent>
              </Card>

              <Card className="bg-card border-border">
                <CardHeader>
                  <CardTitle className="text-card-foreground">AI Response</CardTitle>
                  <CardDescription>Detailed explanation and answer</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="prose prose-sm max-w-none text-card-foreground">
                    <p className="whitespace-pre-wrap leading-relaxed">{result.explanation}</p>
                  </div>
                </CardContent>
              </Card>

              <div className="flex justify-center">
                <Button variant="outline" onClick={resetRecording}>
                  Ask Another Question
                </Button>
              </div>
            </div>
          )}

          {/* Instructions */}
          {!audioBlob && !isRecording && (
            <Card className="bg-muted/50 border-border">
              <CardHeader>
                <CardTitle className="text-card-foreground">How to use Voice Assistant</CardTitle>
              </CardHeader>
              <CardContent className="space-y-2 text-sm text-muted-foreground">
                <p>1. Click the microphone button to start recording</p>
                <p>2. Speak your question clearly into your device's microphone</p>
                <p>3. Click the stop button when you're finished speaking</p>
                <p>4. Review your recording and click "Process Audio" to get AI explanations</p>
                <p>5. Perfect for homework help, concept explanations, and quick questions!</p>
              </CardContent>
            </Card>
          )}
        </div>
      </main>
    </div>
  )
}

export default function VoiceAssistantPage() {
  return (
    <AuthProvider>
      <ProtectedRoute>
        <VoiceAssistantContent />
      </ProtectedRoute>
    </AuthProvider>
  )
}
