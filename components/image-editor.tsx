"use client"

import type React from "react"

import { useState, useCallback, useEffect, useRef } from "react"
import { Button } from "@/components/ui/button"
import { Textarea } from "@/components/ui/textarea"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Upload, Wand2, X } from "lucide-react"
import { useToast } from "@/hooks/use-toast"

export function ImageEditor() {
  const fileInputRef = useRef<HTMLInputElement | null>(null)
  const [uploadedFile, setUploadedFile] = useState<File | null>(null)
  const [uploadedPreviewUrl, setUploadedPreviewUrl] = useState<string | null>(null)
  const [prompt, setPrompt] = useState("")
  const [isGenerating, setIsGenerating] = useState(false)
  const [generatedImageUrl, setGeneratedImageUrl] = useState<string | null>(null)
  const [generatedText, setGeneratedText] = useState<string | null>(null)
  const { toast } = useToast()

  useEffect(() => {
    return () => {
      if (uploadedPreviewUrl) URL.revokeObjectURL(uploadedPreviewUrl)
    }
  }, [uploadedPreviewUrl])

  const handleImageUpload = useCallback(
    (e: React.ChangeEvent<HTMLInputElement>) => {
      const file = e.target.files?.[0]
      if (file) {
        if (file.size > 10 * 1024 * 1024) {
          toast({
            title: "File too large",
            description: "Please upload an image smaller than 10MB",
            variant: "destructive",
          })
          return
        }

        setGeneratedImageUrl(null)
        setGeneratedText(null)

        setUploadedFile(file)
        const nextUrl = URL.createObjectURL(file)
        setUploadedPreviewUrl((prev) => {
          if (prev) URL.revokeObjectURL(prev)
          return nextUrl
        })
      }
    },
    [toast],
  )

  const openFilePicker = useCallback(() => {
    fileInputRef.current?.click()
  }, [])

  const handleGenerate = useCallback(async () => {
    if (!uploadedFile) {
      toast({
        title: "No image uploaded",
        description: "Please upload an image first",
        variant: "destructive",
      })
      return
    }

    if (!prompt.trim()) {
      toast({
        title: "No prompt provided",
        description: "Please enter a description of your desired edit",
        variant: "destructive",
      })
      return
    }

    setIsGenerating(true)
    setGeneratedImageUrl(null)
    setGeneratedText(null)

    try {
      const form = new FormData()
      form.append("image", uploadedFile)
      form.append("prompt", prompt.trim())

      const res = await fetch("/api/generate", { method: "POST", body: form })
      const data = (await res.json().catch(() => null)) as null | { imageUrl?: string; text?: string; error?: string }

      if (!res.ok || !data || !data.imageUrl) {
        const reason = data?.error || `Request failed (${res.status})`
        throw new Error(reason)
      }

      setGeneratedImageUrl(data.imageUrl)
      setGeneratedText(data.text || null)
      toast({
        title: "Image generated!",
        description: "Your edited image is ready",
      })
    } catch (err) {
      const message = err instanceof Error ? err.message : "Unknown error"
      toast({
        title: "Generation failed",
        description: message,
        variant: "destructive",
      })
    } finally {
      setIsGenerating(false)
    }
  }, [uploadedFile, prompt, toast])

  const clearImage = useCallback(() => {
    setUploadedFile(null)
    setGeneratedImageUrl(null)
    setGeneratedText(null)
    setPrompt("")
    setUploadedPreviewUrl((prev) => {
      if (prev) URL.revokeObjectURL(prev)
      return null
    })
    if (fileInputRef.current) fileInputRef.current.value = ""
  }, [])

  return (
    <section id="editor" className="py-20 bg-muted/30">
      <div className="container mx-auto px-4">
        <div className="max-w-6xl mx-auto">
          <div className="text-center mb-12">
            <h2 className="text-3xl md:text-4xl font-bold mb-4">Get Started</h2>
            <p className="text-lg text-muted-foreground">Try The AI Editor</p>
            <p className="text-muted-foreground mt-2">
              Experience the power of nano-banana's natural language image editing. Transform any photo with simple text
              commands
            </p>
          </div>

          <div className="grid md:grid-cols-2 gap-8">
            {/* Upload Section */}
            <Card>
              <CardHeader>
                <CardTitle>Prompt Engine</CardTitle>
                <CardDescription>Transform your image with AI-powered editing</CardDescription>
              </CardHeader>
              <CardContent className="space-y-6">
                {/* Image Upload */}
                <div>
                  <label className="block text-sm font-medium mb-2">Reference Image</label>
                  {!uploadedPreviewUrl ? (
                    <div className="flex flex-col items-center justify-center w-full h-64 border-2 border-dashed rounded-lg bg-background">
                      <Upload className="w-12 h-12 mb-4 text-muted-foreground" />
                      <p className="mb-2 text-sm text-muted-foreground">Upload an image to edit (max 10MB)</p>
                      <Button type="button" variant="secondary" onClick={openFilePicker}>
                        Add Image
                      </Button>
                      <input
                        ref={fileInputRef}
                        type="file"
                        className="hidden"
                        accept="image/*"
                        onChange={handleImageUpload}
                      />
                    </div>
                  ) : (
                    <div className="relative">
                      <img
                        src={uploadedPreviewUrl || "/placeholder.svg"}
                        alt="Uploaded"
                        className="w-full h-64 object-cover rounded-lg"
                      />
                      <Button size="icon" variant="destructive" className="absolute top-2 right-2" onClick={clearImage}>
                        <X className="h-4 w-4" />
                      </Button>
                    </div>
                  )}
                </div>

                {/* Prompt Input */}
                <div>
                  <label className="block text-sm font-medium mb-2">Main Prompt</label>
                  <Textarea
                    placeholder="Describe your desired edits... e.g., 'place the person in a snowy mountain' or 'change the background to a beach sunset'"
                    className="min-h-32 resize-none"
                    value={prompt}
                    onChange={(e) => setPrompt(e.target.value)}
                  />
                </div>

                <Button className="w-full" size="lg" onClick={handleGenerate} disabled={isGenerating}>
                  {isGenerating ? (
                    <>
                      <Wand2 className="mr-2 h-5 w-5 animate-spin" />
                      Generating...
                    </>
                  ) : (
                    <>
                      <Wand2 className="mr-2 h-5 w-5" />
                      Generate Now
                    </>
                  )}
                </Button>
              </CardContent>
            </Card>

            {/* Output Gallery */}
            <Card>
              <CardHeader>
                <CardTitle>Output Gallery</CardTitle>
                <CardDescription>Your ultra-fast AI creations appear here instantly</CardDescription>
              </CardHeader>
              <CardContent>
                {generatedImageUrl ? (
                  <div className="space-y-4">
                    <img
                      src={generatedImageUrl}
                      alt="Generated"
                      className="w-full h-[400px] object-contain bg-muted/30 rounded-lg"
                    />
                    {generatedText ? <p className="text-sm text-muted-foreground whitespace-pre-wrap">{generatedText}</p> : null}
                  </div>
                ) : (
                  <div className="flex flex-col items-center justify-center h-[400px] bg-muted/30 rounded-lg">
                    <div className="text-center space-y-4 p-8">
                      <div className="text-6xl">🍌</div>
                      <p className="text-lg font-medium">{isGenerating ? "Generating..." : "Ready for instant generation"}</p>
                      <p className="text-sm text-muted-foreground">
                        {isGenerating ? "Please wait while the model edits your image" : "Upload an image, enter a prompt, then click Generate Now"}
                      </p>
                    </div>
                  </div>
                )}
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </section>
  )
}
