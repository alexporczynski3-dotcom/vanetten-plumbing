import { useEffect, useState, type FormEvent } from 'react';
import { AlertCircle, CheckCircle2, Mail, Phone } from 'lucide-react';
import {
  EMAIL_ADDRESS,
  PHONE_DISPLAY,
  SERVICES,
  TEL_HREF,
  TOWNS,
  URGENCY,
  serviceRequestSchema,
  type ServiceRequest,
  type ServiceRequestResponse,
} from '../lib/service-request';

interface RequestFormProps {
  selectedService?: string;
  selectedTown?: string;
}

const emptyForm: ServiceRequest = {
  name: '',
  phone: '',
  email: '',
  town: '',
  service: '',
  urgency: URGENCY[1],
  message: '',
};

export function RequestForm({ selectedService, selectedTown }: RequestFormProps) {
  const [form, setForm] = useState<ServiceRequest>(emptyForm);
  const [errors, setErrors] = useState<Partial<Record<keyof ServiceRequest, string>>>({});
  const [serverError, setServerError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [confirmation, setConfirmation] = useState<{
    firstName: string;
    referenceCode: string;
    mailtoHref: string;
  } | null>(null);

  useEffect(() => {
    if (selectedService) {
      setForm((prev) => ({ ...prev, service: selectedService }));
      setErrors((prev) => ({ ...prev, service: undefined }));
    }
  }, [selectedService]);

  useEffect(() => {
    if (selectedTown) {
      setForm((prev) => ({ ...prev, town: selectedTown }));
      setErrors((prev) => ({ ...prev, town: undefined }));
    }
  }, [selectedTown]);

  const setField = <K extends keyof ServiceRequest>(key: K, value: ServiceRequest[K]) => {
    setForm((prev) => ({ ...prev, [key]: value }));
    if (errors[key]) {
      setErrors((prev) => ({ ...prev, [key]: undefined }));
    }
    if (serverError) {
      setServerError(null);
    }
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setServerError(null);

    const parsed = serviceRequestSchema.safeParse(form);
    if (!parsed.success) {
      const nextErrors: Partial<Record<keyof ServiceRequest, string>> = {};
      for (const issue of parsed.error.issues) {
        const key = issue.path[0] as keyof ServiceRequest | undefined;
        if (key && !nextErrors[key]) {
          nextErrors[key] = issue.message;
        }
      }
      setErrors(nextErrors);
      return;
    }

    setErrors({});
    setIsSubmitting(true);

    try {
      const res = await fetch('/api/service-request', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(parsed.data),
      });
      const data = (await res.json()) as ServiceRequestResponse;

      if (!res.ok || !data.ok) {
        if (data.fieldErrors) {
          setErrors(data.fieldErrors);
        }
        setServerError(
          data.error ?? `Something went wrong. Please call us directly at ${PHONE_DISPLAY}.`,
        );
        return;
      }

      const firstName = parsed.data.name.trim().split(/\s+/)[0] || 'there';
      const refCode = data.referenceCode ?? 'RECEIVED';
      const subject = encodeURIComponent(
        `Service Request (${refCode}): ${parsed.data.service} in ${parsed.data.town}`,
      );
      const body = encodeURIComponent(
        `Name: ${parsed.data.name}\nPhone: ${parsed.data.phone}${parsed.data.email ? `\nEmail: ${parsed.data.email}` : ''}\nTown: ${parsed.data.town}\nService: ${parsed.data.service}\nUrgency: ${parsed.data.urgency}${parsed.data.message ? `\nDetails: ${parsed.data.message}` : ''}`,
      );
      setConfirmation({
        firstName,
        referenceCode: refCode,
        mailtoHref: `mailto:${EMAIL_ADDRESS}?subject=${subject}&body=${body}`,
      });
    } catch {
      setServerError(`Could not send request right now. Please call us at ${PHONE_DISPLAY}.`);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleReset = () => {
    setConfirmation(null);
    setForm(emptyForm);
    setErrors({});
    setServerError(null);
  };

  if (confirmation) {
    return (
      <div
        aria-live="polite"
        className="bg-white border border-slate-200 rounded-xl p-8 sm:p-10"
      >
        <div className="flex items-start gap-4">
          <CheckCircle2
            className="w-7 h-7 text-emerald-700 shrink-0 mt-0.5"
            aria-hidden="true"
          />
          <div>
            <p className="text-xs font-mono font-medium text-slate-500 tabular-nums">
              Reference {confirmation.referenceCode}
            </p>
            <h3 className="font-display text-2xl font-semibold text-slate-900 mt-1">
              Request received
            </h3>
            <p className="text-slate-600 mt-3 leading-relaxed">
              Thanks, {confirmation.firstName}. We have your details and will follow up shortly. For
              urgent leaks or no heat, please call us right away at{' '}
              <a
                href={TEL_HREF}
                className="font-semibold text-[#0066B3] underline underline-offset-4 hover:text-[#004F8C] tabular-nums"
              >
                {PHONE_DISPLAY}
              </a>
              .
            </p>
            <div className="mt-7 flex flex-wrap items-center gap-3">
              <a
                href={TEL_HREF}
                className="inline-flex items-center gap-2 px-5 py-2.5 min-h-[44px] rounded-lg bg-[#0066B3] text-white text-sm font-semibold hover:bg-[#004F8C] transition-colors duration-150 whitespace-nowrap"
              >
                <Phone className="w-4 h-4" aria-hidden="true" />
                <span>Call {PHONE_DISPLAY}</span>
              </a>
              <a
                href={confirmation.mailtoHref}
                className="inline-flex items-center gap-2 px-4 py-2.5 min-h-[44px] rounded-lg border border-slate-300 text-sm font-semibold text-slate-700 hover:bg-slate-50 transition-colors duration-150 whitespace-nowrap"
              >
                <Mail className="w-4 h-4" aria-hidden="true" />
                <span>Open in email</span>
              </a>
              <button
                type="button"
                onClick={handleReset}
                className="px-4 py-2.5 min-h-[44px] rounded-lg border border-slate-300 text-sm font-semibold text-slate-700 hover:bg-slate-50 transition-colors duration-150 whitespace-nowrap cursor-pointer"
              >
                Send another request
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <form
      onSubmit={handleSubmit}
      noValidate
      className="bg-white border border-slate-200 rounded-xl p-6 sm:p-8 space-y-5"
    >
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
        <div>
          <label htmlFor="req-name" className="block text-sm font-semibold text-slate-900 mb-1.5">
            Name
          </label>
          <input
            id="req-name"
            type="text"
            value={form.name}
            onChange={(e) => setField('name', e.target.value)}
            autoComplete="name"
            placeholder="Your full name"
            aria-invalid={Boolean(errors.name)}
            aria-describedby={errors.name ? 'err-name' : undefined}
            className="w-full min-h-[44px] px-3.5 py-2.5 rounded-lg border border-slate-300 bg-white text-slate-900 placeholder:text-slate-400 text-sm focus:border-[#0066B3] focus:ring-2 focus:ring-[#0066B3]/15 outline-none transition-colors duration-150"
          />
          {errors.name && (
            <p id="err-name" className="mt-1.5 flex items-center gap-1.5 text-xs font-medium text-red-700">
              <AlertCircle className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
              <span>{errors.name}</span>
            </p>
          )}
        </div>

        <div>
          <label htmlFor="req-phone" className="block text-sm font-semibold text-slate-900 mb-1.5">
            Phone
          </label>
          <input
            id="req-phone"
            type="tel"
            value={form.phone}
            onChange={(e) => setField('phone', e.target.value)}
            autoComplete="tel"
            placeholder="(203) 555-0199"
            aria-invalid={Boolean(errors.phone)}
            aria-describedby={errors.phone ? 'err-phone' : undefined}
            className="w-full min-h-[44px] px-3.5 py-2.5 rounded-lg border border-slate-300 bg-white text-slate-900 placeholder:text-slate-400 text-sm tabular-nums focus:border-[#0066B3] focus:ring-2 focus:ring-[#0066B3]/15 outline-none transition-colors duration-150"
          />
          {errors.phone && (
            <p id="err-phone" className="mt-1.5 flex items-center gap-1.5 text-xs font-medium text-red-700">
              <AlertCircle className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
              <span>{errors.phone}</span>
            </p>
          )}
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
        <div>
          <label htmlFor="req-email" className="block text-sm font-semibold text-slate-900 mb-1.5">
            Email <span className="font-normal text-slate-500">(optional)</span>
          </label>
          <input
            id="req-email"
            type="email"
            value={form.email}
            onChange={(e) => setField('email', e.target.value)}
            autoComplete="email"
            placeholder="you@example.com"
            aria-invalid={Boolean(errors.email)}
            aria-describedby={errors.email ? 'err-email' : undefined}
            className="w-full min-h-[44px] px-3.5 py-2.5 rounded-lg border border-slate-300 bg-white text-slate-900 placeholder:text-slate-400 text-sm focus:border-[#0066B3] focus:ring-2 focus:ring-[#0066B3]/15 outline-none transition-colors duration-150"
          />
          {errors.email && (
            <p id="err-email" className="mt-1.5 flex items-center gap-1.5 text-xs font-medium text-red-700">
              <AlertCircle className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
              <span>{errors.email}</span>
            </p>
          )}
        </div>

        <div>
          <label htmlFor="req-town" className="block text-sm font-semibold text-slate-900 mb-1.5">
            Town
          </label>
          <select
            id="req-town"
            value={form.town}
            onChange={(e) => setField('town', e.target.value)}
            aria-invalid={Boolean(errors.town)}
            aria-describedby={errors.town ? 'err-town' : undefined}
            className="w-full min-h-[44px] px-3.5 py-2.5 rounded-lg border border-slate-300 bg-white text-slate-900 text-sm focus:border-[#0066B3] focus:ring-2 focus:ring-[#0066B3]/15 outline-none transition-colors duration-150"
          >
            <option value="">Choose your town…</option>
            {TOWNS.map((t) => (
              <option key={t} value={t}>
                {t}
              </option>
            ))}
            <option value="Other Naugatuck Valley town">Other Naugatuck Valley town</option>
          </select>
          {errors.town && (
            <p id="err-town" className="mt-1.5 flex items-center gap-1.5 text-xs font-medium text-red-700">
              <AlertCircle className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
              <span>{errors.town}</span>
            </p>
          )}
        </div>
      </div>

      <div>
        <label htmlFor="req-service" className="block text-sm font-semibold text-slate-900 mb-1.5">
          What do you need help with?
        </label>
        <select
          id="req-service"
          value={form.service}
          onChange={(e) => setField('service', e.target.value)}
          aria-invalid={Boolean(errors.service)}
          aria-describedby={errors.service ? 'err-service' : undefined}
          className="w-full min-h-[44px] px-3.5 py-2.5 rounded-lg border border-slate-300 bg-white text-slate-900 text-sm focus:border-[#0066B3] focus:ring-2 focus:ring-[#0066B3]/15 outline-none transition-colors duration-150"
        >
          <option value="">Choose a service…</option>
          {SERVICES.map((s) => (
            <option key={s} value={s}>
              {s}
            </option>
          ))}
        </select>
        {errors.service && (
          <p id="err-service" className="mt-1.5 flex items-center gap-1.5 text-xs font-medium text-red-700">
            <AlertCircle className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
            <span>{errors.service}</span>
          </p>
        )}
      </div>

      <div>
        <span className="block text-sm font-semibold text-slate-900 mb-2">How soon?</span>
        <div
          role="group"
          aria-label="Urgency"
          className="grid grid-cols-1 sm:grid-cols-3 gap-2 p-1 bg-slate-100 rounded-lg"
        >
          {URGENCY.map((u) => {
            const active = form.urgency === u;
            return (
              <button
                type="button"
                key={u}
                aria-pressed={active}
                onClick={() => setField('urgency', u)}
                className={`px-3 py-2.5 min-h-[40px] rounded-md text-xs font-semibold transition-all duration-150 text-center whitespace-nowrap truncate cursor-pointer ${
                  active
                    ? 'bg-white text-[#0066B3] shadow-sm border border-sky-200'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                {u}
              </button>
            );
          })}
        </div>
      </div>

      <div>
        <label htmlFor="req-message" className="block text-sm font-semibold text-slate-900 mb-1.5">
          Details <span className="font-normal text-slate-500">(optional)</span>
        </label>
        <textarea
          id="req-message"
          rows={4}
          value={form.message}
          onChange={(e) => setField('message', e.target.value)}
          placeholder="Tell us about your project or repair (for example: water heater replacement, kitchen remodel rough-in, or leaking pipe)"
          className="w-full px-3.5 py-2.5 rounded-lg border border-slate-300 bg-white text-slate-900 placeholder:text-slate-400 text-sm focus:border-[#0066B3] focus:ring-2 focus:ring-[#0066B3]/15 outline-none transition-colors duration-150 resize-y"
        />
      </div>

      {serverError && (
        <div
          role="alert"
          className="flex items-start gap-2.5 p-3.5 rounded-lg bg-red-50 border border-red-200 text-sm text-red-800"
        >
          <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" aria-hidden="true" />
          <span>{serverError}</span>
        </div>
      )}

      <div className="pt-1 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <button
          type="submit"
          disabled={isSubmitting}
          className="inline-flex items-center justify-center px-6 py-3 min-h-[44px] rounded-lg bg-[#0066B3] text-white text-sm font-semibold hover:bg-[#004F8C] disabled:opacity-60 disabled:cursor-not-allowed transition-colors duration-150 whitespace-nowrap shrink-0 cursor-pointer"
        >
          {isSubmitting ? 'Sending request…' : 'Send service request'}
        </button>
        <p className="text-xs text-slate-500">
          Immediate emergency? Call{' '}
          <a href={TEL_HREF} className="font-semibold text-slate-700 hover:text-slate-900 tabular-nums">
            {PHONE_DISPLAY}
          </a>
          .
        </p>
      </div>
    </form>
  );
}
