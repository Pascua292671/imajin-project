'use client'

import React, { useMemo, useState } from 'react'
import Link from 'next/link'
import {
  LayoutDashboard,
  Users,
  Calendar,
  MessageSquare,
  Settings,
  Bell,
  Search,
  Menu,
  X,
  ChevronRight,
  TrendingUp,
  Wallet,
  Activity,
  ClipboardList,
} from 'lucide-react'

type NavItem = {
  label: string
  href: string
  icon: React.ElementType
}

type Stat = {
  label: string
  value: string
  helper: string
  icon: React.ElementType
}

type ActivityItem = {
  id: string
  title: string
  detail: string
  time: string
}

type TableRow = {
  id: string
  name: string
  status: 'Active' | 'Pending' | 'Completed'
  updated: string
}

const DashboardP = () => {
  const [mobileOpen, setMobileOpen] = useState(false)

  const navItems: NavItem[] = useMemo(
    () => [
      { label: 'Dashboard', href: '/dashboard', icon: LayoutDashboard },
      { label: 'Users', href: '/dashboard/users', icon: Users },
      { label: 'Schedule', href: '/dashboard/schedule', icon: Calendar },
      { label: 'Messages', href: '/dashboard/messages', icon: MessageSquare },
      { label: 'Settings', href: '/dashboard/settings', icon: Settings },
    ],
    []
  )

  const stats: Stat[] = useMemo(
    () => [
      { label: 'Total Revenue', value: '₱48,250', helper: '+12% vs last week', icon: Wallet },
      { label: 'Active Users', value: '1,284', helper: '+8% growth', icon: TrendingUp },
      { label: 'Open Tasks', value: '23', helper: '5 due today', icon: ClipboardList },
      { label: 'System Health', value: 'Good', helper: 'No incidents', icon: Activity },
    ],
    []
  )

  const activity: ActivityItem[] = useMemo(
    () => [
      { id: 'a1', title: 'New signup', detail: 'Customer account created', time: '2m ago' },
      { id: 'a2', title: 'Order updated', detail: 'Status changed to Active', time: '18m ago' },
      { id: 'a3', title: 'Message received', detail: 'New inquiry from user', time: '1h ago' },
      { id: 'a4', title: 'Backup sync', detail: 'Mirror backup completed', time: '3h ago' },
    ],
    []
  )

  const rows: TableRow[] = useMemo(
    () => [
      { id: 'PRJ-1001', name: 'Landing Page Revamp', status: 'Active', updated: 'Today, 10:18 AM' },
      { id: 'PRJ-1002', name: 'Auth + Role Setup', status: 'Pending', updated: 'Yesterday, 6:41 PM' },
      { id: 'PRJ-1003', name: 'Database Backup Mirror', status: 'Completed', updated: 'Feb 18, 2026' },
      { id: 'PRJ-1004', name: 'Messaging UI', status: 'Active', updated: 'Feb 16, 2026' },
    ],
    []
  )

  return (
    <div className="min-h-screen bg-zinc-950 text-zinc-100">
      {/* Mobile overlay */}
      {mobileOpen && (
        <button
          aria-label="Close sidebar overlay"
          className="fixed inset-0 z-40 bg-black/60 backdrop-blur-sm md:hidden"
          onClick={() => setMobileOpen(false)}
        />
      )}

      {/* Layout */}
      <div className="relative mx-auto flex min-h-screen max-w-3500px ">
        {/* Sidebar */}
        <aside
          className={[
            'fixed z-50 h-full w-70 border-r border-white/10 bg-zinc-950/95 backdrop-blur',
            'md:static md:z-auto md:block',
            mobileOpen ? 'left-0' : '-left-80 md:left-0',
            'transition-all duration-300',
          ].join(' ')}
        >
          <div className="flex h-full flex-col">
            {/* Brand */}
            <div className="flex items-center justify-between gap-3 px-5 py-5">
              <div className="flex items-center gap-3">
                <div className="grid h-10 w-10 place-items-center rounded-2xl bg-white/10">
                  <span className="text-sm font-semibold">IM</span>
                </div>
                <div className="leading-tight">
                  <p className="text-sm font-semibold tracking-wide">Imajin</p>
                  <p className="text-xs text-zinc-400">Admin Dashboard</p>
                </div>
              </div>

              <button
                className="grid h-9 w-9 place-items-center rounded-xl bg-white/5 hover:bg-white/10 md:hidden"
                onClick={() => setMobileOpen(false)}
                aria-label="Close sidebar"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            {/* Nav */}
            <nav className="px-3">
              <p className="px-3 pb-2 text-xs font-semibold uppercase tracking-wider text-zinc-400">
                Menu
              </p>

              <ul className="space-y-1">
                {navItems.map((item) => {
                  const Icon = item.icon
                  return (
                    <li key={item.href}>
                      <Link
                        href={item.href}
                        className="group flex items-center justify-between rounded-2xl px-3 py-2.5 text-sm text-zinc-200 hover:bg-white/5"
                        onClick={() => setMobileOpen(false)}
                      >
                        <span className="flex items-center gap-3">
                          <span className="grid h-9 w-9 place-items-center rounded-xl bg-white/5 group-hover:bg-white/10">
                            <Icon className="h-5 w-5 text-zinc-200" />
                          </span>
                          {item.label}
                        </span>
                        <ChevronRight className="h-4 w-4 text-zinc-500 opacity-0 transition group-hover:opacity-100" />
                      </Link>
                    </li>
                  )
                })}
              </ul>
            </nav>

            {/* Sidebar footer */}
            <div className="mt-auto border-t border-white/10 p-4">
              <div className="rounded-2xl bg-white/5 p-4">
                <p className="text-sm font-semibold">Tip</p>
                <p className="mt-1 text-xs text-zinc-400">
                  Add role-based access later by checking the JWT role and hiding nav items.
                </p>
              </div>
              <p className="mt-3 text-xs text-zinc-500">© {new Date().getFullYear()} Imajin</p>
            </div>
          </div>
        </aside>

        {/* Main */}
        <main className="flex-1 md:pl-0">
          {/* Topbar */}
          <header className="sticky top-0 z-30 border-b border-white/10 bg-zinc-950/70 backdrop-blur">
            <div className="flex items-center justify-between gap-3 px-4 py-4 md:px-8">
              <div className="flex items-center gap-3">
                <button
                  className="grid h-10 w-10 place-items-center rounded-2xl bg-white/5 hover:bg-white/10 md:hidden"
                  onClick={() => setMobileOpen(true)}
                  aria-label="Open sidebar"
                >
                  <Menu className="h-5 w-5" />
                </button>
                <div>
                  <h1 className="text-lg font-semibold">Dashboard</h1>
                  <p className="text-xs text-zinc-400">Overview & quick actions</p>
                </div>
              </div>

              <div className="flex items-center gap-2 md:gap-3">
                {/* Search */}
                <div className="hidden items-center gap-2 rounded-2xl border border-white/10 bg-white/5 px-3 py-2 md:flex">
                  <Search className="h-4 w-4 text-zinc-400" />
                  <input
                    className="w-64 bg-transparent text-sm outline-none placeholder:text-zinc-500"
                    placeholder="Search users, orders, projects..."
                  />
                </div>

                {/* Bell */}
                <button
                  className="grid h-10 w-10 place-items-center rounded-2xl bg-white/5 hover:bg-white/10"
                  aria-label="Notifications"
                >
                  <Bell className="h-5 w-5" />
                </button>

                {/* Profile */}
                <button className="flex items-center gap-3 rounded-2xl bg-white/5 px-3 py-2 hover:bg-white/10">
                  <div className="h-9 w-9 rounded-xl bg-white/10" />
                  <div className="hidden text-left md:block">
                    <p className="text-sm font-semibold leading-tight">Ace</p>
                    <p className="text-xs text-zinc-400 leading-tight">Admin</p>
                  </div>
                </button>
              </div>
            </div>
          </header>

          {/* Content */}
          <div className="px-4 py-6 md:px-8 md:py-8">
            {/* Stats */}
            <section className="grid grid-cols-1 gap-3 md:grid-cols-2 xl:grid-cols-4">
              {stats.map((s) => {
                const Icon = s.icon
                return (
                  <div
                    key={s.label}
                    className="rounded-3xl border border-white/10 bg-white/5 p-5 shadow-sm"
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div>
                        <p className="text-xs font-semibold uppercase tracking-wider text-zinc-400">
                          {s.label}
                        </p>
                        <p className="mt-2 text-2xl font-semibold">{s.value}</p>
                        <p className="mt-1 text-xs text-zinc-400">{s.helper}</p>
                      </div>
                      <div className="grid h-11 w-11 place-items-center rounded-2xl bg-white/10">
                        <Icon className="h-5 w-5" />
                      </div>
                    </div>
                  </div>
                )
              })}
            </section>

            {/* Grid */}
            <section className="mt-6 grid grid-cols-1 gap-4 lg:grid-cols-3">
              {/* Activity */}
              <div className="rounded-3xl border border-white/10 bg-white/5 p-5 lg:col-span-1">
                <div className="flex items-center justify-between">
                  <h2 className="text-sm font-semibold">Recent Activity</h2>
                  <button className="text-xs text-zinc-300 hover:text-white">View all</button>
                </div>

                <div className="mt-4 space-y-3">
                  {activity.map((a) => (
                    <div
                      key={a.id}
                      className="rounded-2xl border border-white/10 bg-black/20 p-4"
                    >
                      <div className="flex items-start justify-between gap-3">
                        <div>
                          <p className="text-sm font-semibold">{a.title}</p>
                          <p className="mt-1 text-xs text-zinc-400">{a.detail}</p>
                        </div>
                        <span className="text-xs text-zinc-500">{a.time}</span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Table */}
              <div className="rounded-3xl border border-white/10 bg-white/5 p-5 lg:col-span-2">
                <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                  <div>
                    <h2 className="text-sm font-semibold">Work / Requests</h2>
                    <p className="text-xs text-zinc-400">Track what’s currently in progress</p>
                  </div>

                  <div className="flex items-center gap-2">
                    <button className="rounded-2xl bg-white/10 px-4 py-2 text-sm hover:bg-white/15">
                      Export
                    </button>
                    <button className="rounded-2xl bg-white px-4 py-2 text-sm font-semibold text-zinc-950 hover:bg-zinc-200">
                      New
                    </button>
                  </div>
                </div>

                <div className="mt-4 overflow-hidden rounded-2xl border border-white/10">
                  <table className="w-full text-left text-sm">
                    <thead className="bg-black/30 text-xs uppercase tracking-wider text-zinc-400">
                      <tr>
                        <th className="px-4 py-3">ID</th>
                        <th className="px-4 py-3">Name</th>
                        <th className="px-4 py-3">Status</th>
                        <th className="px-4 py-3">Last Updated</th>
                      </tr>
                    </thead>
                    <tbody>
                      {rows.map((r) => (
                        <tr key={r.id} className="border-t border-white/10">
                          <td className="px-4 py-3 font-medium">{r.id}</td>
                          <td className="px-4 py-3 text-zinc-200">{r.name}</td>
                          <td className="px-4 py-3">
                            <StatusPill status={r.status} />
                          </td>
                          <td className="px-4 py-3 text-zinc-400">{r.updated}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>

                {/* Quick Actions */}
                <div className="mt-4 grid grid-cols-1 gap-3 md:grid-cols-3">
                  <QuickAction
                    title="Create user"
                    desc="Add a new account with role"
                    icon={Users}
                  />
                  <QuickAction
                    title="Schedule event"
                    desc="Add gigs or appointments"
                    icon={Calendar}
                  />
                  <QuickAction
                    title="Send message"
                    desc="Notify artists/customers"
                    icon={MessageSquare}
                  />
                </div>
              </div>
            </section>
          </div>
        </main>
      </div>
    </div>
  )
}

function StatusPill({ status }: { status: 'Active' | 'Pending' | 'Completed' }) {
  const styles =
    status === 'Active'
      ? 'bg-emerald-500/15 text-emerald-200 border-emerald-500/30'
      : status === 'Pending'
      ? 'bg-amber-500/15 text-amber-200 border-amber-500/30'
      : 'bg-sky-500/15 text-sky-200 border-sky-500/30'

  return (
    <span className={`inline-flex items-center rounded-full border px-2.5 py-1 text-xs ${styles}`}>
      {status}
    </span>
  )
}

function QuickAction({
  title,
  desc,
  icon: Icon,
}: {
  title: string
  desc: string
  icon: React.ElementType
}) {
  return (
    <button className="group rounded-2xl border border-white/10 bg-black/20 p-4 text-left hover:bg-black/30">
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="text-sm font-semibold">{title}</p>
          <p className="mt-1 text-xs text-zinc-400">{desc}</p>
        </div>
        <div className="grid h-10 w-10 place-items-center rounded-2xl bg-white/10 group-hover:bg-white/15">
          <Icon className="h-5 w-5" />
        </div>
      </div>
    </button>
  )
}
export default DashboardP;