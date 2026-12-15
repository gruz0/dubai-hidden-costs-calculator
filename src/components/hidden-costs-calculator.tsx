import { AlertTriangle, Calculator } from 'lucide-react'
import { useState } from 'react'
import { BROKER_PERCENTAGE_OPTIONS, CHEQUE_OPTIONS, calculate, fmt, type HiddenCostsInput } from '../lib/calculator'
import { BUDGET_PLANNER_URL, GUIDE_URL } from '../lib/site'
import { Badge } from './ui/badge'
import { Button } from './ui/button'
import { Card, CardContent, CardHeader, CardTitle } from './ui/card'
import { Input } from './ui/input'
import { Label } from './ui/label'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from './ui/select'
import { Separator } from './ui/separator'
import { Switch } from './ui/switch'

const DEFAULT_INPUT: HiddenCostsInput = {
  annualRent: 80000,
  numberOfCheques: 4,
  propertyType: 'apartment',
  hasDistrictCooling: false,
  hasBroker: true,
  brokerPercentage: 5,
  isFurnished: false,
}

function LineItem({
  label,
  value,
  hidden,
  dimmed,
  bold,
}: {
  label: string
  value: string
  hidden?: boolean
  dimmed?: boolean
  bold?: boolean
}) {
  return (
    <div className={`flex items-start justify-between gap-3 py-1.5 ${dimmed ? 'opacity-40' : ''}`}>
      <div className="min-w-0">
        <p className={`text-sm leading-snug ${bold ? 'font-semibold' : 'text-muted-foreground'}`}>{label}</p>
        {hidden && (
          <Badge
            variant="outline"
            className="mt-0.5 border-amber-400 px-1.5 py-0 text-[10px] font-medium text-amber-700 dark:border-amber-500 dark:text-amber-400"
          >
            hidden cost
          </Badge>
        )}
      </div>
      <span className={`shrink-0 text-sm tabular-nums ${bold ? 'font-semibold' : ''}`}>{value}</span>
    </div>
  )
}

function SegmentedControl({
  options,
  value,
  onChange,
}: {
  options: { label: string; value: string }[]
  value: string
  onChange: (v: string) => void
}) {
  return (
    <div className="bg-muted flex rounded-lg p-1">
      {options.map((opt) => (
        <button
          key={opt.value}
          type="button"
          onClick={() => onChange(opt.value)}
          className={`flex-1 rounded-md px-3 py-1.5 text-sm font-medium transition-all ${
            value === opt.value
              ? 'bg-background text-foreground shadow-sm'
              : 'text-muted-foreground hover:text-foreground'
          }`}
        >
          {opt.label}
        </button>
      ))}
    </div>
  )
}

