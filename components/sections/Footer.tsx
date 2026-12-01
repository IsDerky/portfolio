'use client';

import Link from 'next/link';
import { ArrowUp, Github, Linkedin, Mail, MapPin } from 'lucide-react';
import { useTranslations } from 'next-intl';
import LogoD from '@/components/LogoD';
import Section from '@/components/layout/Section';
import { FadeInElement } from '@/components/animations/ContentAnimation';
import { poppins } from '@/lib/fonts';

const ENLACE = 'flex w-fit items-center gap-2 text-sm text-fg-secondary hover:text-fg-primary transition-colors';
const TITULO = 'text-xs uppercase tracking-wider text-fg-primary/60 mb-3';

const Footer = () => {
  const t = useTranslations('footer');
  const nav = useTranslations('nav');

  return (
    <Section as="footer" className="!bg-surface-deep py-10 md:py-14 border-t border-fg-primary/10">
      <FadeInElement delay={0.3}>
        <div className={`${poppins.className} grid grid-cols-2 md:grid-cols-[2fr_1fr_1fr] gap-8 md:gap-12`}>
          <div className="col-span-2 md:col-span-1">
            <div className="flex items-center gap-3">
              <LogoD className="w-8 h-8 text-fg-primary" />
              <span className="text-lg font-medium text-fg-primary">Alex (Derkyu)</span>
            </div>
            <p className="text-sm text-fg-secondary font-light mt-3">{t('role')}</p>
            <p className="flex items-center gap-1.5 text-sm text-fg-primary/60 font-light mt-1">
              <MapPin size={14} />
              {t('location')}
            </p>
          </div>

          <nav aria-label={t('pages')}>
            <p className={TITULO}>{t('pages')}</p>
            <ul className="space-y-2">
              <li><Link href="/" className={ENLACE}>{nav('home')}</Link></li>
              <li><Link href="/works" className={ENLACE}>{nav('works')}</Link></li>
              <li><Link href="/blog" className={ENLACE}>{nav('blog')}</Link></li>
              <li><Link href="/about" className={ENLACE}>{nav('about')}</Link></li>
            </ul>
          </nav>

          <div>
            <p className={TITULO}>{t('contact')}</p>
            <ul className="space-y-2">
              <li><a href="mailto:contact@derkyu.lol" className={ENLACE}><Mail size={14} />Email</a></li>
              <li><a href="https://github.com/IsDerky" target="_blank" rel="noopener noreferrer" className={ENLACE}><Github size={14} />GitHub</a></li>
              <li><a href="https://www.linkedin.com/in/amiguelpa/" target="_blank" rel="noopener noreferrer" className={ENLACE}><Linkedin size={14} />LinkedIn</a></li>
            </ul>
          </div>
        </div>

        <div className={`${poppins.className} flex items-center justify-between gap-4 mt-10 pt-6 border-t border-fg-primary/10`}>
          <p className="text-xs text-fg-primary/60 font-light">
            © {new Date().getFullYear()} Alex. {t('rights')}
          </p>
          <button
            type="button"
            onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
            className="inline-flex items-center gap-1.5 shrink-0 text-xs text-fg-secondary hover:text-fg-primary transition-colors cursor-pointer"
          >
            <ArrowUp size={14} />
            {t('top')}
          </button>
        </div>
      </FadeInElement>
    </Section>
  );
};

export default Footer;
