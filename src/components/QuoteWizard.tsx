import { Fragment, useEffect, useRef, useState, type FormEvent, type ReactNode } from 'react'
import { HumanCheckError, sendRequest } from '../api'
import { legalPaths, whatsappUrl } from '../config'
import { useI18n } from '../i18n/context'
import type { Dict } from '../i18n/es'
import { prefersReducedMotion } from '../lib/motion'
import { HumanCheck, type HumanCheckHandle } from './HumanCheck'
import mascota from '../assets/images/mascota-cuerpo.webp'
import { EMAIL_RE, PLANS_RULES, REASONS, RECEIPT_RULES, SITES, STANDARDS } from '../lib/options'

/**
 * Asistente de cotización: una pregunta por pantalla. El estado vive aquí (React puro)
 * y al final se envía el mismo FormData que espera el backend.
 */

const STEPS = ['name', 'contact', 'standard', 'reason', 'site', 'description', 'review'] as const
/** Pasos de opciones (y la revisión): el foco va a la pregunta, no a la primera opción, para no dibujarle un recuadro. */
const FOCO_EN_PREGUNTA: ReadonlySet<string> = new Set(['standard', 'reason', 'site', 'review'])
type Step = (typeof STEPS)[number]
const LAST = STEPS.length - 1

interface Answers {
  nombre: string
  celular: string
  email: string
  normaAVerificar: string
  motivoSolicitud: string
  otroMotivo: string
  giroInstalacion: string
  otroGiro: string
  descripcion: string
  reciboCfe: File | null
  planos: File | null
  consent: boolean
  /** Campo trampa: las personas no lo ven; si llega relleno, es un bot. */
  website: string
}
type Errors = Partial<Record<keyof Answers, string>>
type Status = 'idle' | 'sending' | 'done' | 'error' | 'rejected'
type ChoiceKey = 'normaAVerificar' | 'motivoSolicitud' | 'giroInstalacion'
type FileKey = 'reciboCfe' | 'planos'
type Copy = Dict['quote']

const OTHER_REASON = REASONS.find(([key]) => key === 'other')?.[1] ?? ''
const OTHER_SITE = SITES.find(([key]) => key === 'other')?.[1] ?? ''
const FILE_RULES: Record<FileKey, typeof RECEIPT_RULES> = { reciboCfe: RECEIPT_RULES, planos: PLANS_RULES }

const EMPTY: Answers = {
  nombre: '',
  celular: '',
  email: '',
  normaAVerificar: STANDARDS[0][1],
  motivoSolicitud: '',
  otroMotivo: '',
  giroInstalacion: '',
  otroGiro: '',
  descripcion: '',
  reciboCfe: null,
  planos: null,
  consent: false,
  website: '',
}

const blank = (v: string) => v.trim() === ''

function validate(step: Step, a: Answers, e: Copy['errors']): Errors {
  const out: Errors = {}
  switch (step) {
    case 'name':
      if (blank(a.nombre)) out.nombre = e.required
      break
    case 'contact':
      if (blank(a.celular)) out.celular = e.required
      else if (phoneDigits(a.celular).length !== 10) out.celular = e.phone
      if (!blank(a.email) && !EMAIL_RE.test(a.email.trim())) out.email = e.email
      break
    case 'standard':
      if (!a.normaAVerificar) out.normaAVerificar = e.choose
      break
    case 'reason':
      if (!a.motivoSolicitud) out.motivoSolicitud = e.choose
      else if (a.motivoSolicitud === OTHER_REASON && blank(a.otroMotivo)) out.otroMotivo = e.required
      break
    case 'site':
      if (!a.giroInstalacion) out.giroInstalacion = e.choose
      else if (a.giroInstalacion === OTHER_SITE && blank(a.otroGiro)) out.otroGiro = e.required
      break
    case 'description':
      if (blank(a.descripcion)) out.descripcion = e.required
      break
    case 'review':
      if (!a.consent) out.consent = e.consent
      break
  }
  return out
}

