const steps = [
  {
    title: 'Make a list',
    body: 'Today, Shop, The wedding. Name it and it is ready. Add as many as you need.',
  },
  {
    title: 'Put the next thing',
    body: 'One line. Add a due date if it matters. Share the list with whoever is helping.',
  },
  {
    title: 'Tick am off',
    body: 'Done am. The next one steps up, and everyone on the list sees the progress.',
  },
]

export function HowItWorks() {
  return (
    <section aria-labelledby="how-heading" className="border-b-2 border-ink bg-secondary">
      <div className="mx-auto w-full max-w-6xl px-5 py-16 sm:px-8 lg:py-24">
        <div className="flex max-w-2xl flex-col gap-4">
          <p className="text-xs font-bold tracking-[0.18em] text-muted-foreground uppercase">
            How it works
          </p>
          <h2
            id="how-heading"
            className="font-display text-4xl leading-[0.98] font-extrabold tracking-[-0.035em] text-balance sm:text-5xl"
          >
            Three steps, then you are done.
          </h2>
        </div>

        <ol className="mt-10 grid gap-8 sm:grid-cols-3 sm:gap-6 lg:mt-14 lg:gap-10">
          {steps.map((step, index) => (
            <li key={step.title} className="flex flex-col gap-3 border-t-2 border-border pt-5">
              {/* Blob number badge */}
              <div className="relative w-fit">
                <div
                  aria-hidden="true"
                  className="absolute inset-0 bg-primary blur-md"
                  style={{ borderRadius: '62% 38% 46% 54% / 60% 44% 56% 40%' }}
                />
                <span
                  aria-hidden="true"
                  className="relative inline-flex size-12 items-center justify-center border-2 border-ink bg-primary font-display text-2xl font-extrabold text-ink"
                  style={{ borderRadius: '62% 38% 46% 54% / 60% 44% 56% 40%' }}
                >
                  {index + 1}
                </span>
              </div>
              <h3 className="font-display text-2xl font-bold tracking-[-0.025em]">{step.title}</h3>
              <p className="text-base leading-relaxed text-muted-foreground">{step.body}</p>
            </li>
          ))}
        </ol>
      </div>
    </section>
  )
}
