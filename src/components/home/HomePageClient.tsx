'use client';

import { useReadingStore } from '@/lib/stores/readingStore';
import Link from 'next/link';
import { useLayoutEffect, useRef, useState } from 'react';
import BlogList from '@/components/pages/BlogList';
import ContactPage from '@/components/pages/ContactPage';
import { PhotoCard } from '@/components/gallery/CityAccordion';
import { useMessages } from '@/lib/i18n/useMessages';
import type { BlogPostMeta } from '@/lib/content';
import type { BlogPageConfig, GalleryPageConfig, ContactPageConfig } from '@/types/page';
import Profile from '@/components/home/Profile';
import About from '@/components/home/About';
import SelectedPublications from '@/components/home/SelectedPublications';
import News, { NewsItem } from '@/components/home/News';
import Blocks, { BlockItem } from '@/components/home/Blocks';
import PublicationsList from '@/components/publications/PublicationsList';
import TextPage from '@/components/pages/TextPage';
import CardPage from '@/components/pages/CardPage';
import type { SiteConfig } from '@/lib/config';
import { Publication } from '@/types/publication';
import { CardPageConfig, PublicationPageConfig, TextPageConfig } from '@/types/page';
import { useLocaleStore } from '@/lib/stores/localeStore';

interface SectionConfig {
  id: string;
  type: 'markdown' | 'publications' | 'list' | 'blocks';
  title?: string;
  source?: string;
  filter?: string;
  limit?: number;
  content?: string;
  publications?: Publication[];
  items?: NewsItem[];
  blocks?: BlockItem[];
  layout?: 'grid' | 'quote';
  description?: string;
}

type PageData =
  | { type: 'about'; id: string; sections: SectionConfig[] }
  | { type: 'publication'; id: string; heading?: string; config: PublicationPageConfig; publications: Publication[] }
  | { type: 'text'; id: string; config: TextPageConfig; content: string }
  | { type: 'blog'; id: string; config: BlogPageConfig; posts: BlogPostMeta[] }
  | { type: 'gallery'; id: string; config: GalleryPageConfig }
  | { type: 'contact'; id: string; config: ContactPageConfig }
  | { type: 'card'; id: string; config: CardPageConfig };

export interface HomePageLocaleData {
  author: SiteConfig['author'];
  social: SiteConfig['social'];
  features: SiteConfig['features'];
  enableOnePageMode?: boolean;
  researchInterests?: string[];
  pagesToShow: PageData[];
}

interface HomePageClientProps {
  dataByLocale: Record<string, HomePageLocaleData>;
  defaultLocale: string;
}

