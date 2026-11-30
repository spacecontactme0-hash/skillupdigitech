"use client"

import type React from "react"
import { useEffect, useMemo, useState } from "react"
import { usePathname, useRouter } from "next/navigation"
import { BarChart3, BookOpen, Calendar, ClipboardCheck, Home, Settings, Upload } from "lucide-react"
import { useAuthStore } from "@/lib/store"
import { getRoleHomePath } from "@/lib/role-routing"
import { clientLogout, makeLogoutGuard } from "@/lib/client-logout"
import { RoleDashboardShell } from "@/components/skillup/role-dashboard-shell"
import type { DashboardNavItem } from "@/components/skillup/dashboard-nav"
import { MotifLoadingState } from "@/components/brand/motifs"
import { Button } from "@/components/ui/button"

const instructorNavItems: DashboardNavItem[] = [
  { name: "Dashboard", href: "/instructor", icon: Home },
  { name: "My Courses", href: "/instructor/courses", icon: BookOpen },
  { name: "Create Course", href: "/instructor/courses/new", icon: Upload },
  { name: "Attendance & Labs", href: "/instructor/attendance", icon: Calendar },
  { name: "Evaluations", href: "/instructor/evaluations", icon: ClipboardCheck },
  { name: "Analytics", href: "/instructor/analytics", icon: BarChart3 },
  { name: "Settings", href: "/instructor/settings", icon: Settings },
]

function resolveInstructorHeaderTitle(pathname: string): string {
  if (pathname.startsWith("/instructor/courses/new")) return "Create Course"
  if (pathname.startsWith("/instructor/courses")) return "My Courses"
  if (pathname.startsWith("/instructor/attendance")) return "Attendance & Labs"
  if (pathname.startsWith("/instructor/evaluations")) return "Evaluation Workspace"
  if (pathname.startsWith("/instructor/analytics")) return "Instructor Analytics"
  if (pathname.startsWith("/instructor/settings")) return "Faculty Settings"
  if (pathname.startsWith("/instructor/upload")) return "YouTube Upload Guide"
  return "Instructor Dashboard"
}

