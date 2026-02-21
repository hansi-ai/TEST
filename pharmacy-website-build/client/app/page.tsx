"use client"

import { Header } from "@/components/header"
import { Footer } from "@/components/footer"
import { WhatsAppButton } from "@/components/whatsapp-button"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Card, CardContent } from "@/components/ui/card"
import {
  Truck,
  Shield,
  Clock,
  Pill,
  Heart,
  Baby,
  Stethoscope,
  Star,
  ChevronRight,
  Upload,
  ShoppingBag,
  MapPin,
  Phone,
  Mail,
  Search,
  Loader2,
} from "lucide-react"
import Link from "next/link"
import Image from "next/image"
import { useState, useEffect, useRef } from "react"
import { api, Product } from "@/lib/api"
import { useRouter } from "next/navigation"

export default function HomePage() {
  const [searchQuery, setSearchQuery] = useState("")
  const [searchResults, setSearchResults] = useState<Product[]>([])
  const [isSearching, setIsSearching] = useState(false)
  const [showResults, setShowResults] = useState(false)
  const searchRef = useRef<HTMLDivElement>(null)
  const router = useRouter()

  // Debounced search
  useEffect(() => {
    const timer = setTimeout(async () => {
      if (searchQuery.trim().length >= 2) {
        setIsSearching(true)
        try {
          const results = await api.searchProducts(searchQuery.trim())
          setSearchResults(results)
          setShowResults(true)
        } catch (error) {
          console.error("Search error:", error)
          setSearchResults([])
        } finally {
          setIsSearching(false)
        }
      } else {
        setSearchResults([])
        setShowResults(false)
      }
    }, 300)

    return () => clearTimeout(timer)
  }, [searchQuery])

  // Close results when clicking outside
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (searchRef.current && !searchRef.current.contains(event.target as Node)) {
        setShowResults(false)
      }
    }

    document.addEventListener("mousedown", handleClickOutside)
    return () => document.removeEventListener("mousedown", handleClickOutside)
  }, [])

  const handleProductClick = (productId: string, category: string) => {
    setShowResults(false)
    setSearchQuery("")
    // Navigate to the appropriate service page with the product highlighted
    router.push(`/services/${category.toLowerCase().replace(/\s+/g, "-")}?productId=${productId}`)
  }
  return (
    <div className="min-h-screen">
      <Header />

      {/* Hero Section */}
      <section className="bg-[oklch(0.65_0.12_185)] text-white py-20 relative overflow-hidden">
        <div className="absolute inset-0 opacity-10">
          <div className="absolute top-10 left-10 w-64 h-64 border-2 border-white rounded-full"></div>
          <div className="absolute bottom-10 right-10 w-96 h-96 border-2 border-white rounded-full"></div>
        </div>
        <div className="container mx-auto px-4 grid md:grid-cols-2 gap-12 items-center relative z-10">
          <div>
            <h1 className="text-5xl md:text-6xl font-bold mb-6 text-balance">
              Your Health,
              <br />
              Our Priority
            </h1>
            <p className="text-lg mb-8 opacity-90 leading-relaxed">
              Quality care & Pharmacy services. Caring for your health with trusted professionals and quality
              medications.
            </p>
            <div className="mb-8 relative" ref={searchRef}>
              <div className="relative">
                <Search className="absolute left-4 top-1/2 transform -translate-y-1/2 h-5 w-5 text-gray-400" />
                <Input
                  placeholder="Search medicines, brands, wellness products..."
                  className="bg-white text-gray-800 h-14 text-base pl-12 pr-12"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  onFocus={() => searchQuery.trim().length >= 2 && setShowResults(true)}
                />
                {isSearching && (
                  <Loader2 className="absolute right-4 top-1/2 transform -translate-y-1/2 h-5 w-5 text-gray-400 animate-spin" />
                )}
              </div>
              
              {/* Search Results Dropdown */}
              {showResults && (
                <div className="absolute top-full left-0 right-0 mt-2 bg-white rounded-lg shadow-xl border border-gray-200 max-h-96 overflow-y-auto z-50">
                  {searchResults.length > 0 ? (
                    <div className="py-2">
                      {searchResults.map((product) => (
                        <button
                          key={product.id}
                          onClick={() => handleProductClick(product.id, product.category)}
                          className="w-full px-4 py-3 hover:bg-gray-50 flex items-center gap-4 text-left transition-colors"
                        >
                          {product.imageUrl ? (
                            <Image
                              src={product.imageUrl}
                              alt={product.name}
                              width={50}
                              height={50}
                              className="rounded-md object-cover"
                            />
                          ) : (
                            <div className="w-[50px] h-[50px] bg-gray-200 rounded-md flex items-center justify-center">
                              <Pill className="h-6 w-6 text-gray-400" />
                            </div>
                          )}
                          <div className="flex-1 min-w-0">
                            <p className="font-medium text-gray-900 truncate">{product.name}</p>
                            <p className="text-sm text-gray-500 truncate">{product.category}</p>
                          </div>
                          <div className="text-right">
                            <p className="font-semibold text-[oklch(0.65_0.12_185)]">
                              Rs. {product.price.toLocaleString()}
                            </p>
                            {product.stock > 0 ? (
                              <p className="text-xs text-green-600">In Stock</p>
                            ) : (
                              <p className="text-xs text-red-600">Out of Stock</p>
                            )}
                          </div>
                        </button>
                      ))}
                    </div>
                  ) : searchQuery.trim().length >= 2 && !isSearching ? (
                    <div className="px-4 py-8 text-center text-gray-500">
                      <Pill className="h-12 w-12 mx-auto mb-3 text-gray-300" />
                      <p className="font-medium">No products found</p>
                      <p className="text-sm mt-1">Try searching with different keywords</p>
                    </div>
                  ) : null}
                </div>
              )}
            </div>
            <div className="flex gap-4">
              <Link href="/services/prescription-drugs">
                <Button className="bg-white text-[oklch(0.65_0.12_185)] hover:bg-gray-100 h-12">
                  <ShoppingBag className="mr-2 h-5 w-5" />
                  Order Medicines
                </Button>
              </Link>
              <Link href="/upload-prescription">
                <Button
                  variant="outline"
                  className="border-white text-white hover:bg-white hover:text-[oklch(0.65_0.12_185)] h-12 bg-transparent"
                >
                  <Upload className="mr-2 h-5 w-5" />
                  Upload Prescription
                </Button>
              </Link>
            </div>
          </div>
          <div className="hidden md:block">
            <Image
              src="/images/home-20screen-20image.png"
              alt="Healthcare professionals"
              width={600}
              height={600}
              className="rounded-lg"
            />
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="py-16 bg-gray-50">
        <div className="container mx-auto px-4">
          <div className="grid md:grid-cols-3 gap-8">
            <Card>
              <CardContent className="pt-8 text-center">
                <div className="bg-[oklch(0.85_0.08_185)] w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4">
                  <Truck className="h-8 w-8 text-[oklch(0.55_0.14_185)]" />
                </div>
                <h3 className="text-xl font-semibold mb-3">Fast Delivery</h3>
                <p className="text-gray-600">
                  Get your medications delivered to your doorstep quickly and efficiently.
                </p>
              </CardContent>
            </Card>

            <Card>
              <CardContent className="pt-8 text-center">
                <div className="bg-[oklch(0.85_0.08_185)] w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4">
                  <Shield className="h-8 w-8 text-[oklch(0.55_0.14_185)]" />
                </div>
                <h3 className="text-xl font-semibold mb-3">Trusted Service</h3>
                <p className="text-gray-600">
                  Reliable and authentic medications from certified professionals you can trust.
                </p>
              </CardContent>
            </Card>

            <Card>
              <CardContent className="pt-8 text-center">
                <div className="bg-[oklch(0.85_0.08_185)] w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4">
                  <Clock className="h-8 w-8 text-[oklch(0.55_0.14_185)]" />
                </div>
                <h3 className="text-xl font-semibold mb-3">24/7 Support</h3>
                <p className="text-gray-600">
                  Round-the-clock assistance for all your healthcare and medication needs.
                </p>
              </CardContent>
            </Card>
          </div>
        </div>
      </section>

      {/* Services Section */}
      <section className="py-16">
        <div className="container mx-auto px-4">
          <div className="text-center mb-12">
            <h2 className="text-4xl font-bold mb-3 text-balance">Our Services</h2>
            <div className="w-24 h-1 bg-[oklch(0.65_0.12_185)] mx-auto"></div>
          </div>

          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
            <Link href="/services/prescription-drugs">
              <Card className="hover:shadow-lg transition-shadow cursor-pointer h-full">
                <CardContent className="pt-8">
                  <div className="bg-[oklch(0.85_0.08_185)] w-16 h-16 rounded-full flex items-center justify-center mb-4">
                    <Pill className="h-8 w-8 text-[oklch(0.55_0.14_185)]" />
                  </div>
                  <h3 className="text-xl font-semibold mb-3">Prescription Drugs</h3>
                  <p className="text-gray-600 mb-4">
                    Access to a wide range of prescription medications from trusted brands.
                  </p>
                  <div className="flex items-center text-[oklch(0.55_0.14_185)] font-medium">
                    Browse products <ChevronRight className="ml-1 h-4 w-4" />
                  </div>
                </CardContent>
              </Card>
            </Link>

            <Link href="/services/wellness">
              <Card className="hover:shadow-lg transition-shadow cursor-pointer h-full">
                <CardContent className="pt-8">
                  <div className="bg-[oklch(0.85_0.08_185)] w-16 h-16 rounded-full flex items-center justify-center mb-4">
                    <Heart className="h-8 w-8 text-[oklch(0.55_0.14_185)]" />
                  </div>
                  <h3 className="text-xl font-semibold mb-3">Wellness</h3>
                  <p className="text-gray-600 mb-4">
                    Comprehensive wellness products to support your overall health and wellbeing.
                  </p>
                  <div className="flex items-center text-[oklch(0.55_0.14_185)] font-medium">
                    Browse products <ChevronRight className="ml-1 h-4 w-4" />
                  </div>
                </CardContent>
              </Card>
            </Link>

            <Link href="/services/baby-care">
              <Card className="hover:shadow-lg transition-shadow cursor-pointer h-full">
                <CardContent className="pt-8">
                  <div className="bg-[oklch(0.85_0.08_185)] w-16 h-16 rounded-full flex items-center justify-center mb-4">
                    <Baby className="h-8 w-8 text-[oklch(0.55_0.14_185)]" />
                  </div>
                  <h3 className="text-xl font-semibold mb-3">Baby Care</h3>
                  <p className="text-gray-600 mb-4">
                    Gentle and safe products specially formulated for your baby's delicate needs.
                  </p>
                  <div className="flex items-center text-[oklch(0.55_0.14_185)] font-medium">
                    Browse products <ChevronRight className="ml-1 h-4 w-4" />
                  </div>
                </CardContent>
              </Card>
            </Link>

            <Link href="/services/medical-devices">
              <Card className="hover:shadow-lg transition-shadow cursor-pointer h-full">
                <CardContent className="pt-8">
                  <div className="bg-[oklch(0.85_0.08_185)] w-16 h-16 rounded-full flex items-center justify-center mb-4">
                    <Stethoscope className="h-8 w-8 text-[oklch(0.55_0.14_185)]" />
                  </div>
                  <h3 className="text-xl font-semibold mb-3">Medical Devices</h3>
                  <p className="text-gray-600 mb-4">
                    High-quality medical equipment and devices for home and professional use.
                  </p>
                  <div className="flex items-center text-[oklch(0.55_0.14_185)] font-medium">
                    Browse products <ChevronRight className="ml-1 h-4 w-4" />
                  </div>
                </CardContent>
              </Card>
            </Link>
          </div>
        </div>
      </section>

      {/* About Section */}
      <section id="about" className="py-16 bg-gray-50">
        <div className="container mx-auto px-4">
          <div className="grid md:grid-cols-2 gap-12 items-center">
            <div className="relative">
              <Image
                src="/images/about-20image.jpg"
                alt="Kandy Pharmacy interior"
                width={600}
                height={400}
                className="rounded-lg shadow-xl"
              />
              <Card className="absolute -bottom-6 -right-6 bg-white shadow-lg">
                <CardContent className="p-4 flex items-center gap-3">
                  <div className="flex gap-1">
                    {[...Array(5)].map((_, i) => (
                      <Star key={i} className="h-5 w-5 fill-[oklch(0.65_0.12_185)] text-[oklch(0.65_0.12_185)]" />
                    ))}
                  </div>
                  <div>
                    <p className="font-semibold text-lg">4.9/5</p>
                    <p className="text-sm text-gray-600">Customer Rating</p>
                  </div>
                </CardContent>
              </Card>
            </div>

            <div>
              <h2 className="text-4xl font-bold mb-6 text-balance">About Kandy Pharmacy</h2>
              <div className="space-y-4 text-gray-600 leading-relaxed">
                <p>
                  Kandy Pharmacy is a trusted name in Sri Lanka's healthcare industry, providing quality pharmaceutical
                  services to the community for over a decade. Our chain of pharmacies is committed to delivering
                  exceptional healthcare solutions with a personal touch.
                </p>
                <p>
                  We pride ourselves on our team of experienced pharmacists and healthcare professionals who are
                  dedicated to ensuring you receive the right medications and advice for your specific needs. At Kandy
                  Pharmacy, we believe in making quality healthcare accessible to everyone.
                </p>
              </div>
              <Link href="/about">
                <Button className="bg-[oklch(0.65_0.12_185)] hover:bg-[oklch(0.55_0.14_185)] text-white mt-8">
                  Learn More About Us
                </Button>
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Reviews Section */}
      <section className="py-16">
        <div className="container mx-auto px-4">
          <div className="text-center mb-12">
            <h2 className="text-4xl font-bold mb-3 text-balance">Customer Reviews</h2>
            <div className="w-24 h-1 bg-[oklch(0.65_0.12_185)] mx-auto"></div>
          </div>

          <div className="grid md:grid-cols-3 gap-8">
            <Card>
              <CardContent className="pt-8">
                <div className="flex gap-1 mb-4">
                  {[...Array(5)].map((_, i) => (
                    <Star key={i} className="h-5 w-5 fill-yellow-400 text-yellow-400" />
                  ))}
                </div>
                <p className="text-gray-600 mb-6 italic">
                  "The service at Kandy Pharmacy is exceptional. The staff is knowledgeable and always willing to help.
                  My medications were delivered promptly and in perfect condition."
                </p>
                <div className="flex items-center gap-3">
                  <div className="w-12 h-12 bg-gray-300 rounded-full"></div>
                  <div>
                    <p className="font-semibold">Amara Perera</p>
                    <p className="text-sm text-gray-600">Regular Customer</p>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardContent className="pt-8">
                <div className="flex gap-1 mb-4">
                  {[...Array(5)].map((_, i) => (
                    <Star key={i} className="h-5 w-5 fill-yellow-400 text-yellow-400" />
                  ))}
                </div>
                <p className="text-gray-600 mb-6 italic">
                  "I've been using Kandy Pharmacy for all my family's medication needs. Their online ordering system is
                  convenient, and the upload prescription feature saves me so much time."
                </p>
                <div className="flex items-center gap-3">
                  <div className="w-12 h-12 bg-gray-300 rounded-full"></div>
                  <div>
                    <p className="font-semibold">Samantha Fernando</p>
                    <p className="text-sm text-gray-600">Wellness Enthusiast</p>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardContent className="pt-8">
                <div className="flex gap-1 mb-4">
                  {[...Array(4)].map((_, i) => (
                    <Star key={i} className="h-5 w-5 fill-yellow-400 text-yellow-400" />
                  ))}
                  <Star className="h-5 w-5 fill-yellow-400/30 text-yellow-400" />
                </div>
                <p className="text-gray-600 mb-6 italic">
                  "The 24/7 support is a lifesaver! I had an emergency late at night and was able to get the medication
                  I needed immediately. Thank you Kandy Pharmacy for your dedication!"
                </p>
                <div className="flex items-center gap-3">
                  <div className="w-12 h-12 bg-gray-300 rounded-full"></div>
                  <div>
                    <p className="font-semibold">Nirmala Wijesinghe</p>
                    <p className="text-sm text-gray-600">Satisfied Patient</p>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </section>

      {/* Contact Section */}
      <section id="contact" className="py-16 bg-gray-50">
        <div className="container mx-auto px-4">
          <div className="text-center mb-12">
            <h2 className="text-4xl font-bold mb-3 text-balance">Get In Touch</h2>
            <div className="w-24 h-1 bg-[oklch(0.65_0.12_185)] mx-auto"></div>
            <p className="text-gray-600 mt-4">Have questions or need assistance? Our team is here to help you.</p>
          </div>

          <div className="grid md:grid-cols-3 gap-8 max-w-4xl mx-auto">
            <Card>
              <CardContent className="pt-8 text-center">
                <div className="bg-[oklch(0.85_0.08_185)] w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4">
                  <MapPin className="h-8 w-8 text-[oklch(0.55_0.14_185)]" />
                </div>
                <h3 className="font-semibold mb-2">Address</h3>
                <p className="text-sm text-gray-600">25 Kandy Rd, Kadawatha, Sri Lanka</p>
              </CardContent>
            </Card>

            <Card>
              <CardContent className="pt-8 text-center">
                <div className="bg-[oklch(0.85_0.08_185)] w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4">
                  <Phone className="h-8 w-8 text-[oklch(0.55_0.14_185)]" />
                </div>
                <h3 className="font-semibold mb-2">Phone</h3>
                <p className="text-sm text-gray-600">0112 902 202</p>
              </CardContent>
            </Card>

            <Card>
              <CardContent className="pt-8 text-center">
                <div className="bg-[oklch(0.85_0.08_185)] w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4">
                  <Mail className="h-8 w-8 text-[oklch(0.55_0.14_185)]" />
                </div>
                <h3 className="font-semibold mb-2">Email</h3>
                <p className="text-sm text-gray-600">info@kandypharmacy.com</p>
              </CardContent>
            </Card>
          </div>

          <div className="text-center mt-8">
            <Link href="/contact">
              <Button className="bg-[oklch(0.65_0.12_185)] hover:bg-[oklch(0.55_0.14_185)] text-white">
                Contact Us <ChevronRight className="ml-2 h-4 w-4" />
              </Button>
            </Link>
          </div>
        </div>
      </section>

      <Footer />
      <WhatsAppButton />
    </div>
  )
}