export function HiddenCostsCalculator() {
  const [input, setInput] = useState<HiddenCostsInput>(DEFAULT_INPUT)
  const result = calculate(input)

  function patch(updates: Partial<HiddenCostsInput>) {
    setInput((prev) => ({ ...prev, ...updates }))
  }

  const hasRent = input.annualRent > 0

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        {/* ── Inputs ── */}
        <Card>
          <CardHeader className="pb-4">
            <CardTitle className="flex items-center gap-2 text-base">
              <Calculator className="text-muted-foreground h-4 w-4" />
              Your apartment details
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-5">
            {/* Property type */}
            <div className="space-y-2">
              <Label>Property type</Label>
              <SegmentedControl
                options={[
                  { label: 'Apartment', value: 'apartment' },
                  { label: 'Villa', value: 'villa' },
                ]}
                value={input.propertyType}
                onChange={(v) => patch({ propertyType: v as HiddenCostsInput['propertyType'] })}
              />
            </div>

            {/* Annual rent + cheques */}
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-2">
                <Label htmlFor="annual-rent">Annual rent (AED)</Label>
                <div className="relative">
                  <Input
                    id="annual-rent"
                    type="number"
                    min={0}
                    step={1000}
                    placeholder="80,000"
                    value={input.annualRent || ''}
                    onChange={(e) => patch({ annualRent: Number(e.target.value) })}
                    className="pr-14"
                  />
                  <span className="text-muted-foreground absolute top-1/2 right-3 -translate-y-1/2 text-sm">AED</span>
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="cheques">Cheques</Label>
                <Select
                  value={String(input.numberOfCheques)}
                  onValueChange={(v) => patch({ numberOfCheques: Number(v) })}
                >
                  <SelectTrigger id="cheques">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {CHEQUE_OPTIONS.map((n) => (
                      <SelectItem key={n} value={String(n)}>
                        {n} {n === 1 ? 'cheque' : 'cheques'} — AED {fmt(Math.round(input.annualRent / n))} each
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>

            {/* District cooling */}
            <div className="flex items-center justify-between">
              <div>
                <Label htmlFor="cooling">District cooling</Label>
                <p className="text-muted-foreground text-xs">Empower: AED 1,000–3,000 depending on unit size</p>
              </div>
              <Switch
                id="cooling"
                checked={input.hasDistrictCooling}
                onCheckedChange={(v) => patch({ hasDistrictCooling: v })}
              />
            </div>

            {/* Furnished */}
            <div className="flex items-center justify-between">
              <div>
                <Label htmlFor="furnished">Furnished apartment</Label>
                <p className="text-muted-foreground text-xs">Security deposit increases from 5% to 10%</p>
              </div>
              <Switch id="furnished" checked={input.isFurnished} onCheckedChange={(v) => patch({ isFurnished: v })} />
            </div>

            {/* Broker */}
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <div>
                  <Label htmlFor="broker">Broker commission</Label>
                  <p className="text-muted-foreground text-xs">Typically 5% of annual rent</p>
                </div>
                <Switch id="broker" checked={input.hasBroker} onCheckedChange={(v) => patch({ hasBroker: v })} />
              </div>
              {input.hasBroker && (
                <Select
                  value={String(input.brokerPercentage)}
                  onValueChange={(v) => patch({ brokerPercentage: Number(v) })}
                >
                  <SelectTrigger aria-label="Broker commission rate">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {BROKER_PERCENTAGE_OPTIONS.map((pct) => (
                      <SelectItem key={pct} value={String(pct)}>
                        {pct}% — AED {fmt(Math.round(input.annualRent * (pct / 100)))}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              )}
            </div>
          </CardContent>
        </Card>

        {/* ── Results ── */}
        <div className="space-y-4">
          {/* Hero number */}
          <Card className={!hasRent ? 'opacity-50' : ''}>
            <CardContent className="pt-6">
              <div className="space-y-1 text-center">
                <p className="text-muted-foreground text-sm">You need before getting your keys</p>
                <p className="text-4xl font-bold tracking-tight">{hasRent ? `AED ${fmt(result.totalUpfront)}` : '—'}</p>
                {hasRent && result.hiddenExtras > 0 && (
                  <p className="text-muted-foreground text-sm">
                    of which{' '}
                    <span className="font-semibold text-amber-700 dark:text-amber-400">
                      AED {fmt(result.hiddenExtras)} are hidden extras
                    </span>{' '}
                    on top of your first cheque
                  </p>
                )}
              </div>
            </CardContent>
          </Card>

          {/* Breakdown */}
          <Card className={!hasRent ? 'opacity-50' : ''}>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium">Move-in cost breakdown</CardTitle>
            </CardHeader>
            <CardContent className="space-y-0">
              <LineItem
                label={`First cheque (1 of ${input.numberOfCheques})`}
                value={hasRent ? `AED ${fmt(result.firstCheque)}` : '—'}
              />
              <Separator className="my-1" />
              <LineItem
                label={`Security deposit (${result.securityDepositRate * 100}%)`}
                value={hasRent ? `AED ${fmt(result.securityDeposit)}` : '—'}
                hidden
              />
              <LineItem
                label={`DEWA deposit (${input.propertyType})`}
                value={hasRent ? `AED ${fmt(result.dewaDeposit)}` : '—'}
                hidden
              />
              {input.hasDistrictCooling && (
                <LineItem
                  label="District cooling deposit (est.)"
                  value={hasRent ? `AED ${fmt(result.coolingDeposit)}` : '—'}
                  hidden
                />
              )}
              <LineItem label="Ejari registration (online)" value={hasRent ? `AED ${fmt(result.ejari)}` : '—'} hidden />
              {input.hasBroker && (
                <LineItem
                  label={`Broker commission (${input.brokerPercentage}%)`}
                  value={hasRent ? `AED ${fmt(result.brokerFee)}` : '—'}
                  hidden
                />
              )}
              <Separator className="my-2" />
              <LineItem label="Total upfront" value={hasRent ? `AED ${fmt(result.totalUpfront)}` : '—'} bold />
            </CardContent>
          </Card>

          {/* Monthly hidden cost */}
          <Card className={!hasRent ? 'opacity-50' : ''}>
            <CardHeader className="pb-2">
              <CardTitle className="flex items-center gap-2 text-sm font-medium">
                <AlertTriangle className="h-4 w-4 text-amber-500" />
                Monthly cost reality
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-0">
              <LineItem label="Advertised rent" value={hasRent ? `AED ${fmt(result.advertisedMonthly)}/mo` : '—'} />
              <LineItem
                label="Housing fee (5% of rent, via DEWA bill)"
                value={hasRent ? `AED ${fmt(result.housingFee)}/mo` : '—'}
                hidden
              />
              <Separator className="my-2" />
              <LineItem label="Real monthly cost" value={hasRent ? `AED ${fmt(result.actualMonthly)}/mo` : '—'} bold />
            </CardContent>
          </Card>
        </div>
      </div>

      {/* Assumptions note */}
      <p className="text-muted-foreground text-center text-xs">
        Based on 2026 Dubai rates. DEWA deposit: AED 2,000 (apartment) / AED 4,000 (villa). District cooling deposit
        (Empower): AED 1,000–1,500 (apartment) / AED 3,000 (villa) — Emicool varies by building. Ejari via Dubai REST
        app: AED 120. Housing fee: 5% annual rent ÷ 12, added to DEWA bill monthly.
      </p>

      {/* Where to go next */}
      <div className="grid grid-cols-1 gap-4 pt-8 sm:grid-cols-2">
        <div className="bg-card flex flex-col gap-3.5 rounded-xl border p-6 md:p-8">
          <h2 className="text-lg font-bold">Want the full picture?</h2>
          <p className="text-muted-foreground text-sm leading-relaxed">
            Add transport, food, utilities, and more to see your complete monthly budget.
          </p>
          <Button asChild className="mt-auto w-full sm:w-fit">
            <a href={BUDGET_PLANNER_URL}>Dubai Budget Planner</a>
          </Button>
        </div>

        <div className="bg-card flex flex-col gap-3.5 rounded-xl border p-6 md:p-8">
          <h2 className="text-lg font-bold">Why do these costs exist?</h2>
          <p className="text-muted-foreground text-sm leading-relaxed">
            The full guide to cheques, deposits, and hidden fees in Dubai rentals.
          </p>
          <Button asChild variant="outline" className="mt-auto w-full sm:w-fit">
            <a href={GUIDE_URL}>Read the Guide</a>
          </Button>
        </div>
      </div>
    </div>
  )
}