function checkFile(file: File, rules: typeof RECEIPT_RULES, e: Copy['errors']) {
  const name = file.name.toLowerCase()
  if (!rules.exts.some((ext) => name.endsWith(ext))) return e.type
  if (file.size > rules.maxMb * 1024 * 1024) return e.size(rules.maxMb)
  return ''
}

/** Solo dígitos del celular: 10 máximo; si pegan "+52 …" o "52…" se descarta la lada del país. */
const phoneDigits = (value: string) => {
  const d = value.replace(/\D/g, '')
  return (d.length > 10 && d.startsWith('52') ? d.slice(2) : d).slice(0, 10)
}

/** 6641231221 → "(664) 123 1221" (se arma mientras se escribe). */
const maskPhone = (value: string) => {
  const d = phoneDigits(value)
  if (d.length === 0) return ''
  if (d.length <= 3) return `(${d}`
  if (d.length <= 6) return `(${d.slice(0, 3)}) ${d.slice(3)}`
  return `(${d.slice(0, 3)}) ${d.slice(3, 6)} ${d.slice(6)}`
}

function toFormData(a: Answers, humanToken: string) {
  const body = new FormData()
  body.append('nombre', a.nombre.trim())
  body.append('celular', phoneDigits(a.celular))
  body.append('email', a.email.trim())
  body.append('motivoSolicitud', a.motivoSolicitud)
  body.append('normaAVerificar', a.normaAVerificar)
  body.append('giroInstalacion', a.giroInstalacion)
  body.append('descripcion', a.descripcion.trim())
  // El backend espera "tienePlanos": se deduce de si se adjuntaron planos.
  body.append('tienePlanos', a.planos ? 'Si' : 'No')
  if (a.motivoSolicitud === OTHER_REASON) body.append('otroMotivo', a.otroMotivo.trim())
  if (a.giroInstalacion === OTHER_SITE) body.append('otroGiro', a.otroGiro.trim())
  if (a.reciboCfe) body.append('reciboCfe', a.reciboCfe)
  if (a.planos) body.append('planos', a.planos)
  if (humanToken) body.append('cf-turnstile-response', humanToken)
  return body
}

function Problem({ id, children }: { id: string; children?: string }) {
  if (!children) return null
  return (
    <p id={id} className="quote-error" role="alert">
      {children}
    </p>
  )
}

const Arrow = () => (
  <svg viewBox="0 0 20 20" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
    <path d="M4 10h11M11 5.5 15.5 10 11 14.5" />
  </svg>
)
const Check = () => (
  <svg viewBox="0 0 20 20" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
    <path d="m5 10.5 3.2 3.2L15 6.8" />
  </svg>
)

interface Option {
  value: string
  label: string
  note?: string
  /** Resto de la nota; en celular se omite para que las opciones quepan juntas. */
  more?: string
}

/** Opciones de respuesta única: filas de texto que avanzan al elegirlas. */
function Choices({ options, selected, error, onPick, other }: {
  options: Option[]
  selected: string
  error?: string
  onPick: (value: string) => void
  /** Campo de texto que aparece bajo la opción "Otro" cuando está elegida. */
  other?: { value: string; node: ReactNode }
}) {
  return (
    <div className={options.some((o) => o.note) ? 'quote-options' : 'quote-options quote-options--grid'} role="group" aria-labelledby="quote-q" aria-describedby={error ? 'quote-choice-error' : undefined}>
      {options.map((o) => {
        const on = o.value === selected
        return (
          <Fragment key={o.value}>
            <button
              type="button"
              className={o.note ? 'quote-option quote-option--noted' : 'quote-option'}
              aria-pressed={on}
              onClick={() => onPick(o.value)}
            >
              <span className="quote-option__label">{o.label}</span>
              {o.note && (
                <span className="quote-option__note">
                  {o.note}
                  {o.more && <span className="quote-option__more"> · {o.more}</span>}
                </span>
              )}
              <span className="quote-option__mark" aria-hidden="true">
                {on ? <Check /> : <Arrow />}
              </span>
            </button>
            {other && on && o.value === other.value && other.node}
          </Fragment>
        )
      })}
      <Problem id="quote-choice-error">{error}</Problem>
    </div>
  )
}

