"use client"

import type React from "react"
import { useEffect, useMemo, useState } from "react"
import { usePathname, useRouter } from "next/navigation"
import { useAuthStore } from "@/lib/store"
import { getRoleHomePath } from "@/lib/role-routing"
import { clientLogout, makeLogoutGuard } from "@/lib/client-logout"
import { RoleDashboardShell } from "@/components/skillup/role-dashboard-shell"
import { studentNavItems } from "@/components/skillup/dashboard-nav"
import { MotifLoadingState } from "@/components/brand/motifs"
import { toDisplayName } from "@/lib/utils/name"

function resolveStudentHeaderTitle(pathname: string): string {
  if (pathname.startsWith("/dashboard/courses")) return "My Courses"
  if (pathname.startsWith("/dashboard/onsite-training")) return "Campus & Schedule"
  if (pathname.startsWith("/dashboard/certificates")) return "Verified Certificates"
  if (pathname.startsWith("/dashboard/payments")) return "Payment History"
  if (pathname.startsWith("/dashboard/profile")) return "Student Profile"
  return "Student Dashboard"
}

export default function DashboardLayout({ children }: { children: React.ReactNode }) {
  const router = useRouter()
  const pathname = usePathname()
  const { user, setAuth, clearAuth, hydrated } = useAuthStore()
  const logoutGuard = useMemo(() => makeLogoutGuard(), [])
  const [mounted, setMounted] = useState(false)
  const [checkingSession, setCheckingSession] = useState(false)
  const [sessionChecked, setSessionChecked] = useState(false)
  const [admissionChecking, setAdmissionChecking] = useState(false)
  const [isAdmitted, setIsAdmitted] = useState(false)

  useEffect(() => {
    setMounted(true)
  }, [])

  useEffect(() => {
    if (!mounted) return
    if (logoutGuard.isLoggingOut()) return
    if (!hydrated) return

    if (user) {
      setCheckingSession(false)
      setSessionChecked(true)
      if (user.role !== "student") {
        router.replace(getRoleHomePath(user.role))
        return
      }

      // Check admission gate for student
      if (!isAdmitted && !admissionChecking) {
        setAdmissionChecking(true)
        fetch("/api/admissions/status", { credentials: "include" })
          .then((res) => (res.ok ? res.json() : null))
          .then((admData) => {
            setAdmissionChecking(false)
            if (admData?.isAdmitted) {
              setIsAdmitted(true)
            } else {
              router.replace("/admissions/status")
            }
          })
          .catch(() => {
            setAdmissionChecking(false)
            router.replace("/admissions/status")
          })
      }
      return
    }

    if (sessionChecked) {
      router.push(`/login?redirect=${encodeURIComponent(pathname || "/dashboard")}`)
      return
    }

    let cancelled = false
    setCheckingSession(true)

    fetch("/api/auth/me", { credentials: "include" })
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (cancelled) return
        setCheckingSession(false)
        setSessionChecked(true)
        if (data?.user) {
          setAuth(data.user, data.token || "")
          if (data.user.role !== "student") {
            router.replace(getRoleHomePath(data.user.role))
          }
        } else {
          router.push(`/login?redirect=${encodeURIComponent(pathname || "/dashboard")}`)
        }
      })
      .catch(() => {
        if (!cancelled) {
          setCheckingSession(false)
          setSessionChecked(true)
          router.push(`/login?redirect=${encodeURIComponent(pathname || "/dashboard")}`)
        }
      })

    return () => {
      cancelled = true
    }
  }, [mounted, user, hydrated, sessionChecked, isAdmitted, admissionChecking, pathname, router, logoutGuard, setAuth])

  if (!mounted || !hydrated || checkingSession || admissionChecking || !user || user.role !== "student" || !isAdmitted) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#F8FAFB] p-6">
        {mounted ? (
          <MotifLoadingState label="Verifying student admission workspace..." />
        ) : (
          <p className="text-sm font-medium text-muted-foreground">Verifying student admission workspace...</p>
        )}
      </div>
    )
  }

  const displayName = toDisplayName(user.name)
  const headerTitle = resolveStudentHeaderTitle(pathname || "/dashboard")

  const handleLogout = async () => {
    logoutGuard.start()
    await clientLogout()
    router.replace("/")
    clearAuth()
  }

  return (
    <RoleDashboardShell
      roleLabel="Student"
      userName={displayName}
      userAvatar={user.avatar}
      navItems={studentNavItems}
      onLogout={handleLogout}
      homeHref="/dashboard"
      settingsHref="/dashboard/profile?tab=security"
      headerTitle={headerTitle}
    >
      {children}
    </RoleDashboardShell>
  )
}
