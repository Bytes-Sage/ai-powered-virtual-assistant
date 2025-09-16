export class AIService {
  private static readonly API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000"

  private static async makeRequest<T>(
    endpoint: string, 
    method: string = 'POST', 
    body?: FormData | string,
    headers: Record<string, string> = {}
  ): Promise<T> {
    const config: RequestInit = {
      method,
      headers: {
        ...headers,
      },
    }

    if (body) {
      if (body instanceof FormData) {
        config.body = body
        // Don't set Content-Type for FormData, browser will set it with boundary
      } else {
        config.headers = {
          ...config.headers,
          'Content-Type': 'application/json',
        }
        config.body = body
      }
    }

    try {
      const response = await fetch(`${this.API_BASE_URL}${endpoint}`, config)
      
      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}))
        throw new Error(errorData.detail || `HTTP error! status: ${response.status}`)
      }
      
      return await response.json()
    } catch (error) {
      console.error(`API Error for ${endpoint}:`, error)
      throw error
    }
  }

  static async processOCR(imageFile: File): Promise<{ text: string; explanation: string }> {
    const formData = new FormData()
    formData.append("image", imageFile)

    try {
      return await this.makeRequest<{ text: string; explanation: string }>(
        "/ocr-process", 
        'POST', 
        formData
      )
    } catch (error) {
      throw new Error(`Failed to process image: ${error instanceof Error ? error.message : 'Unknown error'}`)
    }
  }

  static async getTutorResponse(question: string): Promise<string> {
    try {
      const response = await this.makeRequest<{ response: string }>(
        "/tutor-response", 
        'POST', 
        JSON.stringify({ question })
      )
      return response.response
    } catch (error) {
      throw new Error(`Failed to get tutor response: ${error instanceof Error ? error.message : 'Unknown error'}`)
    }
  }

  static async analyzeDocument(file: File): Promise<{ summary: string; keyPoints: string[] }> {
    const formData = new FormData()
    formData.append("document", file)

    try {
      return await this.makeRequest<{ summary: string; keyPoints: string[] }>(
        "/document-analyze", 
        'POST', 
        formData
      )
    } catch (error) {
      throw new Error(`Failed to analyze document: ${error instanceof Error ? error.message : 'Unknown error'}`)
    }
  }

  static async processSpeechToText(audioBlob: Blob): Promise<{ transcript: string; explanation: string }> {
    const formData = new FormData()
    formData.append("audio", audioBlob, "audio.wav")

    try {
      return await this.makeRequest<{ transcript: string; explanation: string }>(
        "/speech-process", 
        'POST', 
        formData
      )
    } catch (error) {
      throw new Error(`Failed to process speech: ${error instanceof Error ? error.message : 'Unknown error'}`)
    }
  }

  // Additional utility methods
  static async checkHealth(): Promise<{ status: string; llm7_available: boolean }> {
    try {
      return await this.makeRequest<{ status: string; llm7_available: boolean }>(
        "/health", 
        'GET'
      )
    } catch (error) {
      throw new Error(`Health check failed: ${error instanceof Error ? error.message : 'Unknown error'}`)
    }
  }

  static async getApiUsage(): Promise<{ requests_today: number; limit: number }> {
    try {
      return await this.makeRequest<{ requests_today: number; limit: number }>(
        "/usage", 
        'GET'
      )
    } catch (error) {
      throw new Error(`Failed to get API usage: ${error instanceof Error ? error.message : 'Unknown error'}`)
    }
  }

  // New educational concept explanation method
  static async explainConcept(concept: string, level: 'beginner' | 'intermediate' | 'advanced' | 'general' = 'general'): Promise<string> {
    try {
      const response = await this.makeRequest<{ explanation: string }>(
        "/explain-concept",
        'POST',
        JSON.stringify({ concept, level })
      )
      return response.explanation
    } catch (error) {
      throw new Error(`Failed to explain concept: ${error instanceof Error ? error.message : 'Unknown error'}`)
    }
  }
}

// export class AIService {
//   private static readonly API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000"

//   private static async makeRequest<T>(
//     endpoint: string, 
//     method: string = 'POST', 
//     body?: FormData | string,
//     headers: Record<string, string> = {}
//   ): Promise<T> {
//     const config: RequestInit = {
//       method,
//       headers: {
//         ...headers,
//       },
//     }

//     if (body) {
//       if (body instanceof FormData) {
//         config.body = body
//         // Don't set Content-Type for FormData, browser will set it with boundary
//       } else {
//         config.headers = {
//           ...config.headers,
//           'Content-Type': 'application/json',
//         }
//         config.body = body
//       }
//     }

//     try {
//       const response = await fetch(`${this.API_BASE_URL}${endpoint}`, config)
      
//       if (!response.ok) {
//         const errorData = await response.json().catch(() => ({}))
//         throw new Error(errorData.detail || `HTTP error! status: ${response.status}`)
//       }
      
//       return await response.json()
//     } catch (error) {
//       console.error(`API Error for ${endpoint}:`, error)
//       throw error
//     }
//   }

//   static async processOCR(imageFile: File): Promise<{ text: string; explanation: string }> {
//     const formData = new FormData()
//     formData.append("image", imageFile)

//     try {
//       return await this.makeRequest<{ text: string; explanation: string }>(
//         "/api/ocr-process", 
//         'POST', 
//         formData
//       )
//     } catch (error) {
//       throw new Error(`Failed to process image: ${error instanceof Error ? error.message : 'Unknown error'}`)
//     }
//   }

