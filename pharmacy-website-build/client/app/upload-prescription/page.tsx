"use client"

import { useState, useRef } from "react"
import { useRouter } from "next/navigation"
import { Header } from "@/components/header"
import { Footer } from "@/components/footer"
import { WhatsAppButton } from "@/components/whatsapp-button"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { Upload, Camera, ImageIcon, FileText, CheckCircle, X, Loader2 } from "lucide-react"
import { useAuth } from "@/hooks/use-auth"
import { useToast } from "@/hooks/use-toast"

export default function UploadPrescriptionPage() {
  const router = useRouter()
  const { user, getAccessToken } = useAuth()
  const { toast } = useToast()
  const fileInputRef = useRef<HTMLInputElement>(null)
  const [selectedFile, setSelectedFile] = useState<File | null>(null)
  const [previewUrl, setPreviewUrl] = useState<string | null>(null)
  const [notes, setNotes] = useState("")
  const [isUploading, setIsUploading] = useState(false)

  const handleFileSelect = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0]
    if (file) {
      validateAndSetFile(file)
    }
  }

  const validateAndSetFile = (file: File) => {
    // Validate file type
    const validTypes = ["image/jpeg", "image/png", "image/jpg"]
    if (!validTypes.includes(file.type)) {
      toast({
        title: "Invalid file type",
        description: "Please upload a JPG or PNG image file",
        variant: "destructive",
      })
      return
    }

    // Validate file size (10MB max)
    const maxSize = 10 * 1024 * 1024
    if (file.size > maxSize) {
      toast({
        title: "File too large",
        description: "File size must be less than 10MB",
        variant: "destructive",
      })
      return
    }

    setSelectedFile(file)

    // Create preview for images
    if (file.type.startsWith("image/")) {
      const reader = new FileReader()
      reader.onloadend = () => {
        setPreviewUrl(reader.result as string)
      }
      reader.readAsDataURL(file)
    } else {
      setPreviewUrl(null)
    }
  }

  const handleDrop = (event: React.DragEvent<HTMLDivElement>) => {
    event.preventDefault()
    const file = event.dataTransfer.files?.[0]
    if (file) {
      validateAndSetFile(file)
    }
  }

  const handleDragOver = (event: React.DragEvent<HTMLDivElement>) => {
    event.preventDefault()
  }

  const handleRemoveFile = () => {
    setSelectedFile(null)
    setPreviewUrl(null)
    if (fileInputRef.current) {
      fileInputRef.current.value = ""
    }
  }

  const handleUpload = async () => {
    if (!selectedFile) {
      toast({
        title: "No file selected",
        description: "Please select a prescription file to upload",
        variant: "destructive",
      })
      return
    }

    if (!user) {
      toast({
        title: "Authentication required",
        description: "Please login to upload a prescription",
        variant: "destructive",
      })
      router.push("/")
      return
    }

    try {
      setIsUploading(true)

      const formData = new FormData()
      formData.append("file", selectedFile)
      if (notes) {
        formData.append("notes", notes)
      }

      console.log("Getting access token...")
      const token = await getAccessToken()
      console.log("Token obtained, uploading to:", `${process.env.NEXT_PUBLIC_API_URL}/prescriptions`)

      const response = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/prescriptions`, {
        method: "POST",
        headers: {
          Authorization: `Bearer ${token}`,
        },
        body: formData,
      })

      console.log("Response status:", response.status)

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}))
        console.error("Upload failed:", errorData)
        throw new Error(errorData.message || `Upload failed with status ${response.status}`)
      }

      const result = await response.json()
      console.log("Upload successful:", result)

      toast({
        title: "Success!",
        description: "Your prescription has been uploaded successfully. We'll review it shortly.",
      })

      // Reset form
      setSelectedFile(null)
      setPreviewUrl(null)
      setNotes("")
      if (fileInputRef.current) {
        fileInputRef.current.value = ""
      }

      // Redirect after a short delay
      setTimeout(() => {
        router.push("/")
      }, 2000)
    } catch (error: any) {
      console.error("Upload error:", error)
      toast({
        title: "Upload failed",
        description: error.message || "There was an error uploading your prescription. Please try again.",
        variant: "destructive",
      })
    } finally {
      setIsUploading(false)
    }
  }
  return (
    <div className="min-h-screen">
      <Header />

      <section className="py-16 bg-gray-50 min-h-[calc(100vh-200px)]">
        <div className="container mx-auto px-4 max-w-4xl">
          <div className="text-center mb-12">
            <h1 className="text-4xl md:text-5xl font-bold mb-4 text-balance">Upload Your Prescription</h1>
            <p className="text-gray-600 max-w-2xl mx-auto">
              Upload a valid prescription and our licensed pharmacists will handle the rest.
            </p>
          </div>

          <Card>
            <CardContent className="pt-8">
              <h2 className="text-2xl font-bold mb-6">Prescription Upload</h2>

              <input
                ref={fileInputRef}
                type="file"
                accept="image/jpeg,image/png,image/jpg"
                onChange={handleFileSelect}
                className="hidden"
              />

              {!selectedFile ? (
                <div
                  className="border-2 border-dashed border-[oklch(0.65_0.12_185)] rounded-lg p-12 text-center mb-6 bg-[oklch(0.85_0.08_185)]/30 hover:bg-[oklch(0.85_0.08_185)]/50 transition-colors cursor-pointer"
                  onClick={() => fileInputRef.current?.click()}
                  onDrop={handleDrop}
                  onDragOver={handleDragOver}
                >
                  <Upload className="h-16 w-16 mx-auto mb-4 text-[oklch(0.55_0.14_185)]" />
                  <h3 className="text-xl font-semibold mb-2">Drag & Drop your prescription here</h3>
                  <p className="text-gray-600 mb-4">or click to browse from your device</p>
                  <p className="text-sm text-gray-500">Supports: JPG, PNG (Max size: 10MB)</p>

                  <div className="flex justify-center gap-4 mt-6">
                    <Button
                      variant="outline"
                      className="gap-2 bg-transparent"
                      onClick={(e) => {
                        e.stopPropagation()
                        fileInputRef.current?.click()
                      }}
                    >
                      <FileText className="h-5 w-5" />
                      Choose File
                    </Button>
                  </div>
                </div>
              ) : (
                <div className="border-2 border-[oklch(0.65_0.12_185)] rounded-lg p-6 mb-6 bg-white">
                  <div className="flex items-start justify-between mb-4">
                    <div className="flex items-center gap-4 flex-1">
                      {previewUrl ? (
                        <img
                          src={previewUrl}
                          alt="Prescription preview"
                          className="w-24 h-24 object-cover rounded"
                        />
                      ) : (
                        <div className="w-24 h-24 bg-gray-100 rounded flex items-center justify-center">
                          <FileText className="h-12 w-12 text-gray-400" />
                        </div>
                      )}
                      <div>
                        <p className="font-medium">{selectedFile.name}</p>
                        <p className="text-sm text-gray-500">
                          {(selectedFile.size / 1024 / 1024).toFixed(2)} MB
                        </p>
                      </div>
                    </div>
                    <Button
                      variant="ghost"
                      size="icon"
                      onClick={handleRemoveFile}
                      disabled={isUploading}
                    >
                      <X className="h-4 w-4" />
                    </Button>
                  </div>

                  <div>
                    <label className="block text-sm font-medium mb-2">Additional Notes (Optional)</label>
                    <textarea
                      value={notes}
                      onChange={(e) => setNotes(e.target.value)}
                      placeholder="Add any additional information about your prescription..."
                      className="w-full p-3 border rounded-lg resize-none"
                      rows={3}
                      disabled={isUploading}
                    />
                  </div>
                </div>
              )}

              <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 mb-6">
                <h3 className="font-semibold text-blue-900 mb-2 flex items-center gap-2">
                  <CheckCircle className="h-5 w-5" />
                  Prescription Guidelines
                </h3>
                <ul className="space-y-2 text-sm text-blue-800">
                  <li className="flex items-start gap-2">
                    <CheckCircle className="h-4 w-4 mt-0.5 flex-shrink-0" />
                    <span>Prescription must be clear and readable</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <CheckCircle className="h-4 w-4 mt-0.5 flex-shrink-0" />
                    <span>Doctor's signature and date must be visible</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <CheckCircle className="h-4 w-4 mt-0.5 flex-shrink-0" />
                    <span>Prescription should be less than 6 months old</span>
                  </li>
                </ul>
              </div>

              <Button
                className="w-full bg-[oklch(0.65_0.12_185)] hover:bg-[oklch(0.55_0.14_185)] text-white h-12"
                onClick={handleUpload}
                disabled={!selectedFile || isUploading}
              >
                {isUploading ? (
                  <>
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    Uploading...
                  </>
                ) : (
                  "Upload & Continue"
                )}
              </Button>
            </CardContent>
          </Card>
        </div>
      </section>

      <Footer />
      <WhatsAppButton />
    </div>
  )
}