export default function HomePageClient({ dataByLocale, defaultLocale }: HomePageClientProps) {
  const messages = useMessages();
  const locale = useLocaleStore((state) => state.locale);
  const [storyOpen, setStoryOpen] = useState(false);
  const zh = locale === 'zh';
  const fallback = dataByLocale[defaultLocale] || Object.values(dataByLocale)[0];
  const data = dataByLocale[locale] || fallback;

  const shortcuts = [
    { id: 'publications', label: zh ? '研究' : 'Research' },
    { id: 'part-story', label: zh ? '我的故事' : 'My Story' },
    { id: 'blog', label: zh ? '博客' : 'Blog' },
    { id: 'gallery', label: zh ? '摄影' : 'Gallery' },
  ].filter(link => data?.pagesToShow.some(page => page.id === link.id ||
    (page.type === 'about' && page.sections.some(section => 'part-' + section.id === link.id))));

  // Anchor to the localized layout, not the server's provisional language.
  const ready = useLocaleStore(state => state.isReady);
  const previous = useRef<{id:string; offset:number} | null>(null);
  useLayoutEffect(() => {
    if (!ready) return;
    const sections = Array.from(document.querySelectorAll<HTMLElement>('main section[id]'));
    const anchors = Array.from(document.querySelectorAll<HTMLElement>('main section[id] [id]')).filter(
      node => /^(part-|news-|pub-|awards-|post-|photo-|elsewhere|contact-form)/.test(node.id)
    );
    const saved = previous.current;
    const hash = window.location.hash.slice(1);
    const target = document.getElementById(saved?.id || hash);
    if (target && target.id !== 'top') {
      const offset = saved?.offset ?? 96;
      const top = target.getBoundingClientRect().top + window.scrollY - offset;
      window.scrollTo({ top, behavior:'instant' });
    }
    let frame=0;
    const remember = () => {
      frame=0;
      const bottom=window.innerHeight+window.scrollY >= document.documentElement.scrollHeight-3;
      const readingLine=window.innerWidth>=1024 ? 130 : 109;
      const current = bottom ? sections.at(-1) : sections.filter(el => el.getBoundingClientRect().top <= readingLine).pop();
      const section = current?.id || 'about';
      if (useReadingStore.getState().section !== section) useReadingStore.setState({section});
      const anchor = anchors.filter(el => current?.contains(el) && el.getBoundingClientRect().top <= 102).pop() || current;
      previous.current = anchor && window.scrollY > 32
        ? {id:anchor.id,offset:anchor.getBoundingClientRect().top}
        : {id:'top',offset:0};
    };
    const schedule=()=>{ if(!frame)frame=requestAnimationFrame(remember); };
    const reveal=()=>{
      const node=document.getElementById(location.hash.slice(1));
      if(node instanceof HTMLDetailsElement)node.open=true;
      schedule();
    };
    reveal();
    const resize=new ResizeObserver(schedule);
    sections.forEach(s=>resize.observe(s));
    window.addEventListener('scroll',schedule,{passive:true});
    window.addEventListener('resize',schedule);
    window.addEventListener('hashchange',reveal);
    return ()=>{
      cancelAnimationFrame(frame);
      window.removeEventListener('scroll',schedule);
      window.removeEventListener('resize',schedule);
      window.removeEventListener('hashchange',reveal);
      resize.disconnect();
    };
  }, [ready,locale,data]);

  if (!data) {
    return null;
  }

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 max-lg:pt-4 py-8 bg-background min-h-screen">
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 lg:gap-12">
        <div className="lg:col-span-1 min-w-0">
          <Profile
            author={data.author}
            social={data.social}
            features={data.features}
            researchInterests={data.researchInterests}
          />
        </div>

        <div className="lg:col-span-2 min-w-0 space-y-8 [overflow-wrap:anywhere]">
          {data.pagesToShow.map((page) => (
            <section key={page.id} id={page.id} className="scroll-mt-24 space-y-8">
              {page.type === 'about' && page.sections.map((section: SectionConfig) => {
                const story = section.id === 'story' && section.type === 'markdown' && ready;
                return <div key={section.id} data-collapsed={story && !storyOpen || undefined} className="scroll-mt-24" id={'part-'+section.id}>{(() => {
                switch (section.type) {
                  case 'markdown':
                    return (
                      <About
                        key={section.id}
                        bodyId={section.id === 'story' ? 'story-body' : undefined}
                        content={section.content || ''}
                        title={section.title}
                      />
                    );
                  case 'publications':
                    return (
                      <SelectedPublications
                        key={section.id}
                        publications={section.publications || []}
                        title={section.title}
                        enableOnePageMode={data.enableOnePageMode}
                      />
                    );
                  case 'list':
                    return (
                      <News
                        key={section.id}
                        items={section.items || []}
                        title={section.title}
                      />
                    );
                  case 'blocks':
                    return (
                      <Blocks
                        key={section.id}
                        items={section.blocks || []}
                        title={section.title}
                        description={section.description}
                        layout={section.layout}
                      />
                    );
                  default:
                    return null;
                }
                })()}
                {story && (
                  <button type="button" className="lg:hidden min-h-11 text-sm font-medium text-accent"
                    aria-expanded={storyOpen} aria-controls="story-body"
                    onClick={event => {
                      if (storyOpen) event.currentTarget.parentElement?.scrollIntoView();
                      setStoryOpen(!storyOpen);
                    }}>
                    {storyOpen ? (zh ? '收起故事' : 'Show less') : (zh ? '展开全文' : 'Read full story')}
                  </button>
                )}
                {section.id === 'about' && data.enableOnePageMode && (
                  <div role="navigation" aria-label={zh ? '快速跳转' : 'Quick links'}
                    className="lg:hidden mt-4 flex flex-wrap justify-between gap-x-2 border-y border-neutral-200 dark:border-neutral-700">
                    {shortcuts.map(link => (
                      <a key={link.id} href={'#' + link.id} className="text-sm font-medium text-accent py-3 hover:underline">
                        {link.label}
                      </a>
                    ))}
                  </div>
                )}
                </div>;
              })}
              {page.type === 'publication' && (
                <PublicationsList
                  heading={page.heading}
                  config={page.config}
                  publications={page.publications}
                  embedded={true}
                />
              )}
              {page.type === 'blog' && <BlogList config={page.config} posts={page.posts} embedded />}
              {page.type === 'gallery' && (
                <div>
                  <div className="flex items-center justify-between mb-4">
                    <h2 className="text-2xl font-serif font-bold text-primary">{page.config.title}</h2>
                    <Link href="/gallery" prefetch={false} className="text-accent text-sm font-medium hover:text-accent-dark">{messages.home.viewAll} →</Link>
                  </div>
                  <p className="text-base text-neutral-600 dark:text-neutral-500 mb-4">{page.config.description}</p>
                  <div className="grid sm:grid-cols-3 gap-4">
                    {page.config.items.map((item,index) => <PhotoCard key={item.slug} item={item} index={index} />)}
                  </div>
                </div>
              )}
              {page.type === 'contact' && <ContactPage config={page.config} social={data.social} embedded />}
              {page.type === 'text' && (
                <TextPage
                  config={page.config}
                  content={page.content}
                  embedded={true}
                />
              )}
              {page.type === 'card' && (
                <CardPage
                  sectionId={page.id}
                  config={page.config}
                  embedded={true}
                />
              )}
            </section>
          ))}
        </div>
      </div>
    </div>
  );
}
