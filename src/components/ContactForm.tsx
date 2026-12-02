import { useRef, useState, type ReactNode } from 'react'
import { useForm, useWatch, type FieldErrors, type UseFormRegisterReturn } from 'react-hook-form'
import { sendRequest } from '../api'
import { legalPaths, whatsappUrl } from '../config'
import { useI18n } from '../i18n/context'
import { EMAIL_RE, PHONE_RE, PLANS_RULES, REASONS, RECEIPT_RULES, SITES, STANDARDS } from '../lib/options'

interface Values {
  website: string
  nombre: string
  celular: string
  email: string
  motivoSolicitud: string
  otroMotivo: string
  normaAVerificar: string
  giroInstalacion: string
  otroGiro: string
  descripcion: string
  reciboCfe: FileList | null
  tienePlanos: string
  planos: FileList | null
  consent: boolean
}

type Status = 'idle' | 'sending' | 'done' | 'error'

const FIRST_STEP = ['nombre', 'celular', 'email'] as const

function Field({ id, label, optional, hint, error, children }: {
  id: string
  label: string
  optional?: string
  hint?: string
  error?: string
  children: ReactNode
}) {
  return (
    <div className="field">
      <label htmlFor={id}>
        {label} {optional && <span className="opt">{optional}</span>}
      </label>
      {children}
      {hint && <p className="hint">{hint}</p>}
      {error && (
        <p id={`${id}-error`} className="error" role="alert">
          {error}
        </p>
      )}
    </div>
  )
}

function Radio({ reg, value, label }: { reg: UseFormRegisterReturn; value: string; label: string }) {
  return (
    <label>
      <input type="radio" value={value} {...reg} />
      {label}
    </label>
  )
}

