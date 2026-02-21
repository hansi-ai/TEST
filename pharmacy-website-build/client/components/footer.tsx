import { Phone, Mail, MapPin, Facebook, Twitter, Instagram } from "lucide-react"
import Image from "next/image"
import Link from "next/link"

export function Footer() {
  return (
    <footer className="bg-[oklch(0.65_0.12_185)] text-white mt-20">
      <div className="container mx-auto px-4 py-12">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          <div>
            <Image
              src="/images/logo.png"
              alt="Kandy Pharmacy Logo"
              width={150}
              height={60}
              className="h-12 w-auto mb-4"
            />
            <p className="text-sm opacity-90">
              Providing quality healthcare services to communities since 2010. Your health is our priority.
            </p>
          </div>

          <div>
            <h3 className="font-semibold mb-4">Quick Links</h3>
            <div className="space-y-2 text-sm">
              <Link href="/" className="block hover:opacity-80 transition-opacity">
                Home
              </Link>
              <Link href="/about" className="block hover:opacity-80 transition-opacity">
                About Us
              </Link>
              <Link href="/services/prescription-drugs" className="block hover:opacity-80 transition-opacity">
                Our Services
              </Link>
              <Link href="/contact" className="block hover:opacity-80 transition-opacity">
                Contact Us
              </Link>
              <Link href="/contact#reviews" className="block hover:opacity-80 transition-opacity">
                Customer Reviews
              </Link>
              <Link href="#" className="block hover:opacity-80 transition-opacity">
                Privacy Policy
              </Link>
              <Link href="#" className="block hover:opacity-80 transition-opacity">
                Terms of Service
              </Link>
            </div>
          </div>

          <div>
            <h3 className="font-semibold mb-4">Contact Info</h3>
            <div className="space-y-3 text-sm">
              <div className="flex items-start gap-2">
                <MapPin className="h-4 w-4 mt-1 flex-shrink-0" />
                <span>25 Kandy Rd, Kadawatha, Sri Lanka</span>
              </div>
              <div className="flex items-center gap-2">
                <Phone className="h-4 w-4 flex-shrink-0" />
                <span>0112 902 202</span>
              </div>
              <div className="flex items-center gap-2">
                <Mail className="h-4 w-4 flex-shrink-0" />
                <span>info@kandypharmacy.com</span>
              </div>
            </div>
            <div className="flex gap-4 mt-6">
              <a href="#" className="hover:opacity-80">
                <Facebook className="h-5 w-5" />
              </a>
              <a href="#" className="hover:opacity-80">
                <Twitter className="h-5 w-5" />
              </a>
              <a href="#" className="hover:opacity-80">
                <Instagram className="h-5 w-5" />
              </a>
            </div>
          </div>
        </div>

        <div className="border-t border-white/20 mt-8 pt-8 text-center text-sm">
          <p>&copy; 2026 Kandy Pharmacy. All rights reserved.</p>
        </div>
      </div>
    </footer>
  )
}
