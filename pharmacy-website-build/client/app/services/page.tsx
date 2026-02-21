import { Header } from "@/components/header"
import { Footer } from "@/components/footer"
import { WhatsAppButton } from "@/components/whatsapp-button"
import { Card, CardContent } from "@/components/ui/card"
import { Pill, Heart, Baby, Activity } from "lucide-react"
import Link from "next/link"

const services = [
  {
    title: "Prescription Drugs",
    description: "Access to a wide range of prescription medications from trusted brands.",
    icon: Pill,
    href: "/services/prescription-drugs",
    color: "from-blue-100 to-cyan-100",
  },
  {
    title: "Wellness",
    description: "Comprehensive wellness products to support your overall health and wellbeing.",
    icon: Heart,
    href: "/services/wellness",
    color: "from-green-100 to-emerald-100",
  },
  {
    title: "Baby Care",
    description: "Gentle and safe products specially formulated for your baby's delicate needs.",
    icon: Baby,
    href: "/services/baby-care",
    color: "from-pink-100 to-rose-100",
  },
  {
    title: "Medical Devices",
    description: "High-quality medical equipment and devices for home and professional use.",
    icon: Activity,
    href: "/services/medical-devices",
    color: "from-purple-100 to-indigo-100",
  },
]

export default function ServicesPage() {
  return (
    <div className="min-h-screen">
      <Header />

      <section className="py-16 bg-gray-50">
        <div className="container mx-auto px-4">
          <div className="text-center mb-12">
            <h1 className="text-4xl font-bold mb-4 text-balance">Our Services</h1>
            <p className="text-gray-600 text-lg max-w-2xl mx-auto">
              Explore our comprehensive range of healthcare services and products designed to meet all your medical
              needs
            </p>
          </div>

          <div className="grid md:grid-cols-2 gap-6 max-w-5xl mx-auto">
            {services.map((service) => (
              <Link key={service.href} href={service.href}>
                <Card className="group hover:shadow-xl transition-all duration-300 cursor-pointer h-full">
                  <CardContent className="pt-8 pb-8">
                    <div
                      className={`bg-gradient-to-br ${service.color} w-16 h-16 rounded-lg flex items-center justify-center mb-4`}
                    >
                      <service.icon className="h-8 w-8 text-[oklch(0.65_0.12_185)]" />
                    </div>
                    <h3 className="text-2xl font-semibold mb-3 group-hover:text-[oklch(0.65_0.12_185)] transition-colors">
                      {service.title}
                    </h3>
                    <p className="text-gray-600 leading-relaxed">{service.description}</p>
                    <div className="mt-4 text-[oklch(0.65_0.12_185)] font-medium group-hover:gap-2 flex items-center gap-1 transition-all">
                      Browse products
                      <span className="group-hover:translate-x-1 transition-transform">→</span>
                    </div>
                  </CardContent>
                </Card>
              </Link>
            ))}
          </div>
        </div>
      </section>

      <Footer />
      <WhatsAppButton />
    </div>
  )
}
