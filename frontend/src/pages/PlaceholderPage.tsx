/** Pages owned by modules that are not built yet. Shows where the screen will come from. */
export function PlaceholderPage({ title, module }: { title: string; module?: string }) {
  return (
    <main id="main" className="p-4 sm:p-6">
      <h1 className="mb-3 text-xl font-semibold">{title}</h1>
      {module ? (
        <p className="text-muted-foreground">This screen is provided by module {module} and is not built yet.</p>
      ) : null}
    </main>
  )
}
