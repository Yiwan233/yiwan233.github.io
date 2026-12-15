import { getBlogPosts } from '@/lib/content';
import { getConfig } from '@/lib/config';
import { getMarkdownContent, getBibtexContent, getTomlContent, getPageConfig } from '@/lib/content';
import { parseBibTeX } from '@/lib/bibtexParser';
import HomePageClient, { type HomePageLocaleData } from '@/components/home/HomePageClient';
import { Publication } from '@/types/publication';
import { CardPageConfig, BlogPageConfig, ContactPageConfig, GalleryPageConfig, PublicationPageConfig } from '@/types/page';
import { getRuntimeI18nConfig } from '@/lib/i18n/config';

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

interface BlockItem {
  icon?: string;
  title?: string;
  tag?: string;
  content: string;
  highlights?: { icon?: string; title: string }[];
}

interface NewsItem {
  date: string;
  content: string;
}

type PageData = HomePageLocaleData['pagesToShow'][number];

function processSections(sections: SectionConfig[], locale?: string): SectionConfig[] {
  return sections.map((section: SectionConfig) => {
    switch (section.type) {
      case 'markdown':
        return {
          ...section,
          content: section.source ? getMarkdownContent(section.source, locale) : '',
        };
      case 'publications': {
        const bibtex = getBibtexContent('publications.bib', locale);
        const allPubs = parseBibTeX(bibtex, locale);
        const filteredPubs = section.filter === 'selected'
          ? allPubs.filter((p) => p.selected)
          : allPubs;
        return {
          ...section,
          publications: filteredPubs.slice(0, section.limit || 5),
        };
      }
      case 'list': {
        const newsData = section.source ? getTomlContent<{ news: NewsItem[] }>(section.source, locale) : null;
        return {
          ...section,
          items: newsData?.news || [],
        };
      }
      case 'blocks': {
        const blockData = section.source ? getTomlContent<{ items: BlockItem[] }>(section.source, locale) : null;
        return {
          ...section,
          blocks: blockData?.items || [],
        };
      }
      default:
        return section;
    }
  });
}

function loadPageDataForLocale(locale: string | undefined): HomePageLocaleData {
  const localeConfig = getConfig(locale);
  const enableOnePageMode = localeConfig.features.enable_one_page_mode;

  const aboutConfig = getPageConfig<{ profile?: { research_interests?: string[] }; sections?: SectionConfig[] }>('about', locale);
  const researchInterests = aboutConfig?.profile?.research_interests;

  let pagesToShow: PageData[] = [];

  if (enableOnePageMode) {
    const sections = aboutConfig?.sections || [];
    const intro = sections.filter(section => section.id === 'about');
    const more = sections.filter(section => !['about', 'news', 'featured_publications'].includes(section.id));
    const featured = sections.find(section => section.id === 'featured_publications');
    pagesToShow.push({ type:'about', id:'about', sections:processSections(intro,locale) });

    pagesToShow.push({type:'about',id:'news',sections:processSections(sections.filter(section => section.id === 'news'),locale)});
    const pub = getPageConfig<PublicationPageConfig>('publications',locale);
    if (pub) {
      const publications = parseBibTeX(getBibtexContent(pub.source,locale),locale);
      pagesToShow.push({ type:'publication', id:'publications', config:pub, publications,
        heading: publications.every(p => p.selected) ? featured?.title : pub.title });
    }
    pagesToShow.push({type:'about', id:'more', sections:processSections(more,locale)});
    const awards = getPageConfig<CardPageConfig>('awards', locale);
    if (awards) pagesToShow.push({ type: 'card', id: 'awards', config: awards });
    const blog = getPageConfig<BlogPageConfig>('blog',locale);
    if (blog) pagesToShow.push({type:'blog', id:'blog', config:blog,
      posts:getBlogPosts(blog.source,locale).map(post => ({...post,content:''}))});
    const gallery = getPageConfig<GalleryPageConfig>('gallery',locale);
    if (gallery) pagesToShow.push({type:'gallery',id:'gallery',config:{...gallery,items:gallery.items.slice(0,3)}});
    const contact = getPageConfig<ContactPageConfig>('contact',locale);
    if (contact) pagesToShow.push({type:'contact',id:'contact',config:contact});
  } else if (aboutConfig) {
    pagesToShow = [{
      type: 'about',
      id: 'about',
      sections: processSections(aboutConfig.sections || [], locale),
    }];
  }

  return {
    author: localeConfig.author,
    social: localeConfig.social,
    features: localeConfig.features,
    enableOnePageMode,
    researchInterests,
    pagesToShow,
  };
}

export default function Home() {
  const baseConfig = getConfig();
  const runtimeI18n = getRuntimeI18nConfig(baseConfig.i18n);
  const targetLocales = runtimeI18n.enabled ? runtimeI18n.locales : [runtimeI18n.defaultLocale];

  const dataByLocale: Record<string, HomePageLocaleData> = {};

  for (const locale of targetLocales) {
    dataByLocale[locale] = loadPageDataForLocale(locale);
  }

  if (!dataByLocale[runtimeI18n.defaultLocale]) {
    dataByLocale[runtimeI18n.defaultLocale] = loadPageDataForLocale(undefined);
  }

  return <HomePageClient dataByLocale={dataByLocale} defaultLocale={runtimeI18n.defaultLocale} />;
}
