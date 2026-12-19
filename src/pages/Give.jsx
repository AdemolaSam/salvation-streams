import { useState } from 'react'
import { Check, Copy, ExternalLink } from 'lucide-react'
import Section from '../components/Section'
import Reveal from '../components/Reveal'
import SitePhoto from '../components/SitePhoto'
import Card from '../components/Card'
import Icon from '../components/Icon'
import Button from '../components/Button'
import { LoadError } from '../components/ContentStatus'
import { useContent } from '../data/ContentProvider'
import { brand } from '../data/siteContent'

const barColors = ['bg-primary', 'bg-ink', 'bg-ink-muted/40', 'bg-secondary', 'bg-primary-dark', 'bg-white/20']

function CopyButton({ text, label }) {
  const [copied, setCopied] = useState(false)
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(text)
      setCopied(true)
      setTimeout(() => setCopied(false), 2000)
    } catch {
      // Copying can be blocked by the browser; the number stays on screen to type in.
    }
  }
  return (
    <button
      type="button"
      onClick={copy}
      aria-label={copied ? `${label} copied` : `Copy ${label}`}
      className="inline-flex items-center gap-1.5 rounded-lg border border-white/20 px-3 py-2 text-sm font-semibold transition-colors hover:border-primary hover:text-primary"
    >
      {copied ? <Check size={16} /> : <Copy size={16} />}
      <span aria-live="polite">{copied ? 'Copied' : 'Copy'}</span>
    </button>
  )
}

function Account({ account }) {
  return (
    <li className="rounded-lg border border-white/10 bg-surface p-5">
      {account.label && <p className="text-xs font-semibold uppercase tracking-wider text-primary mb-2">{account.label}</p>}
      <p className="text-ink-muted text-sm">{account.bank}</p>
      <div className="flex flex-wrap items-center justify-between gap-3 my-1">
        <p className="font-heading text-2xl md:text-3xl tracking-wider tabular-nums break-all">{account.account_number}</p>
        <CopyButton text={account.account_number} label="account number" />
      </div>
      <p className="font-semibold">{account.account_name}</p>
      {account.details && <p className="text-ink-muted text-sm mt-3 whitespace-pre-line">{account.details}</p>}
    </li>
  )
}

function WaysToGive({ giving }) {
  const { accounts, online_url: onlineUrl, online_label: onlineLabel, funds } = giving
  if (!accounts.length && !onlineUrl) {
    return (
      <p className="text-ink-muted">
        Our giving details are being updated. Email{' '}
        <a href={`mailto:${brand.email}`} className="text-primary underline">{brand.email}</a> and we&rsquo;ll send them
        to you.
      </p>
    )
  }
  return (
    <>
      {accounts.length > 0 && (
        <>
          <p className="text-ink-muted mb-5">Send a transfer from your bank or banking app to {accounts.length > 1 ? 'any of these accounts' : 'this account'}.</p>
          <ul className="space-y-4">
            {accounts.map((account, i) => <Account key={i} account={account} />)}
          </ul>
        </>
      )}
      {onlineUrl && (
        <div className={accounts.length ? 'mt-8 pt-6 border-t border-white/10' : ''}>
          {accounts.length > 0 && <p className="text-ink-muted mb-4">Or give by card online:</p>}
          <Button href={onlineUrl} target="_blank" rel="noreferrer" className="w-full sm:w-auto px-8 py-4 text-lg">
            {onlineLabel || 'Give online'} <ExternalLink size={18} aria-hidden="true" />
          </Button>
        </div>
      )}
      {funds.length > 0 && (
        <div className="mt-8 pt-6 border-t border-white/10">
          <h3 className="font-heading font-bold text-lg mb-1">Designate Your Gift</h3>
          <p className="text-ink-muted text-sm mb-4">To support one fund, put its name in your transfer description.</p>
          <ul className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {funds.map((f, i) => (
              <li key={i} className="p-4 rounded-lg border border-white/15 flex items-start gap-3">
                <Icon name={f.icon} size={20} className="text-primary mt-0.5 shrink-0" />
                <div>
                  <h4 className="font-heading font-bold text-sm">{f.label}</h4>
                  {f.description && <p className="text-ink-muted text-xs mt-0.5">{f.description}</p>}
                </div>
              </li>
            ))}
          </ul>
        </div>
      )}
    </>
  )
}

export default function Give() {
  const { status, giving } = useContent()

  return (
    <Section className="bg-surface">
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-10 mb-14 items-center">
        <div>
          <span className="eyebrow mb-4">Generosity</span>
          <h1 className="text-4xl md:text-6xl font-bold mb-4">Flow with Purpose.</h1>
          <p className="text-ink-muted text-lg">
            Your generous contribution is the living water that nourishes communities in need. Choose how you want
            to make an impact today.
          </p>
        </div>
        <div className="relative rounded-card overflow-hidden h-56 md:h-64 shadow-lift group">
          <SitePhoto slot="give" alt="Hands cupped to receive flowing water, symbolizing giving" className="w-full h-full transition-transform duration-700 ease-enter group-hover:scale-105" />
          <div className="absolute inset-0 bg-navy/60 flex items-end p-6">
            <p className="text-white italic text-sm md:text-base">
              &ldquo;Whoever believes in me, as Scripture has said, rivers of living water will flow from within them.&rdquo;
            </p>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-[1fr_380px] gap-8">
        <div className="bg-surface-container rounded-card border border-white/10 p-6 md:p-8 shadow-card">
          <h2 className="text-2xl font-bold mb-2">Ways to Give</h2>
          {status === 'loading' && <div aria-hidden="true" className="h-64 rounded-lg bg-surface-container-high animate-pulse" />}
          {status === 'error' && <LoadError what="giving details" />}
          {status === 'ready' && <WaysToGive giving={giving} />}
        </div>

        {/* Transparency sidebar */}
        {status === 'ready' && (giving.breakdown.length > 0 || giving.note) && (
          <div className="space-y-6">
            {giving.breakdown.length > 0 && (
              <Reveal>
                <Card hoverable={false} className="p-6">
                  <h4 className="font-heading font-bold mb-4">Where Your Money Goes</h4>
                  <div className="space-y-4 mb-4">
                    {giving.breakdown.map((b, i) => (
                      <div key={i}>
                        <h5 className="font-heading font-semibold text-sm">{b.percent}% {b.label}</h5>
                        {b.description && <p className="text-ink-muted text-xs">{b.description}</p>}
                      </div>
                    ))}
                  </div>
                  <div className="flex h-2.5 rounded-full overflow-hidden bg-surface-container-high" aria-hidden="true">
                    {giving.breakdown.map((b, i) => (
                      <div key={i} className={barColors[i % barColors.length]} style={{ width: `${b.percent}%` }} />
                    ))}
                  </div>
                </Card>
              </Reveal>
            )}
            {giving.note && (
              <Reveal delay={120}>
                <Card className="p-6">
                  <p className="italic text-ink-muted text-sm mb-2">&ldquo;A small ripple creates a big wave.&rdquo;</p>
                  <p className="text-xs text-ink-muted">{giving.note}</p>
                </Card>
              </Reveal>
            )}
          </div>
        )}
      </div>
    </Section>
  )
}
