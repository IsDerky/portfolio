'use client';

import React from "react";
import { poppins } from "@/lib/fonts";
import { Mail } from 'lucide-react';
import AnimatedHeart from "@/components/AnimatedHeart";
import Section from "@/components/layout/Section";
import HobbyGrid from "@/components/sections/HobbyGrid";
import { FadeInElement } from "@/components/animations/ContentAnimation";
import { useTranslations } from 'next-intl';

interface TimelineItemProps {
  item: { year: string; event: string };
  isLast: boolean;
}

const TimelineItem = ({ item, isLast }: TimelineItemProps) => (
  <div className="flex gap-3 group hover:drop-shadow-lg transition-all duration-300" role="listitem">
    <div className={`${poppins.className} text-xs md:text-sm font-bold text-fg-primary min-w-[45px] md:min-w-[50px]`}>
      {item.year}
    </div>
    <div className="flex flex-col items-center">
      <div className="w-1.5 h-1.5 md:w-2 md:h-2 bg-fg-primary rounded-full mt-1.5 md:mt-2"></div>
      {!isLast && <div className="w-0.5 bg-fg-primary/30 flex-1 mt-1 min-h-2"></div>}
    </div>
    <div className={`${poppins.className} text-fg-secondary leading-relaxed flex-1 text-xs md:text-sm`}>
      {item.event}
    </div>
  </div>
);

const MoreInfo = () => {
  const t = useTranslations('moreInfo');

  const timeline = t.raw('timeline') as { year: string; event: string }[];

  return (
    <Section className="py-6 md:py-8">
      <FadeInElement delay={0.9}>
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 md:gap-8">
          {/* Bio Timeline */}
          <div className="bg-surface-2 rounded-2xl p-6 md:p-8">
            <h3 className={`${poppins.className} text-xl md:text-2xl font-semibold text-fg-primary mb-6 md:mb-8`}>
              {t('bioTitle')}
            </h3>
            <div className="space-y-3 md:space-y-4" role="list" aria-label="Timeline of personal milestones">
              {timeline.map((item, index) => (
                <TimelineItem key={index} item={item} isLast={index === timeline.length - 1} />
              ))}
            </div>
          </div>

          {/* I Love */}
          <div className="bg-surface-2 rounded-2xl p-6 md:p-8">
            <h3 className={`${poppins.className} text-xl md:text-2xl font-semibold text-fg-primary flex items-center gap-2 mb-6 md:mb-8`}>
              {t('iLove')} <AnimatedHeart size={22} className="md:w-6 md:h-6" />
            </h3>
            <HobbyGrid />
          </div>
        </div>
      </FadeInElement>

      {/* Get in Touch */}
      <FadeInElement delay={1.2}>
        <div className="mt-6 md:mt-8">
          <div className="relative block bg-surface-2 rounded-2xl p-4 md:p-6 border border-fg-primary/20 hover:shadow-lg hover:shadow-black/30 transition-all duration-300 overflow-visible">
            <div className="flex flex-col md:flex-row items-center justify-between gap-4">
              <span className={`${poppins.className} text-lg md:text-xl font-medium text-fg-primary`}>
                {t('getInTouch')}
              </span>
              <a
                href="mailto:contact@derkyu.lol"
                className="group relative w-full md:w-auto"
                aria-label="Send email to contact@derkyu.lol"
              >
                <div className="flex items-center justify-center gap-2 px-4 py-2 border border-fg-primary/40 rounded-lg bg-transparent min-w-[140px] md:min-w-[180px]">
                  <Mail size={20} className="text-fg-primary/70" />
                  <span className={`${poppins.className} text-sm font-medium text-fg-primary`}>{t('mailMe')}</span>
                </div>
                <div className="hidden md:flex absolute inset-0 items-center justify-center gap-2 px-4 py-2 border border-fg-primary/60 rounded-lg bg-surface-3 opacity-0 group-hover:opacity-100 group-hover:translate-y-[-8px] group-hover:translate-x-[-8px] transition-all duration-300 shadow-lg min-w-[180px]">
                  <Mail size={20} className="text-fg-primary" />
                  <span className={`${poppins.className} text-sm font-medium text-fg-primary`}>contact@derkyu.lol</span>
                </div>
              </a>
            </div>
          </div>
        </div>
      </FadeInElement>
    </Section>
  );
};

export default MoreInfo;
