import { Header } from "@/components/header"
import { Footer } from "@/components/footer"
import { WhatsAppButton } from "@/components/whatsapp-button"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { Star } from "lucide-react"
import Image from "next/image"

export default function AboutPage() {
  return (
    <div className="min-h-screen">
      <Header />

      <section className="py-20">
        <div className="container mx-auto px-4">
          <div className="grid md:grid-cols-2 gap-12 items-center">
            <div>
              <h1 className="text-4xl md:text-5xl font-bold mb-6 text-balance">About Kandy Pharmacy</h1>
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
              <Button className="bg-[oklch(0.65_0.12_185)] hover:bg-[oklch(0.55_0.14_185)] text-white mt-8">
                Learn More About Us
              </Button>
            </div>

            <div className="relative">
              <Image
                src="/images/about-20image.jpg"
                alt="Kandy Pharmacy interior"
                width={600}
                height={400}
                className="rounded-lg shadow-xl"
              />
              <Card className="absolute -bottom-6 -left-6 bg-white shadow-lg">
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
          </div>

          <div className="mt-20 grid md:grid-cols-3 gap-8">
            <Card>
              <CardContent className="pt-8 text-center">
                <h3 className="text-3xl font-bold text-[oklch(0.65_0.12_185)] mb-2">10+</h3>
                <p className="text-gray-600">Years of Service</p>
              </CardContent>
            </Card>
            <Card>
              <CardContent className="pt-8 text-center">
                <h3 className="text-3xl font-bold text-[oklch(0.65_0.12_185)] mb-2">50K+</h3>
                <p className="text-gray-600">Happy Customers</p>
              </CardContent>
            </Card>
            <Card>
              <CardContent className="pt-8 text-center">
                <h3 className="text-3xl font-bold text-[oklch(0.65_0.12_185)] mb-2">24/7</h3>
                <p className="text-gray-600">Available Support</p>
              </CardContent>
            </Card>
          </div>
        </div>
      </section>

      <Footer />
      <WhatsAppButton />
    </div>
  )
}