//   static async getTutorResponse(question: string): Promise<string> {
//     try {
//       const response = await this.makeRequest<{ response: string }>(
//         "/api/tutor-response", 
//         'POST', 
//         JSON.stringify({ question })
//       )
//       return response.response
//     } catch (error) {
//       throw new Error(`Failed to get tutor response: ${error instanceof Error ? error.message : 'Unknown error'}`)
//     }
//   }

//   static async analyzeDocument(file: File): Promise<{ summary: string; keyPoints: string[] }> {
//     const formData = new FormData()
//     formData.append("document", file)

//     try {
//       return await this.makeRequest<{ summary: string; keyPoints: string[] }>(
//         "/api/document-analyze", 
//         'POST', 
//         formData
//       )
//     } catch (error) {
//       throw new Error(`Failed to analyze document: ${error instanceof Error ? error.message : 'Unknown error'}`)
//     }
//   }

//   static async processSpeechToText(audioBlob: Blob): Promise<{ transcript: string; explanation: string }> {
//     const formData = new FormData()
//     formData.append("audio", audioBlob, "audio.wav")

//     try {
//       return await this.makeRequest<{ transcript: string; explanation: string }>(
//         "/api/speech-process", 
//         'POST', 
//         formData
//       )
//     } catch (error) {
//       throw new Error(`Failed to process speech: ${error instanceof Error ? error.message : 'Unknown error'}`)
//     }
//   }

//   // Additional utility methods
//   static async checkHealth(): Promise<{ status: string; gemini_available: boolean }> {
//     try {
//       return await this.makeRequest<{ status: string; gemini_available: boolean }>(
//         "/api/health", 
//         'GET'
//       )
//     } catch (error) {
//       throw new Error(`Health check failed: ${error instanceof Error ? error.message : 'Unknown error'}`)
//     }
//   }

//   static async getApiUsage(): Promise<{ requests_today: number; limit: number }> {
//     try {
//       return await this.makeRequest<{ requests_today: number; limit: number }>(
//         "/api/usage", 
//         'GET'
//       )
//     } catch (error) {
//       throw new Error(`Failed to get API usage: ${error instanceof Error ? error.message : 'Unknown error'}`)
//     }
//   }
// }

// export class AIService {
//   private static readonly LLM7_API_URL = "YOUR_LLM7_SERVICE_LINK_HERE"

//   static async processOCR(imageFile: File): Promise<{ text: string; explanation: string }> {
//     // Placeholder for OCR processing
//     // In production, this would send the image to the backend service
//     // which would perform OCR and get explanation from LLM7

//     const formData = new FormData()
//     formData.append("image", imageFile)

//     try {
//       // Simulated response for now
//       await new Promise((resolve) => setTimeout(resolve, 2000)) // Simulate API delay

//       return {
//         text: "Sample extracted text from the image",
//         explanation:
//           "This appears to be a mathematical equation. The extracted text shows a quadratic formula which is used to solve equations of the form ax² + bx + c = 0.",
//       }
//     } catch (error) {
//       throw new Error("Failed to process image")
//     }
//   }

//   static async getTutorResponse(question: string): Promise<string> {
//     // Placeholder for AI tutor functionality
//     // In production, this would send the question to LLM7 service

//     try {
//       await new Promise((resolve) => setTimeout(resolve, 1500)) // Simulate API delay

//       return `I understand you're asking about: "${question}". Let me break this down step by step:

// 1. First, let's identify the key concepts involved
// 2. Then we'll work through the solution methodically
// 3. Finally, I'll provide some additional context to help you understand

// This is a simulated response. In the actual implementation, this would be processed by the LLM7 service to provide detailed, contextual explanations.`
//     } catch (error) {
//       throw new Error("Failed to get tutor response")
//     }
//   }

//   static async analyzeDocument(file: File): Promise<{ summary: string; keyPoints: string[] }> {
//     // Placeholder for document analysis
//     // In production, this would process the document and use LLM7 for analysis

//     try {
//       await new Promise((resolve) => setTimeout(resolve, 3000)) // Simulate API delay

//       return {
//         summary:
//           "This document appears to contain educational content. The AI has analyzed the structure and content to provide you with key insights and a comprehensive summary.",
//         keyPoints: [
//           "Main topic identified and categorized",
//           "Key concepts extracted and explained",
//           "Important definitions highlighted",
//           "Practical applications noted",
//           "Related topics suggested for further study",
//         ],
//       }
//     } catch (error) {
//       throw new Error("Failed to analyze document")
//     }
//   }

//   static async processSpeechToText(audioBlob: Blob): Promise<{ transcript: string; explanation: string }> {
//     // Placeholder for speech-to-text processing
//     // In production, this would convert audio to text and get explanation from LLM7

//     try {
//       await new Promise((resolve) => setTimeout(resolve, 2500)) // Simulate API delay

//       return {
//         transcript: "What is the derivative of x squared?",
//         explanation:
//           "Great question! The derivative of x² is 2x. This follows from the power rule in calculus, where the derivative of x^n is n·x^(n-1). So for x², we get 2·x^(2-1) = 2x.",
//       }
//     } catch (error) {
//       throw new Error("Failed to process speech")
//     }
//   }
// }

