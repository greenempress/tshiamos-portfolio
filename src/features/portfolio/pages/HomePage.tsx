export function HomePage() {
  return (
    <section aria-labelledby="welcome-heading" className="m-auto w-full max-w-3xl">
      <p className="mb-5 text-sm font-medium tracking-[0.18em] text-emerald-800 uppercase">
        Portfolio
      </p>
      <h1
        className="max-w-3xl text-5xl leading-[1.08] font-semibold tracking-tight text-stone-900 sm:text-7xl"
        id="welcome-heading"
      >
        A portfolio, ready for its story.
      </h1>
      <div className="mt-10 max-w-xl border-l-2 border-emerald-700 pl-5">
        <p className="text-lg leading-8 text-stone-600">
          No portfolio content has been added yet. Personal details and work will appear here when
          they are provided.
        </p>
      </div>
    </section>
  )
}
