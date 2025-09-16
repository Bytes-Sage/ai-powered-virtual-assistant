"use client"

import { useState } from "react"
import { AuthProvider } from "@/lib/auth-context"
import { ProtectedRoute } from "@/components/protected-route"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Badge } from "@/components/ui/badge"
import { BookOpen, ArrowLeft, Search, ExternalLink, Clock, Tag } from "lucide-react"
import Link from "next/link"

interface Article {
  id: string
  title: string
  description: string
  category: string
  difficulty: "Beginner" | "Intermediate" | "Advanced"
  readTime: string
  url: string
  tags: string[]
}

// Pre-generated JSON list of GeeksforGeeks computer science articles
const articles: Article[] = [
  {
    id: "1",
    title: "Introduction to Data Structures",
    description: "Learn the fundamentals of data structures including arrays, linked lists, stacks, and queues.",
    category: "Data Structures",
    difficulty: "Beginner",
    readTime: "8 min",
    url: "https://www.geeksforgeeks.org/data-structures/",
    tags: ["arrays", "linked-lists", "stacks", "queues"],
  },
  {
    id: "2",
    title: "Algorithm Analysis and Big O Notation",
    description: "Understanding time and space complexity analysis for efficient algorithm design.",
    category: "Algorithms",
    difficulty: "Intermediate",
    readTime: "12 min",
    url: "https://www.geeksforgeeks.org/analysis-of-algorithms-set-1-asymptotic-analysis/",
    tags: ["big-o", "complexity", "analysis"],
  },
  {
    id: "3",
    title: "Object-Oriented Programming Concepts",
    description: "Master the four pillars of OOP: encapsulation, inheritance, polymorphism, and abstraction.",
    category: "Programming",
    difficulty: "Beginner",
    readTime: "15 min",
    url: "https://www.geeksforgeeks.org/object-oriented-programming-oops-concept-in-java/",
    tags: ["oop", "encapsulation", "inheritance", "polymorphism"],
  },
  {
    id: "4",
    title: "Binary Search Trees",
    description: "Deep dive into BST operations, traversals, and applications in computer science.",
    category: "Data Structures",
    difficulty: "Intermediate",
    readTime: "20 min",
    url: "https://www.geeksforgeeks.org/binary-search-tree-data-structure/",
    tags: ["trees", "bst", "traversal", "search"],
  },
  {
    id: "5",
    title: "Dynamic Programming Fundamentals",
    description: "Learn the principles of dynamic programming with classic problems and solutions.",
    category: "Algorithms",
    difficulty: "Advanced",
    readTime: "25 min",
    url: "https://www.geeksforgeeks.org/dynamic-programming/",
    tags: ["dp", "optimization", "memoization"],
  },
  {
    id: "6",
    title: "Database Management Systems",
    description: "Introduction to DBMS concepts, SQL, normalization, and database design principles.",
    category: "Database",
    difficulty: "Intermediate",
    readTime: "18 min",
    url: "https://www.geeksforgeeks.org/dbms/",
    tags: ["sql", "normalization", "database-design"],
  },
  {
    id: "7",
    title: "Graph Algorithms",
    description: "Explore graph traversal algorithms including BFS, DFS, and shortest path algorithms.",
    category: "Algorithms",
    difficulty: "Advanced",
    readTime: "30 min",
    url: "https://www.geeksforgeeks.org/graph-data-structure-and-algorithms/",
    tags: ["graphs", "bfs", "dfs", "shortest-path"],
  },
  {
    id: "8",
    title: "Operating System Concepts",
    description: "Understanding processes, threads, memory management, and file systems.",
    category: "Operating Systems",
    difficulty: "Intermediate",
    readTime: "22 min",
    url: "https://www.geeksforgeeks.org/operating-systems/",
    tags: ["processes", "threads", "memory", "file-systems"],
  },
  {
    id: "9",
    title: "Network Programming Basics",
    description: "Learn socket programming, TCP/UDP protocols, and network communication fundamentals.",
    category: "Networking",
    difficulty: "Advanced",
    readTime: "28 min",
    url: "https://www.geeksforgeeks.org/socket-programming-cc/",
    tags: ["sockets", "tcp", "udp", "networking"],
  },
  {
    id: "10",
    title: "Machine Learning Introduction",
    description: "Get started with ML concepts, supervised learning, and basic algorithms.",
    category: "Machine Learning",
    difficulty: "Beginner",
    readTime: "16 min",
    url: "https://www.geeksforgeeks.org/machine-learning/",
    tags: ["ml", "supervised-learning", "algorithms"],
  },
]

