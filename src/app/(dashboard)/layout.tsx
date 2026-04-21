import { Navbar } from "@/components/layout/navbar"
import { Footer } from "@/components/layout/footer"

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <div className="flex min-h-screen flex-col bg-slate-50">
      <Navbar />
      <div className="flex flex-1">
        {/* Sidebar could go here if we wanted a persistent one, 
            but for now we'll stick to a clean top-nav layout 
            as proposed in the architecture for "high-speed" 
            navigation across modules. */}
        <main className="flex-1 px-4 py-8 sm:px-6 lg:px-8">
          <div className="mx-auto max-w-7xl">
            {children}
          </div>
        </main>
      </div>
      <Footer />
    </div>
  )
}
