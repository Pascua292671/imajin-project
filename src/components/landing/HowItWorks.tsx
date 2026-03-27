'use client'

import React from 'react'
import { cn } from '@/lib/utils'

type Step = {
  number: string
  title: string
  description: string
}

const STEPS: Step[] = [
  {
    number: '1',
    title: 'DISCOVER',
    description:
      'Browse upcoming indie gigs in Metro Manila. Filter by genre, date, or location.',
  },
  {
    number: '2',
    title: 'BOOK',
    description:
      'Secure your tickets instantly with GCash or credit card. Fast and safe payment.',
  },
  {
    number: '3',
    title: 'ATTEND',
    description:
      'Show your QR code ticket at the venue. Easy entry, no hassle.',
  },
]

export default function HowItWorks() {
  return (
    <section
      id="how-it-works"
      className="relative w-full bg-black text-white"
    >
      {/* subtle top/bottom fade like your screenshot */}
      <div className="pointer-events-none absolute inset-0">
        <div className="absolute inset-x-0 top-0 h-48 bg-gradient-to-b from-black via-black/80 to-transparent" />
        <div className="absolute inset-x-0 bottom-0 h-48 bg-gradient-to-t from-black via-black/80 to-transparent" />
      </div>

      <div className="relative mx-auto max-w-6xl px-6 py-20 md:py-28">
        {/* header */}
        <div className="mx-auto mb-12 max-w-2xl text-center md:mb-16">
          <p className="text-[11px] tracking-[0.28em] text-red-500/70">
            SIMPLE PROCESS
          </p>

          <h2 className="mt-3 text-4xl font-extrabold tracking-tight md:text-6xl">
            HOW IT WORKS
          </h2>
        </div>

        {/* cards */}
        <div className="grid gap-6 md:grid-cols-3 md:gap-8">
          {STEPS.map((step) => (
            <div
              key={step.number}
              className={cn(
                'group relative overflow-hidden rounded-none border border-white/10',
                'bg-white/[0.02] px-6 py-10 md:px-8 md:py-12',
                'shadow-[0_0_0_1px_rgba(255,255,255,0.03)]',
              )}
            >
              {/* subtle hover glow */}
              <div className="pointer-events-none absolute inset-0 opacity-0 transition-opacity duration-300 group-hover:opacity-100">
                <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,rgba(239,68,68,0.12),transparent_55%)]" />
              </div>

              {/* number badge */}
              <div className="mb-7 flex justify-center">
                <div className="flex h-14 w-14 items-center justify-center border border-red-500/40 bg-red-500/5">
                  <span className="text-2xl font-bold text-red-500/80">
                    {step.number}
                  </span>
                </div>
              </div>

              <h3 className="text-center text-lg font-extrabold tracking-wide md:text-xl">
                {step.title}
              </h3>

              <p className="mx-auto mt-4 max-w-[28ch] text-center text-sm leading-relaxed text-white/60">
                {step.description}
              </p>

              {/* thin inner line effect like the screenshot */}
              <div className="pointer-events-none absolute inset-x-0 bottom-0 h-px bg-white/10" />
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}