export function QuoteWizard() {
  const { t } = useI18n()
  const q = t.quote
  const [answers, setAnswers] = useState<Answers>(EMPTY)
  const [errors, setErrors] = useState<Errors>({})
  const [step, setStep] = useState(0)
  const [editing, setEditing] = useState(false)
  const [status, setStatus] = useState<Status>('idle')
  const [announce, setAnnounce] = useState('')
  const [attempt, setAttempt] = useState(0)
  const form = useRef<HTMLFormElement>(null)
  const human = useRef<HumanCheckHandle>(null)
  const moved = useRef(false)
  const timer = useRef(0)
  const id = STEPS[step]
  const stepLabel = (i: number) => q.stepOf(i + 1, STEPS.length)

  useEffect(() => () => window.clearTimeout(timer.current), [])

  // Tras cambiar de paso (no al cargar la página), el foco va al primer control.
  useEffect(() => {
    if (!moved.current) return
    moved.current = false
    const sheet = form.current
    const small = matchMedia('(max-width: 40rem)').matches
    sheet?.querySelector<HTMLElement>('[data-focus]')?.focus({ preventScroll: small })
    // En celular cada paso empieza con la hoja arriba, aunque el anterior fuera más largo.
    const top = sheet?.getBoundingClientRect().top ?? 0
    if (small && (top < 64 || top > 120)) sheet?.scrollIntoView({ block: 'start', behavior: 'instant' })
  }, [step, status])

  // Tras un intento fallido, el foco va al primer campo con error (o al primer control del paso).
  useEffect(() => {
    if (!attempt) return
    const root = form.current
    const target = root?.querySelector<HTMLElement>('[aria-invalid="true"]') ?? root?.querySelector<HTMLElement>('[data-focus]')
    target?.focus()
  }, [attempt])

  const set = <K extends keyof Answers>(key: K, value: Answers[K]) => {
    setAnswers((a) => ({ ...a, [key]: value }))
    setErrors((e) => (e[key] ? { ...e, [key]: undefined } : e))
  }

  const goto = (i: number) => {
    window.clearTimeout(timer.current)
    moved.current = true
    setErrors({})
    setStep(i)
    setAnnounce(`${stepLabel(i)}. ${q.questions[STEPS[i]]}`)
  }

  const showErrors = (found: Errors) => {
    setErrors(found)
    setAttempt((n) => n + 1)
  }

  const next = () => {
    const found = validate(id, answers, q.errors)
    if (Object.keys(found).length) return showErrors(found)
    setEditing(false)
    goto(editing ? LAST : step + 1)
  }

  const back = () => {
    setEditing(false)
    goto(step - 1)
  }

  const edit = (i: number) => {
    setEditing(true)
    goto(i)
  }

  const choose = (key: ChoiceKey, value: string, otherValue?: string) => {
    set(key, value)
    if (value === otherValue) return // "Otro" pide escribir antes de continuar
    const target = editing ? LAST : step + 1
    setEditing(false)
    window.clearTimeout(timer.current)
    // Pausa breve para que se vea la marca de elegido antes de avanzar.
    timer.current = window.setTimeout(() => goto(target), prefersReducedMotion() ? 0 : 260)
  }

  const pickFile = (key: FileKey, input: HTMLInputElement) => {
    const file = input.files?.[0]
    input.value = '' // permite volver a elegir el mismo archivo
    if (!file) return
    const problem = checkFile(file, FILE_RULES[key], q.errors)
    if (problem) setErrors((e) => ({ ...e, [key]: problem }))
    else set(key, file)
  }

  const send = async () => {
    const found = validate('review', answers, q.errors)
    if (Object.keys(found).length) return showErrors(found)
    if (answers.website) {
      moved.current = true
      setStatus('done')
      return
    }
    setStatus('sending')
    try {
      const token = (await human.current?.token()) ?? ''
      await sendRequest(toFormData(answers, token))
      moved.current = true
      setStatus('done')
    } catch (err) {
      setStatus(err instanceof HumanCheckError ? 'rejected' : 'error')
    } finally {
      human.current?.reset() // el token sirve una sola vez
    }
  }

  const onSubmit = (e: FormEvent) => {
    e.preventDefault()
    if (status === 'sending') return
    if (step === LAST) void send()
    else next()
  }

  const again = () => {
    setAnswers(EMPTY)
    setEditing(false)
    setStatus('idle')
    goto(0)
  }

  /** Props comunes de un campo de texto: valor, cambio y estado de error. */
  const text = (key: 'nombre' | 'celular' | 'email' | 'otroMotivo' | 'otroGiro' | 'descripcion') => ({
    id: `quote-${key}`,
    value: answers[key],
    onChange: (e: { target: { value: string } }) => set(key, e.target.value),
    'aria-invalid': errors[key] ? true : undefined,
    'aria-describedby': errors[key] ? `quote-${key}-error` : undefined,
  })

  const otherField = (key: 'otroMotivo' | 'otroGiro', label: string) => (
    <div className="quote-other">
      <label className="quote-label" htmlFor={`quote-${key}`}>
        {label}
      </label>
      <input className="quote-input quote-input--sm" type="text" autoFocus {...text(key)} />
      <Problem id={`quote-${key}-error`}>{errors[key]}</Problem>
    </div>
  )

  const reasonOptions = REASONS.map(([key, value]) => ({ value, label: q.reasons[key] }))
  const siteOptions = SITES.map(([key, value]) => ({ value, label: q.sites[key] }))
  const standardOptions = STANDARDS.map(([key, value]) => {
    const norm = t.about.norms.find((n) => n.code === value)
    return { value, label: q.standards[key], note: value, more: norm?.name }
  })

  const labelOf = (options: Option[], value: string, other: string, otherText: string) => {
    const label = options.find((o) => o.value === value)?.label ?? ''
    return value === other && otherText.trim() ? `${label}: ${otherText.trim()}` : label
  }

  const answer = (): ReactNode => {
    switch (id) {
      case 'name':
        return (
          <>
            <input className="quote-input" type="text" autoComplete="name" placeholder={q.namePh} aria-labelledby="quote-q" data-focus {...text('nombre')} />
            <Problem id="quote-nombre-error">{errors.nombre}</Problem>
          </>
        )
      case 'contact':
        return (
          <div className="quote-fields">
            <div>
              <label className="quote-label" htmlFor="quote-celular">
                {q.phone}
              </label>
              <input
                className="quote-input"
                type="tel"
                inputMode="tel"
                autoComplete="tel-national"
                placeholder={q.phonePh}
                data-focus
                {...text('celular')}
                onChange={(e) => set('celular', maskPhone(e.target.value))}
              />
              <Problem id="quote-celular-error">{errors.celular}</Problem>
            </div>
            <div>
              <label className="quote-label" htmlFor="quote-email">
                {q.email} <span>{q.optional}</span>
              </label>
              <input className="quote-input" type="email" autoComplete="email" placeholder={q.emailPh} {...text('email')} />
              <Problem id="quote-email-error">{errors.email}</Problem>
            </div>
          </div>
        )
      case 'standard':
        return (
          <Choices
            options={standardOptions}
            selected={answers.normaAVerificar}
            error={errors.normaAVerificar}
            onPick={(v) => choose('normaAVerificar', v)}
          />
        )
      case 'reason':
        return (
          <Choices
            options={reasonOptions}
            selected={answers.motivoSolicitud}
            error={errors.motivoSolicitud}
            onPick={(v) => choose('motivoSolicitud', v, OTHER_REASON)}
            other={{ value: OTHER_REASON, node: otherField('otroMotivo', q.reasonOther) }}
          />
        )
      case 'site':
        return (
          <Choices
            options={siteOptions}
            selected={answers.giroInstalacion}
            error={errors.giroInstalacion}
            onPick={(v) => choose('giroInstalacion', v, OTHER_SITE)}
            other={{ value: OTHER_SITE, node: otherField('otroGiro', q.siteOther) }}
          />
        )
      case 'description':
        return (
          <>
            <textarea className="quote-input quote-input--area" rows={4} placeholder={q.descriptionPh} aria-labelledby="quote-q" data-focus {...text('descripcion')} />
            <Problem id="quote-descripcion-error">{errors.descripcion}</Problem>
          </>
        )
      case 'review':
        return review()
    }
  }

  const review = () => {
    const standard = standardOptions.find((o) => o.value === answers.normaAVerificar)
    const rows: [number, string][] = [
      [0, answers.nombre.trim()],
      [1, [answers.celular.trim(), answers.email.trim()].filter(Boolean).join(' · ')],
      [2, standard ? `${standard.label} · ${standard.value}` : ''],
      [3, labelOf(reasonOptions, answers.motivoSolicitud, OTHER_REASON, answers.otroMotivo)],
      [4, labelOf(siteOptions, answers.giroInstalacion, OTHER_SITE, answers.otroGiro)],
      [5, answers.descripcion.trim()],
    ]
    const files: [FileKey, string, string][] = [
      ['reciboCfe', q.receipt, q.receiptHint],
      ['planos', q.plans, q.plansHint],
    ]
    const wa = whatsappUrl(t.contact.whatsappText)

    return (
      <div className="quote-review">
        <dl className="quote-sum">
          {rows.map(([i, value]) => (
            <div key={i}>
              <dt>{q.steps[i]}</dt>
              <dd className="quote-sum__value">{value}</dd>
              <dd>
                <button type="button" className="quote-edit" aria-label={q.editLabel(q.steps[i])} onClick={() => edit(i)}>
                  {q.edit}
                </button>
              </dd>
            </div>
          ))}
        </dl>

        <div className="quote-finish">
          <h4 className="quote-finish__title">{q.attachTitle}</h4>
          <p className="quote-finish__text">{q.attachText}</p>
          <div className="quote-files">
            {files.map(([key, label, hint]) => {
              const file = answers[key]
              return (
                <div key={key} className="quote-file">
                  <div>
                    <p id={`quote-${key}-label`} className="quote-file__name">
                      {label}
                    </p>
                    <p id={`quote-${key}-meta`} className="quote-file__meta">
                      {file ? file.name : hint}
                    </p>
                  </div>
                  <div className="quote-file__tools">
                    <input
                      id={`quote-${key}`}
                      className="quote-file__input"
                      type="file"
                      accept={FILE_RULES[key].exts.join(',')}
                      aria-labelledby={`quote-${key}-label`}
                      aria-describedby={errors[key] ? `quote-${key}-meta quote-${key}-error` : `quote-${key}-meta`}
                      aria-invalid={errors[key] ? true : undefined}
                      onChange={(e) => pickFile(key, e.currentTarget)}
                    />
                    <label htmlFor={`quote-${key}`} className="quote-file__pick">
                      {file ? q.change : q.pick}
                    </label>
                    {file && (
                      <button type="button" className="quote-file__remove" aria-label={q.removeLabel(file.name)} onClick={() => set(key, null)}>
                        {q.remove}
                      </button>
                    )}
                  </div>
                  <Problem id={`quote-${key}-error`}>{errors[key]}</Problem>
                </div>
              )
            })}
          </div>

          <div className="quote-consent">
            <input
              id="quote-consent"
              type="checkbox"
              checked={answers.consent}
              onChange={(e) => set('consent', e.target.checked)}
              aria-invalid={errors.consent ? true : undefined}
              aria-describedby={errors.consent ? 'quote-consent-error' : undefined}
            />
            <label htmlFor="quote-consent">
              {q.consentPre}
              <a href={legalPaths.privacy} target="_blank" rel="noopener">
                {q.consentLink}
                <span className="sr-only"> {t.ui.newTab}</span>
              </a>
            </label>
          </div>
          <Problem id="quote-consent-error">{errors.consent}</Problem>

          <HumanCheck ref={human} />

          {(status === 'error' || status === 'rejected') && (
            <div className="quote-alert" role="alert">
              <p className="quote-alert__title">{status === 'rejected' ? q.humanFailTitle : q.failTitle}</p>
              <p>
                {status === 'rejected' ? q.humanFailText : q.failText}{' '}
                {wa && (
                  <a href={wa} target="_blank" rel="noopener noreferrer">
                    {q.failCta}
                    <span className="sr-only"> {t.ui.newTab}</span>
                  </a>
                )}
              </p>
            </div>
          )}

          {actions()}
        </div>
      </div>
    )
  }

  const actions = () => (
    <div className={editing ? 'quote-actions quote-actions--edit' : 'quote-actions'}>
      <button type="submit" className="pill pill--lg pill--fill" disabled={status === 'sending'}>
        {step === LAST ? (status === 'sending' ? q.sending : q.submit) : editing ? q.save : q.next}
      </button>
      {step > 0 && (
        <button type="button" className="quote-back" onClick={back}>
          <span aria-hidden="true">← </span>
          {q.back}
        </button>
      )}
    </div>
  )

  return (
    <form ref={form} className={status === 'done' ? 'quote quote--done' : 'quote'} noValidate aria-labelledby="quote-title" onSubmit={onSubmit}>
      <div className="quote-trap" aria-hidden="true">
        <input type="text" name="website" tabIndex={-1} autoComplete="off" value={answers.website} onChange={(e) => set('website', e.target.value)} />
      </div>
      <p className="sr-only" aria-live="polite">
        {announce}
      </p>

      <div className="quote-head">
        <p id="quote-title" className="quote-head__title">
          {q.title}
        </p>
        {status !== 'done' && (
          <p className="quote-head__step" aria-hidden="true">
            {stepLabel(step)} <span>· {q.steps[step]}</span>
          </p>
        )}
      </div>

      {status === 'done' ? (
        <div className="quote-body quote-done" role="status">
          <div className="quote-done__text">
            <h3 className="quote-q" tabIndex={-1} data-focus>
              {q.doneTitle(answers.nombre.trim().split(/\s+/)[0] ?? '')}
            </h3>
            <p className="quote-hint">{q.doneText}</p>
            {answers.celular && <p className="quote-done__phone">{q.doneCall(answers.celular)}</p>}
            <button type="button" className="pill pill--lg pill--line" onClick={again}>
              {q.again}
            </button>
          </div>
          {/* La mascota sube desde el borde de la hoja, saluda y dice "¡Ya quedó!"; al pasar el puntero vuelve a saludar. */}
          <div className="quote-mascota" aria-hidden="true">
            <p className="quote-mascota__globo">{q.doneMascot}</p>
            <img className="quote-mascota__img" src={mascota} alt="" width={466} height={640} />
          </div>
        </div>
      ) : (
        <>
          <div
            className="quote-track"
            role="progressbar"
            aria-label={q.progress}
            aria-valuemin={1}
            aria-valuemax={STEPS.length}
            aria-valuenow={step + 1}
            aria-valuetext={stepLabel(step)}
          >
            <span style={{ transform: `scaleX(${(step + 1) / STEPS.length})` }} />
          </div>

          <div className="quote-body">
            <div key={id} className={`quote-step quote-step--${id}`}>
              <h3 id="quote-q" className="quote-q" tabIndex={FOCO_EN_PREGUNTA.has(id) ? -1 : undefined} data-focus={FOCO_EN_PREGUNTA.has(id) || undefined}>
                {q.questions[id]}
              </h3>
              <p className="quote-hint">{q.hints[id]}</p>
              <div className="quote-answer">{answer()}</div>
              {id !== 'review' && actions()}
            </div>
          </div>
        </>
      )}
    </form>
  )
}