export default function InstructorLayout({ children }: { children: React.ReactNode }) {
  const router = useRouter()
  const pathname = usePathname()
  const { user, setAuth, clearAuth, hydrated } = useAuthStore()
  const logoutGuard = useMemo(() => makeLogoutGuard(), [])
  const [mounted, setMounted] = useState(false)
  const [checkingSession, setCheckingSession] = useState(false)
  const [sessionChecked, setSessionChecked] = useState(false)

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
      if (user.role !== "instructor") {
        router.replace(getRoleHomePath(user.role))
      }
      return
    }

    if (sessionChecked) {
      router.push(`/login?redirect=${encodeURIComponent(pathname || "/instructor")}`)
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
          if (data.user.role !== "instructor") {
            router.replace(getRoleHomePath(data.user.role))
          }
        } else {
          router.push(`/login?redirect=${encodeURIComponent(pathname || "/instructor")}`)
        }
      })
      .catch(() => {
        if (!cancelled) {
          setCheckingSession(false)
          setSessionChecked(true)
          router.push(`/login?redirect=${encodeURIComponent(pathname || "/instructor")}`)
        }
      })

    return () => {
      cancelled = true
    }
  }, [mounted, user, hydrated, sessionChecked, pathname, router, logoutGuard, setAuth])

  if (!mounted || !hydrated || checkingSession || !user || user.role !== "instructor") {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#F8FAFB] p-6">
        {mounted ? (
          <MotifLoadingState label="Loading your faculty workspace..." />
        ) : (
          <p className="text-sm font-medium text-muted-foreground">Loading your faculty workspace...</p>
        )}
      </div>
    )
  }

  // Instructor Gated Access Check:
  const isPendingApproval =
    (user.status as string) === "pending" ||
    (user.instructorProfile as any)?.approvalStatus === "pending"

  if (isPendingApproval) {
    return (
      <div className="min-h-screen bg-[#0E0720] text-white flex flex-col justify-between">
        <header className="border-b border-white/10 bg-[#150C33]/80 backdrop-blur-md px-6 py-4">
          <div className="max-w-5xl mx-auto flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-[#613399] to-[#D6FFF6]/80 flex items-center justify-center font-black text-xl text-[#150C33] shadow-lg">
                S
              </div>
              <div>
                <span className="font-bold tracking-tight text-white block text-sm">
                  SkillUp Digitech Academy
                </span>
                <span className="text-xs text-white/60">Faculty Onboarding Portal</span>
              </div>
            </div>

            <Button
              variant="ghost"
              size="sm"
              onClick={async () => {
                logoutGuard.start()
                await clientLogout()
                router.replace("/")
                clearAuth()
              }}
              className="text-white/70 hover:text-white hover:bg-white/10 text-xs"
            >
              Sign Out
            </Button>
          </div>
        </header>

        <main className="max-w-2xl mx-auto w-full px-6 py-12 flex-1 flex flex-col justify-center">
          <div className="bg-[#1C1242] border border-[#613399]/40 rounded-2xl p-8 sm:p-10 shadow-2xl relative overflow-hidden">
            <div className="absolute top-0 right-0 w-64 h-64 bg-[#613399]/20 rounded-full blur-3xl pointer-events-none" />
            <div className="w-14 h-14 rounded-2xl bg-[#613399]/20 border border-[#613399]/40 flex items-center justify-center text-[#D6FFF6] mb-6">
              <ClipboardCheck className="w-7 h-7" />
            </div>

            <div className="flex items-center gap-2 mb-3">
              <span className="inline-block bg-amber-500/20 text-amber-300 border border-amber-500/30 rounded-full text-xs font-bold px-3 py-1">
                Application Under Review
              </span>
              <span className="text-xs text-white/50">{user.email}</span>
            </div>

            <h1 className="text-2xl sm:text-3xl font-extrabold text-white mb-3">
              Instructor Profile Received
            </h1>
            <p className="text-white/70 leading-relaxed mb-6">
              Thank you for applying to join the SkillUp Digitech Academy faculty,{" "}
              <strong className="text-white">{user.name}</strong>. Your teaching profile, expertise in{" "}
              <strong className="text-[#D6FFF6]">
                {(user.instructorProfile as any)?.specialties?.join(", ") || (user.instructorProfile as any)?.professionalHeadline || "Technology"}
              </strong>
              , and credentials have been submitted for verification.
            </p>

            <div className="bg-white/5 rounded-xl border border-white/10 p-5 mb-8 space-y-3 text-sm text-white/80">
              <div className="font-semibold text-white/50 text-xs uppercase tracking-wider">
                What to Expect
              </div>
              <ul className="space-y-2 text-xs sm:text-sm">
                <li className="flex items-start gap-2">
                  <span className="text-[#D6FFF6] font-bold">&bull;</span>
                  <span>
                    Our Academic Director reviews teaching applications within{" "}
                    <strong>2 to 3 business days</strong>.
                  </span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="text-[#D6FFF6] font-bold">&bull;</span>
                  <span>
                    Once approved, you will receive an official faculty welcome email containing a secure
                    one-time access link to immediately unlock your instructor studio.
                  </span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="text-[#D6FFF6] font-bold">&bull;</span>
                  <span>
                    After approval, you can configure your course curriculum, manage lab attendance, and set
                    up your bank payout account for honoraria.
                  </span>
                </li>
              </ul>
            </div>

            <div className="flex items-center gap-4">
              <Button
                asChild
                className="bg-[#D6FFF6] hover:bg-[#bcf9eb] text-[#150C33] font-bold h-11 px-6 rounded-xl text-xs"
              >
                <a href="/">Return to Homepage</a>
              </Button>
            </div>
          </div>
        </main>

        <footer className="border-t border-white/10 py-6 text-center text-xs text-white/40">
          SkillUp Digitech Academy &copy; {new Date().getFullYear()} &middot; Faculty Administration &amp; Academic Board
        </footer>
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
      roleLabel="Instructor"
      userName={user.name}
      userAvatar={user.avatar}
      navItems={instructorNavItems}
      onLogout={handleLogout}
      homeHref="/instructor"
      settingsHref="/instructor/settings"
      headerTitle={resolveInstructorHeaderTitle(pathname || "/instructor")}
    >
      {children}
    </RoleDashboardShell>
  )
}
