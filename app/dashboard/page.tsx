"use client"

import { useAuth } from "@/lib/auth-context"
import { AuthProvider } from "@/lib/auth-context"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Brain, Camera, MessageSquare, FileText, Mic, BookOpen, LogOut, User } from "lucide-react"
import Link from "next/link"
import { useRouter } from "next/navigation"

function DashboardContent() {
  const { user, logout } = useAuth()
  const router = useRouter()

  const handleLogout = async () => {
    await logout()
    router.push("/auth/signin")
  }

  const features = [
    {
      title: "Scan to Text",
      description: "Upload images and get AI-powered text extraction with explanations",
      icon: Camera,
      href: "/dashboard/scan-to-text",
      color: "text-primary",
    },
    {
      title: "AI Tutor",
      description: "Get step-by-step explanations and homework help from your AI tutor",
      icon: MessageSquare,
      href: "/dashboard/ai-tutor",
      color: "text-chart-2",
    },
    {
      title: "Document Analysis",
      description: "Upload documents and receive comprehensive summaries and insights",
      icon: FileText,
      href: "/dashboard/document-analysis",
      color: "text-chart-3",
    },
    {
      title: "Voice Assistant",
      description: "Ask questions using your voice and get conversational explanations",
      icon: Mic,
      href: "/dashboard/voice-assistant",
      color: "text-chart-4",
    },
    {
      title: "Learning Resources",
      description: "Explore curated computer science articles and learning materials",
      icon: BookOpen,
      href: "/dashboard/resources",
      color: "text-chart-5",
    },
  ]

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="border-b border-border bg-card">
        <div className="container mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-3">
              <Brain className="h-8 w-8 text-primary" />
              <div>
                <h1 className="text-2xl font-bold text-foreground">AI Visual Assistant</h1>
                <p className="text-sm text-muted-foreground">Your intelligent learning companion</p>
              </div>
            </div>
            <div className="flex items-center space-x-4">
              <div className="flex items-center space-x-2 text-sm text-muted-foreground">
                <User className="h-4 w-4" />
                <span>{user?.email}</span>
              </div>
              <Button variant="outline" size="sm" onClick={handleLogout}>
                <LogOut className="h-4 w-4 mr-2" />
                Sign Out
              </Button>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="container mx-auto px-4 py-8">
        {/* Welcome Section */}
        <div className="mb-8">
          <h2 className="text-3xl font-bold text-foreground mb-2">Welcome back, {user?.email?.split("@")[0]}!</h2>
          <p className="text-lg text-muted-foreground">
            Choose an AI feature below to enhance your learning experience
          </p>
        </div>

        {/* Features Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {features.map((feature) => {
            const IconComponent = feature.icon
            return (
              <Link key={feature.title} href={feature.href}>
                <Card className="h-full hover:shadow-lg transition-all duration-200 hover:scale-105 cursor-pointer border-border bg-card">
                  <CardHeader>
                    <div className="flex items-center space-x-3">
                      <div className={`p-2 rounded-lg bg-secondary ${feature.color}`}>
                        <IconComponent className="h-6 w-6" />
                      </div>
                      <CardTitle className="text-xl text-card-foreground">{feature.title}</CardTitle>
                    </div>
                  </CardHeader>
                  <CardContent>
                    <CardDescription className="text-muted-foreground">{feature.description}</CardDescription>
                  </CardContent>
                </Card>
              </Link>
            )
          })}
        </div>

        {/* Stats Section */}
        <div className="mt-12 grid grid-cols-1 md:grid-cols-3 gap-6">
          <Card className="bg-card border-border">
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground">AI Features Available</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-primary">5</div>
              <p className="text-xs text-muted-foreground">Powerful tools at your disposal</p>
            </CardContent>
          </Card>
          <Card className="bg-card border-border">
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground">Learning Mode</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-chart-2">Active</div>
              <p className="text-xs text-muted-foreground">Ready to assist your studies</p>
            </CardContent>
          </Card>
          <Card className="bg-card border-border">
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground">Status</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-chart-3">Online</div>
              <p className="text-xs text-muted-foreground">All systems operational</p>
            </CardContent>
          </Card>
        </div>
      </main>
    </div>
  )
}

export default function DashboardPage() {
  return (
    <AuthProvider>
      <DashboardContent />
    </AuthProvider>
  )
}
