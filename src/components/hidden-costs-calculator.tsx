import { AlertTriangle, Calculator } from 'lucide-react'
import { useState } from 'react'
import {
  BROKER_PERCENTAGE_OPTIONS,
  brokerFeeWithVat,
  CHEQUE_OPTIONS,
  COOLING_DEPOSIT,
  calculate,
  DEWA_CONNECTION,
  fmt,
  type HiddenCostsInput,
  parseRent,
} from '../lib/calculator'
import { BUDGET_PLANNER_URL, GUIDE_URL } from '../lib/site'
import { Badge } from './ui/badge'
import { Button } from './ui/button'
import { Card, CardContent, CardHeader, CardTitle } from './ui/card'
import { Input } from './ui/input'
import { Label } from './ui/label'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from './ui/select'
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

const RENT_ERROR = 'Enter the rent as a number, such as 80,000.'
const EMPTY_HINT = 'Enter your annual rent to see your total.'

function LineItem({
  label,
  value,
  hidden,
  total,
  className = '',
}: {
  label: string
  value: string
  hidden?: boolean
  total?: boolean
  className?: string
}) {
  return (
    <div
      className={`flex items-start justify-between gap-3 py-1.5 ${total ? 'mt-2 border-t pt-3 font-semibold' : ''} ${className}`}
    >
      <dt className="min-w-0">
        <span className={`block text-sm leading-snug ${total ? '' : 'text-muted-foreground'}`}>{label}</span>
        {hidden && (
          <Badge
            variant="outline"
            className="mt-0.5 border-amber-400 px-1.5 py-0 font-medium text-amber-700 dark:border-amber-500 dark:text-amber-400"
          >
            hidden cost
          </Badge>
        )}
      </dt>
      <dd className="shrink-0 text-sm tabular-nums">{value}</dd>
    </div>
  )
}

function SegmentedControl({
  legend,
  name,
  options,
  value,
  onChange,
}: {
  legend: string
  name: string
  options: { label: string; value: string }[]
  value: string
  onChange: (v: string) => void
}) {
  return (
    <fieldset>
      <legend className="mb-2 text-sm leading-none font-medium">{legend}</legend>
      <div className="bg-muted flex rounded-lg p-1">
        {options.map((opt) => (
          <label
            key={opt.value}
            className="has-checked:bg-primary has-checked:text-primary-foreground has-focus-visible:ring-ring relative flex-1 cursor-pointer rounded-sm px-3 py-1.5 text-center text-sm font-medium has-focus-visible:ring-[3px] forced-colors:has-checked:bg-[Highlight] forced-colors:has-checked:text-[HighlightText] forced-colors:has-focus-visible:outline-2"
          >
            <input
              type="radio"
              name={name}
              value={opt.value}
              checked={value === opt.value}
              onChange={() => onChange(opt.value)}
              className="sr-only"
            />
            {opt.label}
          </label>
        ))}
      </div>
    </fieldset>
  )
}

