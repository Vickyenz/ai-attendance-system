export function PlaceholderPage({ title }: { title: string }) {
  return (
    <main className="min-h-screen bg-background p-8 text-foreground">
      <h1 className="font-heading text-2xl">{title}</h1>
    </main>
  )
}
