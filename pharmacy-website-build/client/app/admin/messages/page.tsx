"use client"

import { useEffect, useState } from "react"
import { useRouter } from "next/navigation"
import { AdminHeader } from "@/components/admin/admin-header"
import { AdminSidebar } from "@/components/admin/admin-sidebar"
import { Card, CardContent } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import { Search, Trash2, Reply } from "lucide-react"
import { useAdminAuth } from "@/hooks/use-admin-auth"
import { useToast } from "@/hooks/use-toast"

interface Message {
  id: string
  name: string
  email: string
  subject: string
  message: string
  status: "UNREAD" | "READ" | "REPLIED"
  reply?: string
  createdAt: string
  updatedAt: string
}

export default function MessagesManagementPage() {
  const router = useRouter()
  const { isAuthenticated, isLoading, getAccessToken } = useAdminAuth()
  const { toast } = useToast()
  const [searchTerm, setSearchTerm] = useState("")
  const [selectedMessage, setSelectedMessage] = useState<Message | null>(null)
  const [messages, setMessages] = useState<Message[]>([])
  const [loading, setLoading] = useState(true)
  const [replyText, setReplyText] = useState("")
  const [isSending, setIsSending] = useState(false)

  useEffect(() => {
    if (!isLoading && !isAuthenticated) {
      router.push("/admin/login")
    }
  }, [isLoading, isAuthenticated, router])

  useEffect(() => {
    if (isAuthenticated) {
      fetchMessages()
    }
  }, [isAuthenticated])

  const fetchMessages = async () => {
    try {
      setLoading(true)
      const token = await getAccessToken()
      const response = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/messages`, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      })

      if (!response.ok) {
        throw new Error("Failed to fetch messages")
      }

      const data = await response.json()
      setMessages(data)
    } catch (error) {
      console.error("Error fetching messages:", error)
      toast({
        title: "Error",
        description: "Failed to load messages",
        variant: "destructive",
      })
    } finally {
      setLoading(false)
    }
  }

  const handleSelectMessage = async (message: Message) => {
    setSelectedMessage(message)
    setReplyText(message.reply || "")

    if (message.status === "UNREAD") {
      try {
        const token = await getAccessToken()
        await fetch(`${process.env.NEXT_PUBLIC_API_URL}/messages/${message.id}/status`, {
          method: "PATCH",
          headers: {
            Authorization: `Bearer ${token}`,
            "Content-Type": "application/json",
          },
          body: JSON.stringify({ status: "READ" }),
        })
        fetchMessages()
      } catch (error) {
        console.error("Error updating message status:", error)
      }
    }
  }

  const handleSendReply = async () => {
    if (!selectedMessage || !replyText.trim()) return

    setIsSending(true)
    try {
      const token = await getAccessToken()
      const response = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/messages/${selectedMessage.id}/reply`, {
        method: "PATCH",
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ reply: replyText }),
      })

      if (!response.ok) {
        throw new Error("Failed to send reply")
      }

      toast({
        title: "Reply sent",
        description: "Your reply has been sent successfully.",
      })

      setReplyText("")
      await fetchMessages()
    } catch (error) {
      console.error("Error sending reply:", error)
      toast({
        title: "Error",
        description: "Failed to send reply",
        variant: "destructive",
      })
    } finally {
      setIsSending(false)
    }
  }

  const handleDeleteMessage = async (id: string) => {
    try {
      const token = await getAccessToken()
      const response = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/messages/${id}`, {
        method: "DELETE",
        headers: {
          Authorization: `Bearer ${token}`,
        },
      })

      if (!response.ok) {
        throw new Error("Failed to delete message")
      }

      toast({
        title: "Message deleted",
        description: "The message has been deleted successfully.",
      })

      setSelectedMessage(null)
      await fetchMessages()
    } catch (error) {
      console.error("Error deleting message:", error)
      toast({
        title: "Error",
        description: "Failed to delete message",
        variant: "destructive",
      })
    }
  }

  const filteredMessages = messages.filter(
    (message) =>
      message.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      message.email.toLowerCase().includes(searchTerm.toLowerCase()) ||
      message.subject.toLowerCase().includes(searchTerm.toLowerCase())
  )

  return (
    <div className="flex h-screen bg-gray-100">
      <AdminSidebar />
      <div className="flex-1 flex flex-col overflow-hidden">
        <AdminHeader />
        <main className="flex-1 overflow-y-auto p-6">
          <div className="mb-6">
            <h1 className="text-3xl font-bold">Contact Messages</h1>
            <p className="text-gray-600">Manage customer inquiries and messages</p>
          </div>

          <div className="grid md:grid-cols-2 gap-6">
            <div>
              <Card className="mb-6">
                <CardContent className="pt-6">
                  <div className="relative">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-gray-400" />
                    <Input
                      placeholder="Search messages..."
                      value={searchTerm}
                      onChange={(e) => setSearchTerm(e.target.value)}
                      className="pl-10"
                    />
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardContent className="p-0">
                  <div className="divide-y max-h-[600px] overflow-y-auto">
                    {loading ? (
                      <div className="p-12 text-center text-gray-500">Loading messages...</div>
                    ) : filteredMessages.length === 0 ? (
                      <div className="p-12 text-center text-gray-500">No messages found</div>
                    ) : (
                      filteredMessages.map((message) => (
                        <div
                          key={message.id}
                          className={`p-4 cursor-pointer hover:bg-gray-50 ${
                            selectedMessage?.id === message.id ? "bg-blue-50" : ""
                          } ${message.status === "UNREAD" ? "bg-blue-50/30" : ""}`}
                          onClick={() => handleSelectMessage(message)}
                        >
                          <div className="flex items-start justify-between mb-2">
                            <div>
                              <p className="font-medium">{message.name}</p>
                              <p className="text-sm text-gray-600">{message.email}</p>
                            </div>
                            <span
                              className={`text-xs px-2 py-1 rounded-full ${
                                message.status === "UNREAD"
                                  ? "bg-blue-100 text-blue-800"
                                  : message.status === "REPLIED"
                                    ? "bg-green-100 text-green-800"
                                    : "bg-gray-100 text-gray-800"
                              }`}
                            >
                              {message.status}
                            </span>
                          </div>
                          <p className="font-medium text-sm mb-1">{message.subject}</p>
                          <p className="text-sm text-gray-600 line-clamp-2">{message.message}</p>
                          <p className="text-xs text-gray-400 mt-2">{new Date(message.createdAt).toLocaleDateString()}</p>
                        </div>
                      ))
                    )}
                  </div>
                </CardContent>
              </Card>
            </div>

            <div>
              {selectedMessage ? (
                <Card>
                  <CardContent className="pt-6">
                    <div className="mb-6">
                      <div className="flex items-start justify-between mb-4">
                        <div>
                          <h3 className="text-xl font-bold">{selectedMessage.subject}</h3>
                          <p className="text-sm text-gray-600">From: {selectedMessage.email}</p>
                        </div>
                        <Button 
                          variant="ghost" 
                          size="icon" 
                          className="text-red-600"
                          onClick={() => selectedMessage && handleDeleteMessage(selectedMessage.id)}
                        >
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </div>
                      <div className="bg-gray-50 p-4 rounded-lg">
                        <p className="text-sm">{selectedMessage.message}</p>
                      </div>
                    </div>

                    <div className="border-t pt-6">
                      <h4 className="font-semibold mb-3">Reply</h4>
                      <Textarea 
                        placeholder="Type your reply..." 
                        rows={6} 
                        className="mb-3" 
                        value={replyText}
                        onChange={(e) => setReplyText(e.target.value)}
                        disabled={selectedMessage?.status === "REPLIED"}
                      />
                      <Button 
                        className="w-full bg-[oklch(0.65_0.12_185)] hover:bg-[oklch(0.55_0.14_185)]"
                        onClick={handleSendReply}
                        disabled={!replyText.trim() || isSending || selectedMessage?.status === "REPLIED"}
                      >
                        <Reply className="h-4 w-4 mr-2" />
                        {isSending ? "Sending..." : selectedMessage?.status === "REPLIED" ? "Already Replied" : "Send Reply"}
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              ) : (
                <Card>
                  <CardContent className="pt-6">
                    <div className="text-center py-12 text-gray-500">Select a message to view and reply</div>
                  </CardContent>
                </Card>
              )}
            </div>
          </div>
        </main>
      </div>
    </div>
  )
}
