"use client"

import { Header } from "@/components/header"
import { Footer } from "@/components/footer"
import { WhatsAppButton } from "@/components/whatsapp-button"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import { Card, CardContent } from "@/components/ui/card"
import { MapPin, Phone, Mail, Send, Facebook, Twitter, Instagram, Upload, Star } from "lucide-react"
import Image from "next/image"
import { useToast } from "@/hooks/use-toast"
import { useState } from "react"

export default function ContactPage() {
  const { toast } = useToast()
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    subject: "",
    message: "",
  })
  const [reviewData, setReviewData] = useState({
    name: "",
    email: "",
    rating: 5,
    comment: "",
  })
  const [reviewImage, setReviewImage] = useState<File | null>(null)
  const [isSubmittingReview, setIsSubmittingReview] = useState(false)

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setIsSubmitting(true)

    try {
      const response = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/messages`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(formData),
      })

      if (!response.ok) {
        throw new Error("Failed to send message")
      }

      toast({
        title: "Message sent!",
        description: "We'll get back to you as soon as possible.",
        duration: 3000,
      })

      setFormData({ name: "", email: "", subject: "", message: "" })
    } catch (error) {
      toast({
        title: "Failed to send message",
        description: "Please try again later.",
        variant: "destructive",
        duration: 3000,
      })
    } finally {
      setIsSubmitting(false)
    }
  }

  const handleReviewSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setIsSubmittingReview(true)

    try {
      const formDataToSend = new FormData()
      formDataToSend.append("name", reviewData.name)
      formDataToSend.append("email", reviewData.email)
      formDataToSend.append("rating", reviewData.rating.toString())
      formDataToSend.append("comment", reviewData.comment)
      if (reviewImage) {
        formDataToSend.append("image", reviewImage)
      }

      const response = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/reviews`, {
        method: "POST",
        body: formDataToSend,
      })

      if (!response.ok) {
        throw new Error("Failed to submit review")
      }

      toast({
        title: "Review submitted!",
        description: "Thank you for your feedback. Your review is pending approval.",
        duration: 3000,
      })

      setReviewData({ name: "", email: "", rating: 5, comment: "" })
      setReviewImage(null)
    } catch (error) {
      toast({
        title: "Failed to submit review",
        description: "Please try again later.",
        variant: "destructive",
        duration: 3000,
      })
    } finally {
      setIsSubmittingReview(false)
    }
  }
  return (
    <div className="min-h-screen">
      <Header />

      <section className="py-16 bg-gray-50">
        <div className="container mx-auto px-4">
          <div className="text-center mb-12">
            <h1 className="text-4xl md:text-5xl font-bold mb-4 text-balance">Get In Touch</h1>
            <p className="text-gray-600 max-w-2xl mx-auto">
              Have questions or need assistance? Our team is here to help you with your healthcare needs.
            </p>
          </div>

          <div className="grid lg:grid-cols-2 gap-8 mb-12">
            <Card>
              <CardContent className="pt-8">
                <Image
                  src="/images/logo.png"
                  alt="Kandy Pharmacy Logo"
                  width={150}
                  height={60}
                  className="h-12 w-auto mb-4"
                />
                <p className="text-gray-600 mb-6">
                  Providing quality healthcare services to communities since 2010. Your health is our priority.
                </p>

                <div className="space-y-4 mb-6">
                  <div className="flex items-start gap-3">
                    <div className="bg-[oklch(0.85_0.08_185)] p-2 rounded">
                      <MapPin className="h-5 w-5 text-[oklch(0.55_0.14_185)]" />
                    </div>
                    <div>
                      <p className="font-semibold mb-1">Address</p>
                      <p className="text-sm text-gray-600">25 Kandy Rd, Kadawatha, Sri Lanka</p>
                    </div>
                  </div>

                  <div className="flex items-start gap-3">
                    <div className="bg-[oklch(0.85_0.08_185)] p-2 rounded">
                      <Phone className="h-5 w-5 text-[oklch(0.55_0.14_185)]" />
                    </div>
                    <div>
                      <p className="font-semibold mb-1">Phone</p>
                      <p className="text-sm text-gray-600">0112 902 202</p>
                    </div>
                  </div>

                  <div className="flex items-start gap-3">
                    <div className="bg-[oklch(0.85_0.08_185)] p-2 rounded">
                      <Mail className="h-5 w-5 text-[oklch(0.55_0.14_185)]" />
                    </div>
                    <div>
                      <p className="font-semibold mb-1">Email</p>
                      <p className="text-sm text-gray-600">info@kandypharmacy.com</p>
                    </div>
                  </div>
                </div>

                <div>
                  <p className="font-semibold mb-3">Follow Us</p>
                  <div className="flex gap-3">
                    <a
                      href="#"
                      className="bg-[oklch(0.85_0.08_185)] p-2 rounded hover:bg-[oklch(0.75_0.10_185)] transition-colors"
                    >
                      <Facebook className="h-5 w-5 text-[oklch(0.55_0.14_185)]" />
                    </a>
                    <a
                      href="#"
                      className="bg-[oklch(0.85_0.08_185)] p-2 rounded hover:bg-[oklch(0.75_0.10_185)] transition-colors"
                    >
                      <Twitter className="h-5 w-5 text-[oklch(0.55_0.14_185)]" />
                    </a>
                    <a
                      href="#"
                      className="bg-[oklch(0.85_0.08_185)] p-2 rounded hover:bg-[oklch(0.75_0.10_185)] transition-colors"
                    >
                      <Instagram className="h-5 w-5 text-[oklch(0.55_0.14_185)]" />
                    </a>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardContent className="pt-8">
                <h2 className="text-2xl font-bold mb-6">Send us a Message</h2>
                <form onSubmit={handleSubmit} className="space-y-4">
                  <div className="grid md:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm font-medium mb-2">Full Name</label>
                      <Input 
                        placeholder="Your name" 
                        value={formData.name}
                        onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                        required
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium mb-2">Email Address</label>
                      <Input 
                        type="email" 
                        placeholder="your@email.com" 
                        value={formData.email}
                        onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                        required
                      />
                    </div>
                  </div>
                  <div>
                    <label className="block text-sm font-medium mb-2">Subject</label>
                    <Input 
                      placeholder="How can we help you?" 
                      value={formData.subject}
                      onChange={(e) => setFormData({ ...formData, subject: e.target.value })}
                      required
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium mb-2">Message</label>
                    <Textarea 
                      placeholder="Type your message here..." 
                      className="min-h-[150px]" 
                      value={formData.message}
                      onChange={(e) => setFormData({ ...formData, message: e.target.value })}
                      required
                    />
                  </div>
                  <Button 
                    type="submit"
                    className="w-full bg-[oklch(0.65_0.12_185)] hover:bg-[oklch(0.55_0.14_185)] text-white"
                    disabled={isSubmitting}
                  >
                    <Send className="mr-2 h-4 w-4" />
                    {isSubmitting ? "Sending..." : "Send Message"}
                  </Button>
                </form>
              </CardContent>
            </Card>
          </div>

          <Card>
            <CardContent className="pt-8">
              <h2 className="text-2xl font-bold mb-6">Add a Review</h2>
              <form onSubmit={handleReviewSubmit} className="space-y-4">
                <div className="grid md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium mb-2">Your Name</label>
                    <Input 
                      placeholder="John Doe" 
                      value={reviewData.name}
                      onChange={(e) => setReviewData({ ...reviewData, name: e.target.value })}
                      required
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium mb-2">Your Email</label>
                    <Input 
                      type="email" 
                      placeholder="your@email.com" 
                      value={reviewData.email}
                      onChange={(e) => setReviewData({ ...reviewData, email: e.target.value })}
                      required
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium mb-2">Rating</label>
                  <div className="flex gap-2">
                    {[1, 2, 3, 4, 5].map((rating) => (
                      <button 
                        key={rating} 
                        type="button" 
                        className="hover:scale-110 transition-transform"
                        onClick={() => setReviewData({ ...reviewData, rating })}
                      >
                        <Star className={`h-8 w-8 ${rating <= reviewData.rating ? 'fill-yellow-400 text-yellow-400' : 'text-gray-300'}`} />
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium mb-2">Your Review</label>
                  <Textarea 
                    placeholder="Share your experience with us..." 
                    className="min-h-[120px]" 
                    value={reviewData.comment}
                    onChange={(e) => setReviewData({ ...reviewData, comment: e.target.value })}
                    required
                  />
                </div>



                <Button 
                  type="submit"
                  className="w-full bg-[oklch(0.65_0.12_185)] hover:bg-[oklch(0.55_0.14_185)] text-white"
                  disabled={isSubmittingReview}
                >
                  {isSubmittingReview ? "Submitting..." : "Submit Review"}
                </Button>
              </form>
            </CardContent>
          </Card>
        </div>
      </section>

      <Footer />
      <WhatsAppButton />
    </div>
  )
}
