'use client';

import type React from 'react';
import { useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Badge } from '@/components/ui/badge';
import { toast } from 'sonner';
import { AuroraText } from '@/components/magicui/aurora-text.tsx';
import { RetroGrid } from '@/components/magicui/retro-grid.tsx';
import { logEvent, logKeyEvent } from '@/lib/ga';
import { useTranslation } from 'react-i18next';
import * as Sentry from '@sentry/react';
import { Seo } from '@/components/seo';
import { BOOKING_LINK_PROPS } from '@/data/consulting';
import { CalendarDays } from 'lucide-react';
import { Footer } from '@/sections/footer';

// Web3Forms access keys are public by design (this one ships in the bundle to
// every visitor), so the real protection against abuse lives in the Web3Forms
// dashboard, not here. The env var exists so a fork can point the form at its
// own inbox; without one, messages land in Andrés's.
//
// `||`, not `??`: copying .env.example leaves this set to an empty string, and
// an empty key would reject every single message.
const WEB3FORMS_ACCESS_KEY =
  import.meta.env.VITE_WEB3FORMS_ACCESS_KEY ||
  'ce6a6db2-b865-4b4b-8f6c-c11ccb4481bf';

const SITUATIONS = ['idea', 'running', 'ship', 'unsure'] as const;
type Situation = (typeof SITUATIONS)[number];

/**
 * The five intake questions (landing-kb: sales-conversation-playbook): what
 * they want, what frustrates them, what worries them about getting help, what
 * success looks like, and who else decides. Only the first is required; the
 * rest make the call better but shouldn't stop anyone booking it.
 */
const INTAKE = [
  { name: 'message', label: 'messageLabel', required: true, rows: 4 },
  { name: 'frustration', label: 'frustrationLabel', required: false, rows: 3 },
  { name: 'worries', label: 'worriesLabel', required: false, rows: 3 },
  { name: 'success', label: 'successLabel', required: false, rows: 3 },
  { name: 'decision', label: 'decisionLabel', required: false, rows: 2 },
] as const;

type FormState = {
  name: string;
  email: string;
  company: string;
  situation: Situation | '';
  message: string;
  frustration: string;
  worries: string;
  success: string;
  decision: string;
};

const EMPTY: FormState = {
  name: '',
  email: '',
  company: '',
  situation: '',
  message: '',
  frustration: '',
  worries: '',
  success: '',
  decision: '',
};

/**
 * The booking page (landing-kb: cta-say-what-happens-next): length, cost,
 * agenda and what happens after are stated before anyone types a word.
 */
