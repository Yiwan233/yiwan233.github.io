'use client';

import { ChevronDown } from 'lucide-react';
import { motion } from 'framer-motion';
import ReactMarkdown from 'react-markdown';
import { CardPageConfig } from '@/types/page';

const markdownComponents = {
    p: ({ children }: React.ComponentProps<'p'>) => <p className="mb-3 last:mb-0">{children}</p>,
    ul: ({ children }: React.ComponentProps<'ul'>) => <ul className="list-disc list-inside mb-3 space-y-1">{children}</ul>,
    ol: ({ children }: React.ComponentProps<'ol'>) => <ol className="list-decimal list-inside mb-3 space-y-1">{children}</ol>,
    li: ({ children }: React.ComponentProps<'li'>) => <li className="mb-1">{children}</li>,
    a: ({ ...props }) => (
        <a
            {...props}
            target="_blank"
            rel="noopener noreferrer"
            className="text-accent font-medium transition-all duration-200 rounded hover:bg-accent/10 hover:shadow-sm"
        />
    ),
    blockquote: ({ children }: React.ComponentProps<'blockquote'>) => (
        <blockquote className="border-l-4 border-accent/50 pl-4 italic my-4 text-neutral-600 dark:text-neutral-500">
            {children}
        </blockquote>
    ),
    strong: ({ children }: React.ComponentProps<'strong'>) => <strong className="font-semibold text-primary">{children}</strong>,
    em: ({ children }: React.ComponentProps<'em'>) => <em className="italic">{children}</em>,
    code: ({ children }: React.ComponentProps<'code'>) => (
        <code className="px-1.5 py-0.5 rounded bg-neutral-100 dark:bg-neutral-800 text-[0.95em]">{children}</code>
    ),
};

export default function CardPage({ config, sectionId, embedded = false }: { sectionId?: string; config: CardPageConfig; embedded?: boolean }) {
    return (
        <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.4 }}
        >
            <div className={embedded ? "mb-4" : "mb-8"}>
                <h1 className={`${embedded ? "text-2xl" : "text-4xl"} font-serif font-bold text-primary mb-4`}>{config.title}</h1>
                {config.description && (
                    <div className={`${embedded ? "text-base" : "text-lg"} text-neutral-600 dark:text-neutral-500 max-w-2xl leading-relaxed`}>
                        <ReactMarkdown components={markdownComponents}>
                            {config.description}
                        </ReactMarkdown>
                    </div>
                )}
            </div>

            <div className={embedded ? "grid grid-cols-1 sm:grid-cols-2 gap-3 items-start" : "grid gap-6"}>
                {embedded ? config.items.map((item, index) => {
                    const summary = (
                        <span className="flex-1 min-w-0">
                            <span className="flex items-start justify-between gap-2">
                                <span role="heading" aria-level={3} className="text-base font-semibold text-primary leading-snug">{item.title}</span>
                                {item.date && (
                                    <span className="shrink-0 text-xs text-neutral-500 font-medium bg-neutral-100 dark:bg-neutral-800 px-1.5 py-0.5 rounded">{item.date}</span>
                                )}
                            </span>
                            {item.subtitle && <span className="block text-accent mt-1 text-xs sm:text-sm leading-snug">{item.subtitle}</span>}
                        </span>
                    );
                    const body = (
                        <div className="space-y-2">
                            {item.image && <div className="overflow-hidden rounded-lg">
                                <img src={item.image} alt={item.title} className="w-full h-48 object-cover" loading="lazy" />
                            </div>}
                            {item.content && (
                                <div className="text-sm text-neutral-600 dark:text-neutral-500 leading-relaxed">
                                    <ReactMarkdown components={markdownComponents}>{item.content}</ReactMarkdown>
                                </div>
                            )}
                            {item.tags && (
                                <div className="flex flex-wrap gap-2">
                                    {item.tags.map(tag => (
                                        <span key={tag} className="text-xs text-neutral-500 bg-neutral-50 dark:bg-neutral-800/50 px-2 py-1 rounded border border-neutral-100 dark:border-neutral-800">{tag}</span>
                                    ))}
                                </div>
                            )}
                        </div>
                    );
                    return (
                        <details key={index} id={sectionId + '-' + index} className="summary-card group scroll-mt-24 rounded-xl bg-white dark:bg-neutral-900 shadow-sm border border-neutral-200 dark:border-neutral-800 hover:border-accent/40 transition-colors">
                            <summary className="cursor-pointer list-none flex items-start gap-2.5 p-3.5 rounded-xl focus-visible:outline-accent">
                                {summary}
                                <ChevronDown aria-hidden="true" className="size-4 mt-0.5 shrink-0 text-neutral-500 transition-transform group-open:rotate-180 group-open:text-accent" />
                            </summary>
                            <div className="mx-3.5 pb-3.5 pt-2.5 border-t border-neutral-100 dark:border-neutral-800">{body}</div>
                        </details>
                    );
                }) : config.items.map((item, index) => (
                    <motion.div
                        key={index}
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.4, delay: 0.1 * index }}
                        className={`bg-white dark:bg-neutral-900 ${embedded ? "p-4" : "p-6"} rounded-xl shadow-sm border border-neutral-200 dark:border-neutral-800 hover:shadow-lg transition-all duration-200 hover:scale-[1.01]`}
                    >
                        {item.image && (
                            <div className="mb-4 overflow-hidden rounded-lg">
                                <img
                                    src={item.image}
                                    alt={item.title}
                                    className="w-full h-48 object-cover transition-transform duration-300 hover:scale-105"
                                    loading="lazy"
                                />
                            </div>
                        )}
                        <div className="flex flex-col sm:flex-row justify-between items-start gap-2 mb-2">
                            <h3 className={`${embedded ? "text-lg" : "text-xl"} font-semibold text-primary`}>{item.title}</h3>
                            {item.date && (
                                <span className="max-w-full sm:max-w-[40%] shrink-0 text-sm text-neutral-500 font-medium bg-neutral-100 dark:bg-neutral-800 px-2 py-1 rounded">
                                    {item.date}
                                </span>
                            )}
                        </div>
                        {item.subtitle && (
                            <p className={`${embedded ? "text-sm" : "text-base"} text-accent font-medium mb-3`}>{item.subtitle}</p>
                        )}
                        {item.content && (
                            <div className={`${embedded ? "text-sm" : "text-base"} text-neutral-600 dark:text-neutral-500 leading-relaxed`}>
                                <ReactMarkdown components={markdownComponents}>
                                    {item.content}
                                </ReactMarkdown>
                            </div>
                        )}
                        {item.tags && (
                            <div className="flex flex-wrap gap-2 mt-4">
                                {item.tags.map(tag => (
                                    <span key={tag} className="text-xs text-neutral-500 bg-neutral-50 dark:bg-neutral-800/50 px-2 py-1 rounded border border-neutral-100 dark:border-neutral-800">
                                        {tag}
                                    </span>
                                ))}
                            </div>
                        )}
                    </motion.div>
                ))}
            </div>
        </motion.div>
    );
}
