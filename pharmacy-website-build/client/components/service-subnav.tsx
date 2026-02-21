"use client"

import Link from "next/link"
import { usePathname } from "next/navigation"

const services = [
  { name: "Prescription Drugs", path: "/services/prescription-drugs" },
  { name: "Wellness", path: "/services/wellness" },
  { name: "Baby Care", path: "/services/baby-care" },
  { name: "Medical Devices", path: "/services/medical-devices" },
]

export function ServiceSubnav() {
  const pathname = usePathname()

  return (
    <div className="bg-white border-b sticky top-[72px] z-40">
      <div className="container mx-auto px-4">
        <div className="flex gap-6 overflow-x-auto">
          {services.map((service) => (
            <Link
              key={service.path}
              href={service.path}
              className={`py-4 px-2 border-b-2 whitespace-nowrap transition-colors ${
                pathname === service.path
                  ? "border-[oklch(0.65_0.12_185)] text-[oklch(0.65_0.12_185)] font-medium"
                  : "border-transparent text-gray-600 hover:text-[oklch(0.65_0.12_185)]"
              }`}
            >
              {service.name}
            </Link>
          ))}
        </div>
      </div>
    </div>
  )
}