export default function ContactPage() {
  const { t } = useTranslation();
  const [params] = useSearchParams();
  const preselected = params.get('situation');
  const [formData, setFormData] = useState<FormState>(() => ({
    ...EMPTY,
    situation: SITUATIONS.includes(preselected as Situation)
      ? (preselected as Situation)
      : '',
  }));
  const [isSubmitting, setIsSubmitting] = useState(false);

  const what = t('contact.what', { returnObjects: true }) as
    | Array<{ label: string; value: string }>
    | string;

  const handleInputChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>,
  ) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setIsSubmitting(true);

    // Read the form itself rather than rebuilding it from state. The fields are
    // the same either way, but only the form knows whether the hidden botcheck
    // box got ticked — which is the entire point of a honeypot.
    const fd = new FormData(e.currentTarget);

    try {
      fd.append('access_key', WEB3FORMS_ACCESS_KEY);
      // The email subject Andrés sees, so fit-call requests stand out.
      fd.append(
        'subject',
        `${t('contact.emailSubject')}: ${formData.name}${
          formData.situation ? ` (${formData.situation})` : ''
        }`,
      );

      const response = await fetch('https://api.web3forms.com/submit', {
        method: 'POST',
        body: fd,
      });

      // fetch only rejects on network failure, so a 429 or a 500 would sail
      // straight into the success branch and quietly eat someone's message.
      const data = await response.json().catch(() => null);

      if (!response.ok || data?.success === false) {
        throw new Error(
          data?.message ?? `Web3Forms responded with ${response.status}`,
        );
      }

      toast(t('contact.successTitle'), {
        description: t('contact.successDesc'),
      });
      logEvent('Contact Form', 'Submit', 'Success');
      logKeyEvent('generate_lead', { method: 'contact_form' });
      setFormData(EMPTY);
    } catch (error) {
      // The draft stays exactly where they left it. Losing someone's carefully
      // typed answers is a far worse bug than showing them an error.
      Sentry.captureException(error);
      toast(t('contact.errorTitle'), {
        description: t('contact.errorDesc'),
      });
      logEvent('Contact Form', 'Submit', 'Error');
    } finally {
      setIsSubmitting(false);
    }
  };

  const optional = (
    <span className="ml-1 text-xs font-normal text-muted-foreground">
      ({t('contact.optional')})
    </span>
  );

  return (
    <>
      <Seo
        title={t('seo.contact.title')}
        description={t('seo.contact.description')}
        path="/contact"
      />
      <div className="p-4 w-full">
        <RetroGrid opacity={0.8} />
        <div className="mx-auto max-w-3xl py-8">
          {/* Header Section */}
          <div className="text-center mb-10">
            <Badge variant="secondary" className="mb-4 text-sm font-mono">
              {t('contact.kicker')}
            </Badge>
            <h1 className="text-4xl font-bold mb-4 text-balance">
              {t('contact.title0')}{' '}
              <AuroraText>{t('contact.title1')}</AuroraText>
            </h1>
            <p className="text-lg text-muted-foreground text-pretty max-w-xl mx-auto">
              {t('contact.subtitle')}
            </p>
          </div>

          {/* What happens: before a single field. */}
          <section
            aria-labelledby="what-title"
            className="mb-8 rounded-2xl border border-white/10 bg-card/50 p-6 backdrop-blur-sm"
          >
            <h2 id="what-title" className="text-lg font-semibold">
              {t('contact.whatTitle')}
            </h2>
            <dl className="mt-4 grid gap-4 sm:grid-cols-2">
              {Array.isArray(what) &&
                what.map((row) => (
                  <div key={row.label}>
                    <dt className="text-xs uppercase tracking-wider text-muted-foreground">
                      {row.label}
                    </dt>
                    <dd className="mt-1 text-sm">{row.value}</dd>
                  </div>
                ))}
            </dl>
          </section>

          <section
            aria-labelledby="booking-title"
            className="mb-8 flex flex-col gap-4 rounded-2xl border border-blue-300/40 bg-blue-400/[0.06] p-6 sm:flex-row sm:items-center sm:justify-between"
          >
            <div>
              <h2 id="booking-title" className="text-lg font-semibold">
                {t('contact.bookingTitle')}
              </h2>
              <p className="mt-1 text-sm text-muted-foreground">
                {t('contact.bookingDesc')}
              </p>
            </div>
            <a
              {...BOOKING_LINK_PROPS}
              onClick={() => {
                logEvent('Contact', 'Open Calendar', 'Booking');
                logKeyEvent('book_call', { location: 'Contact' });
              }}
              className="inline-flex shrink-0 items-center justify-center gap-2 rounded-full bg-white px-5 py-2.5 text-sm font-medium text-gray-950 hover:bg-white/90"
            >
              <CalendarDays className="h-4 w-4" aria-hidden />
              {t('contact.bookingBtn')}
            </a>
          </section>

          {/* Intake Form */}
          <Card className="shadow-lg border-0 bg-card/50 backdrop-blur-sm p-2 sm:p-6">
            <CardHeader className="pb-6">
              {/* h2: this card sits directly under the page's h1. */}
              <CardTitle as="h2" className="text-2xl">
                {t('contact.cardTitle')}
              </CardTitle>
              <CardDescription className="text-base">
                {t('contact.cardDesc')}
              </CardDescription>
            </CardHeader>

            <CardContent>
              <form onSubmit={handleSubmit} className="space-y-6">
                {/* Honeypot. If you're reading this in DevTools: hi, please don't. */}
                <input
                  type="checkbox"
                  name="botcheck"
                  className="hidden"
                  style={{ display: 'none' }}
                  tabIndex={-1}
                  autoComplete="off"
                  aria-hidden="true"
                />

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="name" className="text-sm font-medium">
                      {t('contact.nameLabel')}
                      <span className="text-destructive">*</span>
                    </Label>
                    <Input
                      id="name"
                      name="name"
                      type="text"
                      autoComplete="name"
                      placeholder={t('contact.namePlaceholder')}
                      value={formData.name}
                      onChange={handleInputChange}
                      required
                    />
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="email" className="text-sm font-medium">
                      {t('contact.emailLabel')}
                      <span className="text-destructive">*</span>
                    </Label>
                    <Input
                      id="email"
                      name="email"
                      type="email"
                      autoComplete="email"
                      placeholder="you@example.com"
                      value={formData.email}
                      onChange={handleInputChange}
                      required
                    />
                  </div>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="company" className="text-sm font-medium">
                    {t('contact.companyLabel')}
                    {optional}
                  </Label>
                  <Input
                    id="company"
                    name="company"
                    type="text"
                    autoComplete="organization"
                    placeholder={t('contact.companyPlaceholder')}
                    value={formData.company}
                    onChange={handleInputChange}
                  />
                </div>

                <fieldset className="space-y-3">
                  <legend className="text-sm font-medium">
                    {t('contact.situationLabel')}
                    {optional}
                  </legend>
                  <div className="grid gap-2 sm:grid-cols-2">
                    {SITUATIONS.map((s) => (
                      <label
                        key={s}
                        className="flex cursor-pointer items-center gap-3 rounded-lg border border-white/10 px-3 py-2.5 text-sm transition-colors has-[:checked]:border-blue-300/70 has-[:checked]:bg-blue-400/10"
                      >
                        <input
                          type="radio"
                          name="situation"
                          value={s}
                          checked={formData.situation === s}
                          onChange={handleInputChange}
                          className="accent-blue-300"
                        />
                        {t(`contact.situations.${s}`)}
                      </label>
                    ))}
                  </div>
                </fieldset>

                {INTAKE.map(({ name, label, required, rows }) => (
                  <div key={name} className="space-y-2">
                    <Label htmlFor={name} className="text-sm font-medium">
                      {t(`contact.${label}`)}
                      {required ? (
                        <span className="text-destructive">*</span>
                      ) : (
                        optional
                      )}
                    </Label>
                    <Textarea
                      id={name}
                      name={name}
                      placeholder={
                        name === 'message'
                          ? t('contact.messagePlaceholder')
                          : undefined
                      }
                      value={formData[name]}
                      onChange={handleInputChange}
                      required={required}
                      rows={rows}
                      className="resize-y"
                    />
                  </div>
                ))}

                <div className="pt-2">
                  <Button
                    type="submit"
                    disabled={isSubmitting}
                    className="w-full text-base font-medium py-6"
                  >
                    {isSubmitting ? (
                      <span className="flex items-center gap-2">
                        <div className="w-4 h-4 border-2 border-primary-foreground/30 border-t-primary-foreground rounded-full animate-spin" />
                        {t('contact.sendingBtn')}
                      </span>
                    ) : (
                      t('contact.sendBtn')
                    )}
                  </Button>
                </div>
              </form>
            </CardContent>
          </Card>

          <div className="text-center mt-8">
            <p className="text-sm text-muted-foreground">
              {t('contact.footerNote')}
            </p>
          </div>
        </div>
      </div>
      <Footer />
    </>
  );
}