export function HiddenCostsCalculator() {
  const [input, setInput] = useState<HiddenCostsInput>(DEFAULT_INPUT)
  const [rentText, setRentText] = useState(String(DEFAULT_INPUT.annualRent))
  const result = calculate(input)

  function patch(updates: Partial<HiddenCostsInput>) {
    setInput((prev) => ({ ...prev, ...updates }))
  }

  const hasRent = input.annualRent > 0
  const rentError = parseRent(rentText) === null
  const coolingEstimate = fmt(COOLING_DEPOSIT[input.propertyType])

  let announcement = EMPTY_HINT
  if (rentError) announcement = RENT_ERROR
  else if (hasRent) {
    announcement = `You need AED ${fmt(result.totalUpfront)} before getting your keys. Real monthly cost AED ${fmt(result.actualMonthly)}.`
  }

  return (
    <div className="space-y-6">
      <p role="status" className="sr-only">
        {announcement}
      </p>
      <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-2">
        {/* ── Inputs ── */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-base">
              <Calculator className="text-muted-foreground h-4 w-4" />
              Your property details
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-5">
            {/* Property type */}
            <SegmentedControl
              legend="Property type"
              name="property-type"
              options={[
                { label: 'Apartment', value: 'apartment' },
                { label: 'Villa', value: 'villa' },
              ]}
              value={input.propertyType}
              onChange={(v) => patch({ propertyType: v as HiddenCostsInput['propertyType'] })}
            />

            {/* Annual rent + cheques */}
            <div className="grid grid-cols-1 items-start gap-3 sm:grid-cols-2">
              <div className="space-y-2">
                <Label htmlFor="annual-rent">Annual rent (AED)</Label>
                <Input
                  id="annual-rent"
                  name="annual-rent"
                  inputMode="decimal"
                  autoComplete="off"
                  placeholder="80,000"
                  value={rentText}
                  onChange={(e) => {
                    setRentText(e.target.value)
                    patch({ annualRent: parseRent(e.target.value) ?? 0 })
                  }}
                  aria-invalid={rentError}
                  aria-describedby={rentError ? 'annual-rent-error' : undefined}
                />
                {rentError && (
                  <p id="annual-rent-error" className="text-destructive text-xs">
                    {RENT_ERROR}
                  </p>
                )}
              </div>

              <div className="space-y-2">
                <Label htmlFor="cheques">Cheques</Label>
                <Select
                  value={String(input.numberOfCheques)}
                  onValueChange={(v) => patch({ numberOfCheques: Number(v) })}
                >
                  <SelectTrigger id="cheques">
                    <SelectValue>
                      {input.numberOfCheques} {input.numberOfCheques === 1 ? 'cheque' : 'cheques'}
                    </SelectValue>
                  </SelectTrigger>
                  <SelectContent>
                    {CHEQUE_OPTIONS.map((n) => (
                      <SelectItem key={n} value={String(n)}>
                        {n} {n === 1 ? 'cheque' : 'cheques'}
                        {hasRent && ` — AED ${fmt(Math.round(input.annualRent / n))}${n === 1 ? '' : ' each'}`}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>

            {/* District cooling */}
            <div className="flex items-center justify-between gap-3">
              <div>
                <Label htmlFor="cooling">District cooling</Label>
                <p className="text-muted-foreground text-xs">
                  Adds an estimated AED {coolingEstimate} deposit. Empower charges AED 1,000–3,000 by unit size.
                </p>
              </div>
              <Switch
                id="cooling"
                checked={input.hasDistrictCooling}
                onCheckedChange={(v) => patch({ hasDistrictCooling: v })}
              />
            </div>

            {/* Furnished */}
            <div className="flex items-center justify-between gap-3">
              <div>
                <Label htmlFor="furnished">Furnished property</Label>
                <p className="text-muted-foreground text-xs">Security deposit increases from 5% to 10%</p>
              </div>
              <Switch id="furnished" checked={input.isFurnished} onCheckedChange={(v) => patch({ isFurnished: v })} />
            </div>

            {/* Broker */}
            <div className="space-y-3">
              <div className="flex items-center justify-between gap-3">
                <div>
                  <Label htmlFor="broker">Broker commission</Label>
                  <p className="text-muted-foreground text-xs">Typically 5% of annual rent, plus 5% VAT</p>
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
                        {pct}%{hasRent && ` — AED ${fmt(brokerFeeWithVat(input.annualRent, pct))} with VAT`}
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
          <Card>
            <CardContent>
              <div className="space-y-1 text-center">
                <p className="text-muted-foreground text-sm">You need before getting your keys</p>
                <p className="text-4xl font-bold tracking-tight wrap-anywhere tabular-nums">
                  {hasRent ? `AED ${fmt(result.totalUpfront)}` : '—'}
                </p>
                {!hasRent && <p className="text-muted-foreground text-sm">{EMPTY_HINT}</p>}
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
          <Card>
            <CardHeader>
              <CardTitle className="text-sm font-medium">Move-in cost breakdown</CardTitle>
            </CardHeader>
            <CardContent>
              <dl>
                <LineItem
                  label={`First cheque (1 of ${input.numberOfCheques})`}
                  value={hasRent ? `AED ${fmt(result.firstCheque)}` : '—'}
                  className="mb-1 border-b pb-2.5"
                />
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
                <LineItem
                  label="DEWA connection (approx.)"
                  value={hasRent ? `AED ${fmt(result.dewaConnection)}` : '—'}
                  hidden
                />
                {input.hasDistrictCooling && (
                  <LineItem
                    label="District cooling deposit (est.)"
                    value={hasRent ? `AED ${fmt(result.coolingDeposit)}` : '—'}
                    hidden
                  />
                )}
                <LineItem
                  label="Ejari registration (online)"
                  value={hasRent ? `AED ${fmt(result.ejari)}` : '—'}
                  hidden
                />
                {input.hasBroker && (
                  <LineItem
                    label={`Broker commission (${input.brokerPercentage}% + VAT)`}
                    value={hasRent ? `AED ${fmt(result.brokerFee)}` : '—'}
                    hidden
                  />
                )}
                <LineItem label="Total upfront" value={hasRent ? `AED ${fmt(result.totalUpfront)}` : '—'} total />
              </dl>
            </CardContent>
          </Card>

          {/* Monthly hidden cost */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-sm font-medium">
                <AlertTriangle className="h-4 w-4 text-amber-500" />
                Monthly cost reality
              </CardTitle>
            </CardHeader>
            <CardContent>
              <dl>
                <LineItem label="Advertised rent" value={hasRent ? `AED ${fmt(result.advertisedMonthly)}/mo` : '—'} />
                <LineItem
                  label="Housing fee (5% of rent, via DEWA bill)"
                  value={hasRent ? `AED ${fmt(result.housingFee)}/mo` : '—'}
                  hidden
                />
                <LineItem
                  label="Real monthly cost"
                  value={hasRent ? `AED ${fmt(result.actualMonthly)}/mo` : '—'}
                  total
                />
              </dl>
            </CardContent>
          </Card>
        </div>
      </div>

      {/* Assumptions note */}
      <p className="text-muted-foreground mx-auto max-w-prose text-center text-xs text-pretty">
        Based on 2026 Dubai rates, checked in December 2026. DEWA deposit: AED 2,000 (apartment) / AED 4,000 (villa).
        DEWA connection: about AED {DEWA_CONNECTION.apartment} (apartment) / AED {DEWA_CONNECTION.villa} (villa).
        District cooling deposit (estimate based on Empower): AED {fmt(COOLING_DEPOSIT.apartment)} (apartment) / AED{' '}
        {fmt(COOLING_DEPOSIT.villa)} (villa) — Emicool varies by building. Ejari via Dubai REST app: AED 177.75,
        rounded. Broker commission includes 5% VAT; some brokers have a minimum fee, often AED 5,000. Housing fee: 5%
        annual rent ÷ 12, added to DEWA bill monthly.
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
            <a href={GUIDE_URL}>Read the guide</a>
          </Button>
        </div>
      </div>
    </div>
  )
}