function ResourcesContent() {
  const [searchTerm, setSearchTerm] = useState("")
  const [selectedCategory, setSelectedCategory] = useState<string>("All")
  const [selectedDifficulty, setSelectedDifficulty] = useState<string>("All")

  const categories = ["All", ...Array.from(new Set(articles.map((article) => article.category)))]
  const difficulties = ["All", "Beginner", "Intermediate", "Advanced"]

  const filteredArticles = articles.filter((article) => {
    const matchesSearch =
      article.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
      article.description.toLowerCase().includes(searchTerm.toLowerCase()) ||
      article.tags.some((tag) => tag.toLowerCase().includes(searchTerm.toLowerCase()))

    const matchesCategory = selectedCategory === "All" || article.category === selectedCategory
    const matchesDifficulty = selectedDifficulty === "All" || article.difficulty === selectedDifficulty

    return matchesSearch && matchesCategory && matchesDifficulty
  })

  const getDifficultyColor = (difficulty: string) => {
    switch (difficulty) {
      case "Beginner":
        return "bg-chart-3 text-chart-3-foreground"
      case "Intermediate":
        return "bg-chart-2 text-chart-2-foreground"
      case "Advanced":
        return "bg-chart-4 text-chart-4-foreground"
      default:
        return "bg-secondary text-secondary-foreground"
    }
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
              <BookOpen className="h-6 w-6 text-primary" />
              <div>
                <h1 className="text-xl font-bold text-foreground">Learning Resources</h1>
                <p className="text-sm text-muted-foreground">
                  Curated computer science articles and learning materials
                </p>
              </div>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="container mx-auto px-4 py-8">
        <div className="max-w-6xl mx-auto space-y-6">
          {/* Search and Filters */}
          <Card className="bg-card border-border">
            <CardHeader>
              <CardTitle className="text-card-foreground">Find Resources</CardTitle>
              <CardDescription>Search and filter articles by topic, category, and difficulty</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              {/* Search Bar */}
              <div className="relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <Input
                  placeholder="Search articles, topics, or tags..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="pl-10"
                />
              </div>

              {/* Filters */}
              <div className="flex flex-wrap gap-4">
                <div className="space-y-2">
                  <label className="text-sm font-medium text-foreground">Category</label>
                  <div className="flex flex-wrap gap-2">
                    {categories.map((category) => (
                      <Button
                        key={category}
                        variant={selectedCategory === category ? "default" : "outline"}
                        size="sm"
                        onClick={() => setSelectedCategory(category)}
                      >
                        {category}
                      </Button>
                    ))}
                  </div>
                </div>

                <div className="space-y-2">
                  <label className="text-sm font-medium text-foreground">Difficulty</label>
                  <div className="flex flex-wrap gap-2">
                    {difficulties.map((difficulty) => (
                      <Button
                        key={difficulty}
                        variant={selectedDifficulty === difficulty ? "default" : "outline"}
                        size="sm"
                        onClick={() => setSelectedDifficulty(difficulty)}
                      >
                        {difficulty}
                      </Button>
                    ))}
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Results Count */}
          <div className="flex items-center justify-between">
            <p className="text-sm text-muted-foreground">
              Showing {filteredArticles.length} of {articles.length} articles
            </p>
            {(searchTerm || selectedCategory !== "All" || selectedDifficulty !== "All") && (
              <Button
                variant="outline"
                size="sm"
                onClick={() => {
                  setSearchTerm("")
                  setSelectedCategory("All")
                  setSelectedDifficulty("All")
                }}
              >
                Clear Filters
              </Button>
            )}
          </div>

          {/* Articles Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredArticles.map((article) => (
              <Card key={article.id} className="bg-card border-border hover:shadow-lg transition-all duration-200">
                <CardHeader className="pb-3">
                  <div className="flex items-start justify-between">
                    <Badge variant="secondary" className="text-xs">
                      {article.category}
                    </Badge>
                    <Badge className={`text-xs ${getDifficultyColor(article.difficulty)}`}>{article.difficulty}</Badge>
                  </div>
                  <CardTitle className="text-lg text-card-foreground leading-tight">{article.title}</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <CardDescription className="text-sm leading-relaxed">{article.description}</CardDescription>

                  <div className="flex items-center space-x-4 text-xs text-muted-foreground">
                    <div className="flex items-center space-x-1">
                      <Clock className="h-3 w-3" />
                      <span>{article.readTime}</span>
                    </div>
                  </div>

                  <div className="flex flex-wrap gap-1">
                    {article.tags.slice(0, 3).map((tag) => (
                      <Badge key={tag} variant="outline" className="text-xs">
                        <Tag className="h-2 w-2 mr-1" />
                        {tag}
                      </Badge>
                    ))}
                    {article.tags.length > 3 && (
                      <Badge variant="outline" className="text-xs">
                        +{article.tags.length - 3}
                      </Badge>
                    )}
                  </div>

                  <Button asChild className="w-full" size="sm">
                    <Link href={article.url} target="_blank" rel="noopener noreferrer">
                      Read Article
                      <ExternalLink className="h-3 w-3 ml-2" />
                    </Link>
                  </Button>
                </CardContent>
              </Card>
            ))}
          </div>

          {/* No Results */}
          {filteredArticles.length === 0 && (
            <Card className="bg-card border-border">
              <CardContent className="text-center py-12">
                <BookOpen className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                <h3 className="text-lg font-medium text-card-foreground mb-2">No articles found</h3>
                <p className="text-muted-foreground mb-4">
                  Try adjusting your search terms or filters to find more resources.
                </p>
                <Button
                  variant="outline"
                  onClick={() => {
                    setSearchTerm("")
                    setSelectedCategory("All")
                    setSelectedDifficulty("All")
                  }}
                >
                  Clear All Filters
                </Button>
              </CardContent>
            </Card>
          )}

          {/* Info Section */}
          <Card className="bg-muted/50 border-border">
            <CardHeader>
              <CardTitle className="text-card-foreground">About These Resources</CardTitle>
            </CardHeader>
            <CardContent className="space-y-2 text-sm text-muted-foreground">
              <p>• Curated collection of high-quality computer science articles from GeeksforGeeks</p>
              <p>• Topics cover fundamental concepts to advanced algorithms and system design</p>
              <p>• Each article includes difficulty level, estimated reading time, and relevant tags</p>
              <p>• Perfect for supplementing your AI-assisted learning with comprehensive written resources</p>
            </CardContent>
          </Card>
        </div>
      </main>
    </div>
  )
}

export default function ResourcesPage() {
  return (
    <AuthProvider>
      <ProtectedRoute>
        <ResourcesContent />
      </ProtectedRoute>
    </AuthProvider>
  )
}
