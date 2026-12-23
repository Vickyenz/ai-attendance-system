import { useEffect, useState } from 'react'
import { Badge } from '../components/ui/badge'
import { Button } from '../components/ui/button'
import { Input } from '../components/ui/input'
import { Label } from '../components/ui/label'
import { Skeleton } from '../components/ui/skeleton'

const palette = [
  ['Background', 'var(--background)'],
  ['Surface', 'var(--surface)'],
  ['Border', 'var(--border)'],
  ['Accent', 'var(--accent)'],
  ['Accent text', 'var(--accent-fg)'],
]

export function PalettePage() {
  const [light, setLight] = useState(false)

  useEffect(() => {
    document.documentElement.classList.toggle('dark', !light)
  }, [light])

  return (
    <main className="min-h-screen bg-background px-4 py-8 text-text sm:px-8">
      <div className="mx-auto max-w-5xl">
        <header className="mb-8 flex items-center justify-between border-b border-border pb-4">
          <div>
            <p className="font-heading text-lg font-semibold">AI Attendance</p>
            <p className="text-sm text-muted">Design system check</p>
          </div>
          <Button variant="outline" onClick={() => setLight((value) => !value)}>
            {light ? 'Use dark theme' : 'Use light theme'}
          </Button>
        </header>

        <section className="mb-8">
          <h1 className="mb-4 font-heading text-2xl font-semibold">Colour palette</h1>
          <div className="grid gap-3 sm:grid-cols-3 lg:grid-cols-5">
            {palette.map(([name, value]) => (
              <div key={name} className="rounded-[8px] border border-border bg-surface p-3">
                <div
                  className="mb-3 h-16 rounded-[6px] border border-border"
                  style={{ background: value }}
                />
                <p className="text-sm font-medium">{name}</p>
              </div>
            ))}
          </div>
        </section>

        <section className="mb-8">
          <h2 className="mb-4 font-heading text-xl font-semibold">Typography</h2>
          <div className="space-y-2 rounded-[8px] border border-border bg-surface p-4">
            <p className="text-3xl font-semibold">Heading / 30px</p>
            <p className="text-xl font-medium">Section / 20px</p>
            <p className="text-base">Body / 16px</p>
            <p className="text-sm text-muted">Secondary / 14px</p>
            <p className="text-xs text-muted">Caption / 12px</p>
          </div>
        </section>

        <section className="mb-8">
          <h2 className="mb-4 font-heading text-xl font-semibold">Buttons</h2>
          <div className="flex flex-wrap gap-3">
            <Button>Default</Button>
            <Button variant="outline">Outline</Button>
            <Button variant="secondary">Secondary</Button>
            <Button variant="ghost">Ghost</Button>
            <Button variant="destructive">Destructive</Button>
            <Button disabled>Disabled</Button>
          </div>
        </section>

        <section className="mb-8 grid gap-4 sm:grid-cols-2">
          <div>
            <h2 className="mb-4 font-heading text-xl font-semibold">Attendance states</h2>
            <div className="flex flex-wrap gap-3">
              <Badge variant="marked">Marked</Badge>
              <Badge variant="alreadyMarked">Already marked</Badge>
              <Badge variant="danger">Spoof / Unknown</Badge>
              <Badge variant="danger">Not enrolled</Badge>
            </div>
          </div>
          <div>
            <h2 className="mb-4 font-heading text-xl font-semibold">Form and loading</h2>
            <div className="space-y-3">
              <Label htmlFor="matric">Matric number</Label>
              <Input id="matric" placeholder="AFIT/22/1040" />
              <Skeleton className="h-10 w-full" />
            </div>
          </div>
        </section>
      </div>
    </main>
  )
}