export function ContactForm() {
  const { t } = useI18n()
  const f = t.form
  const [step, setStep] = useState(0)
  const [status, setStatus] = useState<Status>('idle')
  const heading = useRef<HTMLHeadingElement>(null)

  const {
    register,
    handleSubmit,
    trigger,
    reset,
    control,
    formState: { errors },
  } = useForm<Values>({ mode: 'onTouched', defaultValues: { tienePlanos: '', consent: false } })

  const reason = useWatch({ control, name: 'motivoSolicitud' })
  const site = useWatch({ control, name: 'giroInstalacion' })
  const hasPlans = useWatch({ control, name: 'tienePlanos' })

  const goTo = (next: number) => {
    setStep(next)
    requestAnimationFrame(() => heading.current?.focus())
  }

  const required = { required: f.errors.required }
  const notBlank = { ...required, validate: (v: string) => v.trim() !== '' || f.errors.required }
  const invalid = (name: keyof Values) =>
    errors[name] ? { 'aria-invalid': true as const, 'aria-describedby': `${name}-error` } : {}

  const checkFile = (rules: typeof RECEIPT_RULES) => (files: FileList | null) => {
    const file = files?.[0]
    if (!file) return true
    const name = file.name.toLowerCase()
    if (!rules.exts.some((ext) => name.endsWith(ext))) return f.errors.type
    if (file.size > rules.maxMb * 1024 * 1024) return f.errors.size(rules.maxMb)
    return true
  }

  const next = async () => {
    if (await trigger([...FIRST_STEP])) goTo(1)
  }

  const onInvalid = (errs: FieldErrors<Values>) => {
    if (FIRST_STEP.some((name) => errs[name])) goTo(0)
  }

  const submit = async (data: Values) => {
    if (data.website) {
      setStatus('done') // campo trampa rellenado: es un bot
      return
    }
    setStatus('sending')
    try {
      const body = new FormData()
      body.append('nombre', data.nombre.trim())
      body.append('celular', data.celular)
      body.append('email', data.email.trim())
      body.append('motivoSolicitud', data.motivoSolicitud)
      body.append('normaAVerificar', data.normaAVerificar)
      body.append('giroInstalacion', data.giroInstalacion)
      body.append('descripcion', data.descripcion.trim())
      body.append('tienePlanos', data.tienePlanos)
      if (data.motivoSolicitud === 'Otro') body.append('otroMotivo', data.otroMotivo.trim())
      if (data.giroInstalacion === 'otro') body.append('otroGiro', data.otroGiro.trim())
      if (data.reciboCfe?.[0]) body.append('reciboCfe', data.reciboCfe[0])
      if (data.tienePlanos === 'Si' && data.planos?.[0]) body.append('planos', data.planos[0])
      await sendRequest(body)
      setStatus('done')
    } catch {
      setStatus('error')
    }
  }

  const again = () => {
    reset()
    setStatus('idle')
    goTo(0)
  }

  if (status === 'done') {
    return (
      <div className="block done" role="status">
        <h3>{f.doneTitle}</h3>
        <p>{f.doneText}</p>
        <button type="button" className="pill pill--line" onClick={again}>
          {f.again}
        </button>
      </div>
    )
  }

  return (
    <form className="block" noValidate onSubmit={(e) => void handleSubmit(submit, onInvalid)(e)} aria-labelledby="form-title">
      <div className="form-head">
        <h3 id="form-title" ref={heading} tabIndex={-1}>
          {f.title}
        </h3>
        <span>
          {f.stepOf(step + 1)} · {f.steps[step]}
        </span>
      </div>

      <div className="trap" aria-hidden="true">
        <input type="text" tabIndex={-1} autoComplete="off" {...register('website')} />
      </div>

      <div className="form-body" hidden={step !== 0}>
        <Field id="nombre" label={f.name} error={errors.nombre?.message}>
          <input id="nombre" className="input" type="text" autoComplete="name" placeholder={f.namePh} {...invalid('nombre')} {...register('nombre', notBlank)} />
        </Field>
        <div className="row row--2">
          <Field id="celular" label={f.phone} error={errors.celular?.message}>
            <input
              id="celular"
              className="input"
              type="tel"
              inputMode="tel"
              autoComplete="tel"
              placeholder={f.phonePh}
              {...invalid('celular')}
              {...register('celular', { ...required, pattern: { value: PHONE_RE, message: f.errors.phone } })}
            />
          </Field>
          <Field id="email" label={f.email} optional={f.optional} error={errors.email?.message}>
            <input
              id="email"
              className="input"
              type="email"
              autoComplete="email"
              placeholder={f.emailPh}
              {...invalid('email')}
              {...register('email', { pattern: { value: EMAIL_RE, message: f.errors.email } })}
            />
          </Field>
        </div>
      </div>

      <div className="form-body" hidden={step !== 1}>
        <fieldset className="fieldset">
          <legend>{f.reason}</legend>
          <div className="options">
            {REASONS.map(([key, value]) => (
              <Radio key={key} value={value} label={f.reasons[key]} reg={register('motivoSolicitud', required)} />
            ))}
          </div>
          {errors.motivoSolicitud && <p className="error">{errors.motivoSolicitud.message}</p>}
        </fieldset>
        {reason === 'Otro' && (
          <Field id="otroMotivo" label={f.reasonOther} error={errors.otroMotivo?.message}>
            <input id="otroMotivo" className="input" type="text" {...invalid('otroMotivo')} {...register('otroMotivo', notBlank)} />
          </Field>
        )}

        <fieldset className="fieldset">
          <legend>{f.standard}</legend>
          <div className="options options--inline">
            {STANDARDS.map(([key, value]) => (
              <Radio key={key} value={value} label={f.standards[key]} reg={register('normaAVerificar', required)} />
            ))}
          </div>
          {errors.normaAVerificar && <p className="error">{errors.normaAVerificar.message}</p>}
        </fieldset>

        <Field id="giroInstalacion" label={f.site} error={errors.giroInstalacion?.message}>
          <div className="select">
            <select id="giroInstalacion" className="input" defaultValue="" {...invalid('giroInstalacion')} {...register('giroInstalacion', required)}>
              <option value="" disabled>
                {f.sitePh}
              </option>
              {SITES.map(([key, value]) => (
                <option key={key} value={value}>
                  {f.sites[key]}
                </option>
              ))}
            </select>
          </div>
        </Field>
        {site === 'otro' && (
          <Field id="otroGiro" label={f.siteOther} error={errors.otroGiro?.message}>
            <input id="otroGiro" className="input" type="text" {...invalid('otroGiro')} {...register('otroGiro', notBlank)} />
          </Field>
        )}

        <Field id="descripcion" label={f.description} error={errors.descripcion?.message}>
          <textarea id="descripcion" className="input" rows={4} placeholder={f.descriptionPh} {...invalid('descripcion')} {...register('descripcion', notBlank)} />
        </Field>

        <Field id="reciboCfe" label={f.receipt} optional={f.optional} hint={f.receiptHint} error={errors.reciboCfe?.message}>
          <input id="reciboCfe" className="input" type="file" accept={RECEIPT_RULES.exts.join(',')} {...invalid('reciboCfe')} {...register('reciboCfe', { validate: checkFile(RECEIPT_RULES) })} />
        </Field>

        <fieldset className="fieldset">
          <legend>{f.hasPlans}</legend>
          <div className="options options--inline">
            <Radio value="Si" label={f.yes} reg={register('tienePlanos', required)} />
            <Radio value="No" label={f.no} reg={register('tienePlanos', required)} />
          </div>
          {errors.tienePlanos && <p className="error">{errors.tienePlanos.message}</p>}
        </fieldset>
        {hasPlans === 'Si' && (
          <Field id="planos" label={f.plans} hint={f.plansHint} error={errors.planos?.message}>
            <input
              id="planos"
              className="input"
              type="file"
              accept={PLANS_RULES.exts.join(',')}
              {...invalid('planos')}
              {...register('planos', { validate: (files) => (files?.[0] ? checkFile(PLANS_RULES)(files) : f.errors.plans) })}
            />
          </Field>
        )}

        <div>
          <label className="consent">
            <input type="checkbox" {...invalid('consent')} {...register('consent', { required: f.errors.consent })} />
            <span>
              {f.consentPre}
              <a className="link-btn" href={legalPaths.privacy} target="_blank" rel="noopener">
                {f.consentLink}
              </a>
            </span>
          </label>
          {errors.consent && (
            <p id="consent-error" className="error" role="alert">
              {errors.consent.message}
            </p>
          )}
        </div>
      </div>

      {status === 'error' && (
        <div className="notice" role="alert">
          <p>
            <strong>{f.failTitle}</strong>
          </p>
          <p>
            {f.failText}{' '}
            <a href={whatsappUrl(t.contact.whatsappText)} target="_blank" rel="noopener noreferrer">
              {f.failCta}
            </a>
          </p>
        </div>
      )}

      <div className="form-actions">
        {step === 0 ? (
          <button type="button" className="pill pill--fill" onClick={() => void next()}>
            {f.next}
          </button>
        ) : (
          <>
            <button type="button" className="pill pill--line" onClick={() => goTo(0)}>
              {f.back}
            </button>
            <button type="submit" className="pill pill--fill" disabled={status === 'sending'}>
              {status === 'sending' ? f.sending : f.submit}
            </button>
          </>
        )}
      </div>
    </form>
  )
}
