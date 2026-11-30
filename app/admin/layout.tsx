"use client"

import type React from "react"
import { useEffect, useMemo, useState } from "react"
import { usePathname, useRouter } from "next/navigation"
import {
  Award,
  BarChart3,
  BookOpen,
  Building2,
  Calendar,
  CreditCard,
  GraduationCap,
  Handshake,
  ReceiptText,
  Settings,
  Tags,
  Users,
} from "lucide-react"
import { useAuthStore } from "@/lib/store"
import { getRoleHomePath } from "@/lib/role-routing"
import { clientLogout, makeLogoutGuard } from "@/lib/client-logout"
import { RoleDashboardShell } from "@/components/skillup/role-dashboard-shell"
import type { DashboardNavItem } from "@/components/skillup/dashboard-nav"
import { MotifLoadingState } from "@/components/brand/motifs"

const adminNavItems: DashboardNavItem[] = [
  { name: "Dashboard", href: "/admin", icon: BarChart3 },
  { name: "Analytics", href: "/admin/analytics", icon: BarChart3 },
  { name: "Campuses & Labs", href: "/admin/campuses", icon: Building2 },
  { name: "Cohorts & Timetables", href: "/admin/cohorts", icon: Calendar },
  { name: "Courses", href: "/admin/courses", icon: BookOpen },
  { name: "Categories", href: "/admin/categories", icon: Tags },
  { name: "Users", href: "/admin/users", icon: Users },
  { name: "Students", href: "/admin/students", icon: Users },
  { name: "Applications", href: "/admin/applications", icon: GraduationCap },
  { name: "Scholarships", href: "/admin/scholarships", icon: Award },
  { name: "Partner Management", href: "/admin/partners", icon: Handshake },
  { name: "Partner Applications", href: "/admin/partners/applications", icon: Handshake },
  { name: "Partner Payouts", href: "/admin/partners/payouts", icon: CreditCard },
  { name: "Payments", href: "/admin/payments", icon: CreditCard },
  { name: "Installments", href: "/admin/payments/installments", icon: ReceiptText },
  { name: "Settings", href: "/admin/settings", icon: Settings },
]

function resolveAdminHeaderTitle(pathname: string): string {
  if (pathname.startsWith("/admin/analytics")) return "Platform Analytics"
  if (pathname.startsWith("/admin/campuses")) return "Campuses & Labs"
  if (pathname.startsWith("/admin/cohorts")) return "Cohorts & Timetables"
  if (pathname.startsWith("/admin/courses")) return "Course Review & Catalog"
  if (pathname.startsWith("/admin/categories")) return "Category Architecture"
  if (pathname.startsWith("/admin/users")) return "User Directory"
  if (pathname.startsWith("/admin/students")) return "Student Directory"
  if (pathname.startsWith("/admin/applications")) return "Student Applications & Admissions"
  if (pathname.startsWith("/admin/scholarships")) return "Scholarship Review & Approvals"
  if (pathname.startsWith("/admin/partners/applications")) return "Partner Applications"
  if (pathname.startsWith("/admin/partners")) return "Partner Management"
  if (pathname.startsWith("/admin/payments/installments")) return "Tuition Installments"
  if (pathname.startsWith("/admin/payments/verify")) return "Payment Verification"
  if (pathname.startsWith("/admin/payments")) return "Payment Oversight"
  if (pathname.startsWith("/admin/settings")) return "Academy Settings"
  return "Admin Dashboard"
}

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  const router = useRouter()
  const pathname = usePathname()
  const { user, token, setAuth, clearAuth, hydrated } = useAuthStore()
  const logoutGuard = useMemo(() => makeLogoutGuard(), [])
  const [mounted, setMounted] = useState(false)
  const [accessVerified, setAccessVerified] = useState(false)

  useEffect(() => {
    setMounted(true)
  }, [])

  useEffect(() => {
    if (!mounted) return
    if (logoutGuard.isLoggingOut()) return
    if (!hydrated) return

    let cancelled = false

    const redirectToLogin = () => {
      clearAuth()
      const redirectTarget = encodeURIComponent(pathname || "/admin")
      router.replace(`/login?redirect=${redirectTarget}`)
    }

    const verifyAccess = async () => {
      try {
        const res = await fetch("/api/auth/me", {
          credentials: "include",
          headers: token
            ? {
                Authorization: `Bearer ${token}`,
              }
            : undefined,
        })

        if (res.status === 401 || res.status === 403) {
          if (!cancelled) {
            setAccessVerified(false)
            redirectToLogin()
          }
          return
        }

        if (!res.ok) {
          // Transient server/database error (e.g., 503): preserve session if already verified admin
          if (!cancelled && user?.role === "admin" && token) {
            setAccessVerified(true)
          }
          return
        }

        const data = await res.json()
        const currentUser = data?.user
        const resolvedToken = data?.token || token

        if (!currentUser || !resolvedToken) {
          if (!cancelled) {
            setAccessVerified(false)
            redirectToLogin()
          }
          return
        }

        if (currentUser.role !== "admin") {
          if (!cancelled) {
            setAccessVerified(false)
            router.replace(getRoleHomePath(currentUser.role))
          }
          return
        }

        if (!cancelled) {
          setAccessVerified(true)
        }

        if (resolvedToken !== token || currentUser.id !== user?.id || currentUser.role !== user?.role) {
          setAuth(currentUser, resolvedToken)
        }
      } catch {
        if (!cancelled && !(user?.role === "admin" && token)) {
          setAccessVerified(false)
          redirectToLogin()
        }
      }
    }

    void verifyAccess()

    return () => {
      cancelled = true
    }
  }, [mounted, hydrated, token, user?.id, user?.role, pathname, setAuth, clearAuth, router, logoutGuard])

  if (!mounted || !hydrated || !user || user.role !== "admin" || !accessVerified) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#F8FAFB] p-6">
        {mounted ? (
          <MotifLoadingState label="Verifying administrator session..." />
        ) : (
          <p className="text-sm font-medium text-muted-foreground">Verifying administrator session...</p>
        )}
      </div>
    )
  }

  const handleLogout = async () => {
    logoutGuard.start()
    await clientLogout()
    router.replace("/")
    clearAuth()
  }

  return (
    <RoleDashboardShell
      roleLabel="Admin"
      userName={user.name}
      userAvatar={user.avatar}
      navItems={adminNavItems}
      onLogout={handleLogout}
      homeHref="/admin"
      settingsHref="/admin/settings"
      headerTitle={resolveAdminHeaderTitle(pathname || "/admin")}
    >
      {children}
    </RoleDashboardShell>
  )
}
