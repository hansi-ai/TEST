"use client"

import { useEffect, useState } from "react"
import { useRouter } from "next/navigation"
import { AdminHeader } from "@/components/admin/admin-header"
import { AdminSidebar } from "@/components/admin/admin-sidebar"
import { Card, CardContent } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Search, Eye, CheckCircle, XCircle, Loader2 } from "lucide-react"
import { PrescriptionDetailsModal } from "@/components/admin/prescription-details-modal"
import { useAdminAuth } from "@/hooks/use-admin-auth"
import { useToast } from "@/hooks/use-toast"

interface Prescription {
  id: string
  imageUrl: string
  status: "PENDING" | "APPROVED" | "REJECTED"
  notes?: string
  createdAt: string
  updatedAt: string
  user: {
    id: string
    name: string | null
    email: string
    phone: string | null
    address: string | null
    birthday: string | null
  }
}

export default function PrescriptionsManagementPage() {
  const router = useRouter()
  const { isAuthenticated, isLoading, getAccessToken } = useAdminAuth()
  const { toast } = useToast()
  const [searchTerm, setSearchTerm] = useState("")
  const [modalOpen, setModalOpen] = useState(false)
  const [selectedPrescription, setSelectedPrescription] = useState<Prescription | null>(null)
  const [prescriptions, setPrescriptions] = useState<Prescription[]>([])
  const [loading, setLoading] = useState(true)
  const [updatingId, setUpdatingId] = useState<string | null>(null)

  useEffect(() => {
    if (!isLoading && !isAuthenticated) {
      router.push("/admin/login")
    }
  }, [isLoading, isAuthenticated, router])

  useEffect(() => {
    if (isAuthenticated) {
      fetchPrescriptions()
    }
  }, [isAuthenticated])

  const fetchPrescriptions = async () => {
    try {
      setLoading(true)
      const token = await getAccessToken()
      const response = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/prescriptions`, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      })

      if (!response.ok) {
        throw new Error("Failed to fetch prescriptions")
      }

      const data = await response.json()
      setPrescriptions(data)
    } catch (error) {
      console.error("Error fetching prescriptions:", error)
      toast({
        title: "Error",
        description: "Failed to load prescriptions",
        variant: "destructive",
      })
    } finally {
      setLoading(false)
    }
  }

  const updatePrescriptionStatus = async (id: string, status: "APPROVED" | "REJECTED") => {
    try {
      setUpdatingId(id)
      const token = await getAccessToken()
      const response = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/prescriptions/${id}/status`, {
        method: "PATCH",
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ status }),
      })

      if (!response.ok) {
        throw new Error("Failed to update prescription")
      }

      toast({
        title: "Success",
        description: `Prescription ${status.toLowerCase()} successfully`,
      })

      // Refresh prescriptions
      await fetchPrescriptions()
    } catch (error) {
      console.error("Error updating prescription:", error)
      toast({
        title: "Error",
        description: "Failed to update prescription status",
        variant: "destructive",
      })
    } finally {
      setUpdatingId(null)
    }
  }

  const filteredPrescriptions = prescriptions.filter((prescription) => {
    const searchLower = searchTerm.toLowerCase()
    return (
      prescription.user.name?.toLowerCase().includes(searchLower) ||
      prescription.user.email.toLowerCase().includes(searchLower) ||
      prescription.id.toLowerCase().includes(searchLower)
    )
  })

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString("en-US", {
      year: "numeric",
      month: "short",
      day: "numeric",
    })
  }

  const getStatusColor = (status: string) => {
    switch (status) {
      case "PENDING":
        return "bg-yellow-100 text-yellow-800"
      case "APPROVED":
        return "bg-green-100 text-green-800"
      case "REJECTED":
        return "bg-red-100 text-red-800"
      default:
        return "bg-gray-100 text-gray-800"
    }
  }

  return (
    <div className="flex h-screen bg-gray-100">
      <AdminSidebar />
      <div className="flex-1 flex flex-col overflow-hidden">
        <AdminHeader />
        <main className="flex-1 overflow-y-auto p-6">
          <div className="mb-6">
            <h1 className="text-3xl font-bold">Prescription Management</h1>
            <p className="text-gray-600">Review and process prescription uploads</p>
          </div>

          <Card className="mb-6">
            <CardContent className="pt-6">
              <div className="flex items-center gap-4">
                <div className="relative flex-1">
                  <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-gray-400" />
                  <Input
                    placeholder="Search by name, email, or ID..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="pl-10"
                  />
                </div>
                <Button variant="outline" onClick={fetchPrescriptions} disabled={loading}>
                  {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : "Refresh"}
                </Button>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-0">
              {loading ? (
                <div className="flex items-center justify-center py-12">
                  <Loader2 className="h-8 w-8 animate-spin text-gray-400" />
                </div>
              ) : filteredPrescriptions.length === 0 ? (
                <div className="text-center py-12">
                  <p className="text-gray-500">No prescriptions found</p>
                </div>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full">
                    <thead className="bg-gray-50 border-b">
                      <tr>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                          Prescription ID
                        </th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Patient</th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Email</th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                          Upload Date
                        </th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Status</th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Actions</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y">
                      {filteredPrescriptions.map((prescription) => (
                        <tr key={prescription.id} className="hover:bg-gray-50">
                          <td className="px-6 py-4">
                            <p className="font-medium font-mono text-sm">{prescription.id.substring(0, 8)}...</p>
                          </td>
                          <td className="px-6 py-4">
                            <p className="font-medium">{prescription.user.name || "N/A"}</p>
                          </td>
                          <td className="px-6 py-4 text-sm">{prescription.user.email}</td>
                          <td className="px-6 py-4 text-sm">{formatDate(prescription.createdAt)}</td>
                          <td className="px-6 py-4">
                            <span className={`inline-flex px-2 py-1 text-xs rounded-full ${getStatusColor(prescription.status)}`}>
                              {prescription.status}
                            </span>
                          </td>
                          <td className="px-6 py-4">
                            <div className="flex items-center gap-2">
                              <Button
                                variant="ghost"
                                size="icon"
                                onClick={() => {
                                  setSelectedPrescription(prescription)
                                  setModalOpen(true)
                                }}
                                title="View Details"
                              >
                                <Eye className="h-4 w-4" />
                              </Button>
                              {prescription.status === "PENDING" && (
                                <>
                                  <Button
                                    variant="ghost"
                                    size="icon"
                                    className="text-green-600 hover:text-green-700"
                                    onClick={() => updatePrescriptionStatus(prescription.id, "APPROVED")}
                                    disabled={updatingId === prescription.id}
                                    title="Approve"
                                  >
                                    {updatingId === prescription.id ? (
                                      <Loader2 className="h-4 w-4 animate-spin" />
                                    ) : (
                                      <CheckCircle className="h-4 w-4" />
                                    )}
                                  </Button>
                                  <Button
                                    variant="ghost"
                                    size="icon"
                                    className="text-red-600 hover:text-red-700"
                                    onClick={() => updatePrescriptionStatus(prescription.id, "REJECTED")}
                                    disabled={updatingId === prescription.id}
                                    title="Reject"
                                  >
                                    {updatingId === prescription.id ? (
                                      <Loader2 className="h-4 w-4 animate-spin" />
                                    ) : (
                                      <XCircle className="h-4 w-4" />
                                    )}
                                  </Button>
                                </>
                              )}
                            </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </CardContent>
          </Card>
        </main>
      </div>

      <PrescriptionDetailsModal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        prescription={selectedPrescription}
      />
    </div>
  )
}
