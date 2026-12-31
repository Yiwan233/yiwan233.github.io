import type { Metadata } from 'next';
import './noto-sans-sc.css';
import './globals.css';
import './folio.css';
import Navigation from '@/components/layout/Navigation';
import Footer from '@/components/layout/Footer';
import GoatCounterTracker from '@/components/analytics/GoatCounterTracker';
import { ThemeProvider } from '@/components/ui/ThemeProvider';
import { LocaleProvider } from '@/components/ui/LocaleProvider';
import { getPageConfig } from '@/lib/content';
import { getConfig } from '@/lib/config';
import { getRuntimeI18nConfig } from '@/lib/i18n/config';
import type { SiteConfig } from '@/lib/config';

export async function generateMetadata(): Promise<Metadata> {
  const config = getConfig();
  const runtimeI18n = getRuntimeI18nConfig(config.i18n);
  const openGraphLocale = runtimeI18n.defaultLocale === 'zh' ? 'zh_CN' : 'en_US';
  // Tab title shows both names, e.g. "易帆 Yi Fan"
  const localizedTitle = getConfig(runtimeI18n.defaultLocale).site.title;
  const siteTitle = localizedTitle && localizedTitle !== config.site.title
    ? `${localizedTitle} ${config.site.title}`
    : config.site.title;

  return {
    title: {
      default: siteTitle,
      template: `%s | ${siteTitle}`,
    },
    description: config.site.description,
    keywords: [config.author.name, 'Applied Mathematics', 'Stochastic Modeling', 'Uncertainty Quantification', 'Research Assistant', config.author.institution],
    authors: [{ name: config.author.name }],
    creator: config.author.name,
    publisher: config.author.name,
    icons: {
      icon: config.site.favicon,
      apple: '/apple-touch-icon.png',
    },
    openGraph: {
      type: 'website',
      locale: openGraphLocale,
      title: siteTitle,
      description: config.site.description,
      siteName: `${config.author.name}'s Personal Website`,
    },
  };
}

function buildLocaleBootstrapScript(config: ReturnType<typeof getRuntimeI18nConfig>): string {
  const serializedConfig = JSON.stringify(config).replace(/</g, '\\u003c');

  return `
    try {
      const cfg = ${serializedConfig};
      const storageKey = 'locale-storage';
      const normalize = (value) => typeof value === 'string' ? value.trim().replace('_', '-').toLowerCase() : '';
      const matchLocale = (candidate) => {
        const normalized = normalize(candidate);
        if (!normalized) return null;
        if (cfg.locales.includes(normalized)) return normalized;
        const language = normalized.split('-')[0];
        if (cfg.locales.includes(language)) return language;
        return null;
      };

      let resolved = null;

      if (!cfg.enabled) {
        resolved = cfg.defaultLocale;
      } else if (cfg.persist) {
        resolved = matchLocale(localStorage.getItem(storageKey));
      }

      if (!resolved) {
        if (cfg.mode === 'fixed') {
          resolved = cfg.fixedLocale;
        } else {
          resolved = matchLocale(navigator.language);
        }
      }

      if (!resolved) {
        resolved = cfg.defaultLocale;
      }

      const root = document.documentElement;
      root.lang = resolved;
      root.setAttribute('data-locale', resolved);

      if (cfg.persist) {
        localStorage.setItem(storageKey, resolved);
      }
    } catch (e) {
      const root = document.documentElement;
      root.lang = '${config.defaultLocale}';
      root.setAttribute('data-locale', '${config.defaultLocale}');
    }
  `;
}

