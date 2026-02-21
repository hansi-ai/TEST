"use client"

import { useEffect, useState } from "react"
import { useRouter } from "next/navigation"
import { AdminHeader } from "@/components/admin/admin-header"
import { AdminSidebar } from "@/components/admin/admin-sidebar"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { DollarSign, TrendingUp, ShoppingCart, Package, Loader2, FileSpreadsheet, FileText } from "lucide-react"
import { useAdminAuth } from "@/hooks/use-admin-auth"
import { api } from "@/lib/api"
import { useToast } from "@/hooks/use-toast"

export default function SalesManagementPage() {
  const router = useRouter()
  const { isAuthenticated, isLoading: authLoading, getAccessToken } = useAdminAuth()
  const { toast } = useToast()
  const [salesStats, setSalesStats] = useState<any>(null)
  const [topProducts, setTopProducts] = useState<any[]>([])
  const [recentSales, setRecentSales] = useState<any[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [isExporting, setIsExporting] = useState(false)
  const [isGenerating, setIsGenerating] = useState(false)

  useEffect(() => {
    if (!authLoading && !isAuthenticated) {
      router.push("/admin/login")
    }
  }, [authLoading, isAuthenticated, router])

  useEffect(() => {
    const fetchData = async () => {
      try {
        const token = await getAccessToken()
        if (!token) return

        const [stats, products, sales] = await Promise.all([
          api.getSalesStats(token),
          api.getTopProducts(token),
          api.getRecentSales(token),
        ])

        setSalesStats(stats)
        setTopProducts(products)
        setRecentSales(sales)
      } catch (error) {
        console.error("Failed to fetch sales data:", error)
      } finally {
        setIsLoading(false)
      }
    }

    if (isAuthenticated && !authLoading) {
      fetchData()
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isAuthenticated, authLoading])

  const exportToExcel = () => {
    try {
      setIsExporting(true)
      
      // Prepare data for export
      const exportData = []
      
      // Add header
      exportData.push(['Kandy Pharmacy - Sales Report'])
      exportData.push(['Generated on:', new Date().toLocaleString()])
      exportData.push([]) // Empty row
      
      // Add summary statistics
      exportData.push(['Summary Statistics'])
      exportData.push(['Total Revenue', `Rs. ${salesStats?.totalRevenue?.toLocaleString() || 0}`])
      exportData.push(['Total Orders', salesStats?.totalOrders?.toLocaleString() || 0])
      exportData.push(['Products Sold', salesStats?.totalProductsSold?.toLocaleString() || 0])
      exportData.push(['Average Order Value', `Rs. ${salesStats?.totalOrders > 0 ? Math.round(salesStats.totalRevenue / salesStats.totalOrders).toLocaleString() : 0}`])
      exportData.push([]) // Empty row
      
      // Add top products
      exportData.push(['Top Selling Products'])
      exportData.push(['Rank', 'Product Name', 'Units Sold', 'Revenue (Rs.)'])
      topProducts.forEach((product, index) => {
        exportData.push([index + 1, product.name, product.sales, product.revenue])
      })
      exportData.push([]) // Empty row
      
      // Add recent sales
      exportData.push(['Recent Sales'])
      exportData.push(['Date', 'Orders', 'Revenue (Rs.)'])
      recentSales.forEach((sale) => {
        exportData.push([sale.date, sale.orders, sale.revenue])
      })
      
      // Convert to CSV
      const csvContent = exportData.map(row => row.join(',')).join('\n')
      
      // Create blob and download
      const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' })
      const link = document.createElement('a')
      const url = URL.createObjectURL(blob)
      link.setAttribute('href', url)
      link.setAttribute('download', `sales-report-${new Date().toISOString().split('T')[0]}.csv`)
      link.style.visibility = 'hidden'
      document.body.appendChild(link)
      link.click()
      document.body.removeChild(link)
      
      toast({
        title: "Export Successful",
        description: "Sales report has been exported to Excel format.",
      })
    } catch (error) {
      console.error('Export error:', error)
      toast({
        title: "Export Failed",
        description: "There was an error exporting the report.",
        variant: "destructive",
      })
    } finally {
      setIsExporting(false)
    }
  }

  const generatePDFReport = () => {
    try {
      setIsGenerating(true)
      
      // Create HTML content for PDF
      const htmlContent = `
        <!DOCTYPE html>
        <html>
        <head>
          <meta charset="utf-8">
          <title>Sales Report</title>
          <style>
            body {
              font-family: Arial, sans-serif;
              padding: 40px;
              color: #333;
            }
            .header {
              text-align: center;
              margin-bottom: 30px;
              border-bottom: 3px solid #3b82f6;
              padding-bottom: 20px;
            }
            .header h1 {
              color: #3b82f6;
              margin: 0;
              font-size: 32px;
            }
            .header p {
              color: #666;
              margin: 10px 0 0 0;
            }
            .stats-grid {
              display: grid;
              grid-template-columns: repeat(2, 1fr);
              gap: 20px;
              margin: 30px 0;
            }
            .stat-card {
              border: 1px solid #e5e7eb;
              border-radius: 8px;
              padding: 20px;
              background: #f9fafb;
            }
            .stat-card h3 {
              color: #6b7280;
              font-size: 14px;
              margin: 0 0 10px 0;
              font-weight: normal;
            }
            .stat-card p {
              color: #111827;
              font-size: 28px;
              font-weight: bold;
              margin: 0;
            }
            .section {
              margin: 30px 0;
            }
            .section h2 {
              color: #3b82f6;
              border-bottom: 2px solid #e5e7eb;
              padding-bottom: 10px;
              margin-bottom: 20px;
            }
            table {
              width: 100%;
              border-collapse: collapse;
              margin: 20px 0;
            }
            th {
              background: #3b82f6;
              color: white;
              padding: 12px;
              text-align: left;
              font-weight: 600;
            }
            td {
              padding: 12px;
              border-bottom: 1px solid #e5e7eb;
            }
            tr:hover {
              background: #f9fafb;
            }
            .footer {
              margin-top: 50px;
              text-align: center;
              color: #6b7280;
              font-size: 12px;
              border-top: 1px solid #e5e7eb;
              padding-top: 20px;
            }
          </style>
        </head>
        <body>
          <div class="header">
            <h1>Kandy Pharmacy</h1>
            <p>Sales Analytics Report</p>
            <p style="font-size: 14px;">Generated on ${new Date().toLocaleString()}</p>
          </div>
          
          <div class="stats-grid">
            <div class="stat-card">
              <h3>Total Revenue</h3>
              <p>Rs. ${salesStats?.totalRevenue?.toLocaleString() || 0}</p>
            </div>
            <div class="stat-card">
              <h3>Total Orders</h3>
              <p>${salesStats?.totalOrders?.toLocaleString() || 0}</p>
            </div>
            <div class="stat-card">
              <h3>Products Sold</h3>
              <p>${salesStats?.totalProductsSold?.toLocaleString() || 0}</p>
            </div>
            <div class="stat-card">
              <h3>Average Order Value</h3>
              <p>Rs. ${salesStats?.totalOrders > 0 ? Math.round(salesStats.totalRevenue / salesStats.totalOrders).toLocaleString() : 0}</p>
            </div>
          </div>
          
          <div class="section">
            <h2>Top Selling Products</h2>
            <table>
              <thead>
                <tr>
                  <th>Rank</th>
                  <th>Product Name</th>
                  <th>Units Sold</th>
                  <th>Revenue</th>
                </tr>
              </thead>
              <tbody>
                ${topProducts.map((product, index) => `
                  <tr>
                    <td><strong>${index + 1}</strong></td>
                    <td>${product.name}</td>
                    <td>${product.sales} units</td>
                    <td>Rs. ${product.revenue.toLocaleString()}</td>
                  </tr>
                `).join('')}
              </tbody>
            </table>
          </div>
          
          <div class="section">
            <h2>Recent Sales</h2>
            <table>
              <thead>
                <tr>
                  <th>Date</th>
                  <th>Number of Orders</th>
                  <th>Revenue</th>
                </tr>
              </thead>
              <tbody>
                ${recentSales.map(sale => `
                  <tr>
                    <td>${sale.date}</td>
                    <td>${sale.orders} orders</td>
                    <td>Rs. ${sale.revenue.toLocaleString()}</td>
                  </tr>
                `).join('')}
              </tbody>
            </table>
          </div>
          
          <div class="footer">
            <p>Kandy Pharmacy - 25 Kandy Rd, Kadawatha, Sri Lanka</p>
            <p>Phone: 0112 902 202 | Email: info@kandypharmacy.com</p>
          </div>
        </body>
        </html>
      `
      
      // Create blob and open in new window for printing/saving as PDF
      const blob = new Blob([htmlContent], { type: 'text/html' })
      const url = URL.createObjectURL(blob)
      const printWindow = window.open(url, '_blank')
      
      if (printWindow) {
        printWindow.onload = () => {
          setTimeout(() => {
            printWindow.print()
          }, 250)
        }
      }
      
      toast({
        title: "Report Generated",
        description: "PDF report opened in new window. Use Print > Save as PDF to download.",
      })
    } catch (error) {
      console.error('PDF generation error:', error)
      toast({
        title: "Generation Failed",
        description: "There was an error generating the PDF report.",
        variant: "destructive",
      })
    } finally {
      setIsGenerating(false)
    }
  }

  const stats = salesStats ? [
    {
      title: "Total Revenue",
      value: `Rs. ${salesStats.totalRevenue?.toLocaleString() || "0"}`,
      change: "",
      icon: DollarSign,
      color: "bg-green-500",
    },
    {
      title: "Total Orders",
      value: salesStats.totalOrders?.toLocaleString() || "0",
      change: "",
      icon: ShoppingCart,
      color: "bg-blue-500",
    },
    {
      title: "Products Sold",
      value: salesStats.totalProductsSold?.toLocaleString() || "0",
      change: "",
      icon: Package,
      color: "bg-purple-500",
    },
    {
      title: "Avg Order Value",
      value: `Rs. ${salesStats.totalOrders > 0 ? Math.round(salesStats.totalRevenue / salesStats.totalOrders).toLocaleString() : "0"}`,
      change: "",
      icon: TrendingUp,
      color: "bg-orange-500",
    },
  ] : []

  if (isLoading || authLoading) {
    return (
      <div className="flex h-screen bg-gray-100">
        <AdminSidebar />
        <div className="flex-1 flex flex-col overflow-hidden">
          <AdminHeader />
          <main className="flex-1 overflow-y-auto p-6 flex items-center justify-center">
            <Loader2 className="h-8 w-8 animate-spin text-gray-400" />
          </main>
        </div>
      </div>
    )
  }

  return (
    <div className="flex h-screen bg-gray-100">
      <AdminSidebar />
      <div className="flex-1 flex flex-col overflow-hidden">
        <AdminHeader />
        <main className="flex-1 overflow-y-auto p-6">
          <div className="mb-6 flex items-center justify-between">
            <div>
              <h1 className="text-3xl font-bold">Sales Analytics</h1>
              <p className="text-gray-600">Monitor your pharmacy's sales performance</p>
            </div>
            <div className="flex gap-2">
              <Button 
                variant="outline" 
                onClick={exportToExcel}
                disabled={isExporting || !salesStats}
              >
                {isExporting ? (
                  <>
                    <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                    Exporting...
                  </>
                ) : (
                  <>
                    <FileSpreadsheet className="h-4 w-4 mr-2" />
                    Export to Excel
                  </>
                )}
              </Button>
              <Button 
                className="bg-[oklch(0.65_0.12_185)] hover:bg-[oklch(0.55_0.14_185)]"
                onClick={generatePDFReport}
                disabled={isGenerating || !salesStats}
              >
                {isGenerating ? (
                  <>
                    <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                    Generating...
                  </>
                ) : (
                  <>
                    <FileText className="h-4 w-4 mr-2" />
                    Generate PDF
                  </>
                )}
              </Button>
            </div>
          </div>

          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6 mb-6">
            {stats.map((stat) => (
              <Card key={stat.title}>
                <CardContent className="pt-6">
                  <div className="flex items-center justify-between mb-4">
                    <div className={`${stat.color} p-3 rounded-lg`}>
                      <stat.icon className="h-6 w-6 text-white" />
                    </div>
                  </div>
                  <p className="text-sm text-gray-600">{stat.title}</p>
                  <p className="text-2xl font-bold mt-1">{stat.value}</p>
                  {stat.change && <p className="text-sm text-green-600 mt-2">{stat.change}</p>}
                </CardContent>
              </Card>
            ))}
          </div>

          <div className="grid md:grid-cols-2 gap-6">
            <Card>
              <CardHeader>
                <CardTitle>Top Selling Products</CardTitle>
              </CardHeader>
              <CardContent>
                {topProducts.length === 0 ? (
                  <p className="text-gray-500 text-center py-4">No sales data yet</p>
                ) : (
                  <div className="space-y-4">
                    {topProducts.map((product, index) => (
                      <div key={index} className="flex items-center justify-between">
                        <div className="flex items-center gap-3">
                          <div className="bg-[oklch(0.65_0.12_185)] text-white w-8 h-8 rounded-full flex items-center justify-center font-semibold text-sm">
                            {index + 1}
                          </div>
                          <div>
                            <p className="font-medium">{product.name}</p>
                            <p className="text-sm text-gray-600">{product.sales} units sold</p>
                          </div>
                        </div>
                        <span className="font-semibold text-[oklch(0.65_0.12_185)]">
                          Rs. {product.revenue.toLocaleString()}
                        </span>
                      </div>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Recent Sales</CardTitle>
              </CardHeader>
              <CardContent>
                {recentSales.length === 0 ? (
                  <p className="text-gray-500 text-center py-4">No sales data yet</p>
                ) : (
                  <div className="space-y-4">
                    {recentSales.map((sale) => (
                      <div key={sale.date} className="flex items-center justify-between py-2 border-b">
                        <div>
                          <p className="font-medium">{sale.date}</p>
                          <p className="text-sm text-gray-600">{sale.orders} orders</p>
                        </div>
                        <span className="font-semibold text-[oklch(0.65_0.12_185)]">
                          Rs. {sale.revenue.toLocaleString()}
                        </span>
                      </div>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>
          </div>
        </main>
      </div>
    </div>
  )
}
