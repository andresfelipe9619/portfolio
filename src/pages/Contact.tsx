'use client';

import type React from 'react';
import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Badge } from '@/components/ui/badge';
import { toast } from 'sonner';
import { AuroraText } from '@/components/magicui/aurora-text.tsx';
import { RetroGrid } from '@/components/magicui/retro-grid.tsx';
import { logEvent } from '@/lib/ga';
import { useTranslation } from 'react-i18next';
import * as Sentry from '@sentry/react';
import { Seo } from '@/components/seo';
import { Github, Linkedin, Mail } from 'lucide-react';
import { DATA } from '@/data/resume.tsx';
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

type FormState = {
  name: string;
  email: string;
  message: string;
};

const EMPTY: FormState = { name: '', email: '', message: '' };

/**
 * A short, neutral way to say hi: the email and profiles first, and a
 * three-field form for anyone who'd rather not open their mail app.
 */
export default function ContactPage() {
  const { t } = useTranslation();
  const [formData, setFormData] = useState<FormState>(EMPTY);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const links = [
    {
      key: 'email',
      href: `mailto:${DATA.contact.email}`,
      label: DATA.contact.email,
      icon: Mail,
      external: false,
    },
    {
      key: 'github',
      href: DATA.contact.social.GitHub.url,
      label: 'GitHub',
      icon: Github,
      external: true,
    },
    {
      key: 'linkedin',
      href: DATA.contact.social.LinkedIn.url,
      label: 'LinkedIn',
      icon: Linkedin,
      external: true,
    },
  ] as const;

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
      fd.append('subject', `${t('contact.emailSubject')}: ${formData.name}`);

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
      setFormData(EMPTY);
    } catch (error) {
      // The draft stays exactly where they left it. Losing someone's carefully
      // typed message is a far worse bug than showing them an error.
      Sentry.captureException(error);
      toast(t('contact.errorTitle'), {
        description: t('contact.errorDesc'),
      });
      logEvent('Contact Form', 'Submit', 'Error');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <>
      <Seo
        title={t('seo.contact.title')}
        description={t('seo.contact.description')}
        path="/contact"
      />
      <div className="p-4 w-full">
        <RetroGrid opacity={0.8} />
        <div className="mx-auto max-w-2xl py-8">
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

          <nav
            aria-label={t('contact.linksLabel')}
            className="mb-8 flex flex-wrap justify-center gap-3"
          >
            {links.map(({ key, href, label, icon: Icon, external }) => (
              <a
                key={key}
                href={href}
                {...(external
                  ? { target: '_blank', rel: 'noopener noreferrer' }
                  : {})}
                onClick={() => logEvent('Contact', 'Link Click', key)}
                className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/5 px-4 py-2 text-sm hover:bg-white/10"
              >
                <Icon className="h-4 w-4" aria-hidden />
                {label}
              </a>
            ))}
          </nav>

          <Card className="shadow-lg border-0 bg-card/50 backdrop-blur-sm p-2 sm:p-6">
            <CardContent className="pt-6">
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
                  <Label htmlFor="message" className="text-sm font-medium">
                    {t('contact.messageLabel')}
                    <span className="text-destructive">*</span>
                  </Label>
                  <Textarea
                    id="message"
                    name="message"
                    placeholder={t('contact.messagePlaceholder')}
                    value={formData.message}
                    onChange={handleInputChange}
                    required
                    rows={5}
                    className="resize-y"
                  />
                </div>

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