function buildLocalizedConfigMaps(
  locales: string[]
): {
  navigationByLocale: Record<string, SiteConfig['navigation']>;
  siteTitleByLocale: Record<string, string>;
  lastUpdatedByLocale: Record<string, string | undefined>;
} {
  const navigationByLocale: Record<string, SiteConfig['navigation']> = {};
  const siteTitleByLocale: Record<string, string> = {};
  const lastUpdatedByLocale: Record<string, string | undefined> = {};

  for (const locale of locales) {
    const localizedConfig = getConfig(locale);
    const about = getPageConfig<{sections:{id:string;title:string}[]}>('about',locale);
    const subNav = (about?.sections || []).filter(s => ['news','story'].includes(s.id)).map(s => ({
      title:s.title, type:'page' as const, target:s.id === 'story' ? 'more' : s.id, href:'/#'+(s.id === 'story' ? 'more':s.id)
    }));
    const order = ['about','news','publications','more','awards','blog','gallery','contact'];
    navigationByLocale[locale] = [...localizedConfig.navigation,...subNav].sort(
      (a,b) => order.indexOf(a.target) - order.indexOf(b.target)
    );
    siteTitleByLocale[locale] = localizedConfig.site.title;
    lastUpdatedByLocale[locale] = localizedConfig.site.last_updated;
  }

  return {
    navigationByLocale,
    siteTitleByLocale,
    lastUpdatedByLocale,
  };
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const config = getConfig();
  const runtimeI18n = getRuntimeI18nConfig(config.i18n);
  const targetLocales = runtimeI18n.enabled ? runtimeI18n.locales : [runtimeI18n.defaultLocale];

  const {
    navigationByLocale,
    siteTitleByLocale,
    lastUpdatedByLocale,
  } = buildLocalizedConfigMaps(targetLocales);

  return (
    <html lang={runtimeI18n.defaultLocale} className="scroll-auto" suppressHydrationWarning>
      <head>
        <link rel="icon" href={config.site.favicon} />
        <link rel="dns-prefetch" href="https://jialeliu.com" />
        <link rel="preconnect" href="https://jialeliu.com" crossOrigin="" />
        <link
          rel="preload"
          as="font"
          type="font/woff2"
          href="https://jialeliu.com/fonts/georgiab.woff2"
          crossOrigin=""
        />
        <script
          dangerouslySetInnerHTML={{
            __html: `
              try {
                const theme = localStorage.getItem('theme-storage');
                const parsed = theme ? JSON.parse(theme) : null;
                const setting = parsed?.state?.theme || 'system';
                const prefersDark = typeof window !== 'undefined' && window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches;
                const effective = setting === 'dark' ? 'dark' : (setting === 'light' ? 'light' : (prefersDark ? 'dark' : 'light'));
                var root = document.documentElement;
                root.classList.add(effective);
                root.setAttribute('data-theme', effective);
              } catch (e) {
                var root = document.documentElement;
                root.classList.add('light');
                root.setAttribute('data-theme', 'light');
              }
            `,
          }}
        />
        <script
          dangerouslySetInnerHTML={{
            __html: buildLocaleBootstrapScript(runtimeI18n),
          }}
        />
        <script defer type="module" src="/folio/init.js" />
        {/* GoatCounter visit analytics: dashboard at https://yiwan233.goatcounter.com */}
        <script
          data-goatcounter="https://yiwan233.goatcounter.com/count"
          async
          src="https://gc.zgo.at/count.js"
        />
      </head>
      <body className="font-sans antialiased">
        <GoatCounterTracker />
        <ThemeProvider>
          <LocaleProvider config={runtimeI18n}>
            <Navigation
              items={config.navigation}
              siteTitle={config.site.title}
              enableOnePageMode={config.features.enable_one_page_mode}
              i18n={runtimeI18n}
              itemsByLocale={navigationByLocale}
              siteTitleByLocale={siteTitleByLocale}
            />
            <main id="top" className="min-h-screen pt-16 lg:pt-20">
              {children}
            </main>
            <Footer
              lastUpdated={config.site.last_updated}
              lastUpdatedByLocale={lastUpdatedByLocale}
              defaultLocale={runtimeI18n.defaultLocale}
            />
          </LocaleProvider>
        </ThemeProvider>
      </body>
    </html>
  );
}
