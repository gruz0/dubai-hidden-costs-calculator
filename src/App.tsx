import { HiddenCostsCalculator } from './components/hidden-costs-calculator'
import { ThemeToggle } from './components/theme-toggle'
import { AUTHOR_URL, REPOSITORY_URL, SAY42_URL } from './lib/site'
import { useTheme } from './theme'

export default function App() {
  const { theme, setTheme } = useTheme()

  return (
    <div className="flex min-h-screen flex-col">
      <main className="container mx-auto max-w-6xl flex-1 px-4 py-8 md:py-12 lg:py-16">
        <div className="space-y-8">
          <div className="space-y-4 text-center">
            <h1 className="text-2xl font-bold tracking-tight text-balance md:text-3xl lg:text-4xl">
              Dubai Housing Fee & Hidden Costs Calculator
            </h1>
            <p className="text-muted-foreground mx-auto max-w-2xl text-base text-pretty lg:text-lg">
              The listing says AED 80,000/year. That’s not what you’ll need on day one, and the 5% housing fee on your
              DEWA bill isn’t in it either. Enter your annual rent to see your monthly housing fee plus every deposit
              and upfront cost that comes with the move.
            </p>
          </div>

          <HiddenCostsCalculator />

          <ThemeToggle theme={theme} onChange={setTheme} />
        </div>
      </main>

      <footer className="text-muted-foreground border-t px-4 py-6 text-center text-sm">
        <p>
          Built by{' '}
          <a href={AUTHOR_URL} className="text-foreground underline underline-offset-2">
            Alexander Kadyrov
          </a>{' '}
          ·{' '}
          <a href={REPOSITORY_URL} className="text-foreground underline underline-offset-2">
            Source on GitHub
          </a>
        </p>
        <p className="mt-2">
          Also by Alexander:{' '}
          <a href={SAY42_URL} className="text-foreground underline underline-offset-2">
            Say42
          </a>
          , post on social media every day, even when your week gets busy.
        </p>
        <p className="mt-2 text-xs">
          Estimates only, not financial advice. Not affiliated with DEWA, the Dubai Land Department or any other UAE
          government entity.
        </p>
      </footer>
    </div>
  )
}
