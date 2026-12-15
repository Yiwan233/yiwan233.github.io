'use client';

import { motion } from 'framer-motion';
import Link from 'next/link';
import { BlogPageConfig } from '@/types/page';
import { BlogPostMeta } from '@/lib/content';
import { useMessages } from '@/lib/i18n/useMessages';

interface BlogListProps {
    embedded?: boolean;
    config: BlogPageConfig;
    posts: BlogPostMeta[];
}

export default function BlogList({ embedded = false, config, posts }: BlogListProps) {
    const messages = useMessages();

    return (
        <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.4 }}
        >
            <div className={embedded ? "mb-4" : "mb-8"}>
                {embedded ? <h2 className="text-2xl font-serif font-bold text-primary mb-4">{config.title}</h2> :
                  <h1 className="text-4xl font-serif font-bold text-primary mb-4">{config.title}</h1>}
                {config.description && (
                    <p className={`${embedded ? "text-base" : "text-lg"} text-neutral-600 dark:text-neutral-500 max-w-2xl leading-relaxed`}>
                        {config.description}
                    </p>
                )}
            </div>

            {posts.length === 0 ? (
                <p className="text-neutral-500">{messages.blog.noPosts}</p>
            ) : (
                <div className={embedded ? "grid gap-3" : "grid gap-6"}>
                    {posts.map((post, index) => (
                        <motion.div
                            key={post.slug}
                            id={embedded ? "post-" + post.slug : undefined}
                            className="scroll-mt-24"
                            initial={{ opacity: 0, y: 20 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ duration: 0.4, delay: 0.1 * index }}
                        >
                            <Link href={`/blog/${post.slug}`} className="block">
                                {embedded ? (
                                    <div className="bg-white dark:bg-neutral-900 p-4 rounded-xl shadow-sm border border-neutral-200 dark:border-neutral-800 hover:border-accent/40 hover:shadow-md transition-all duration-200 group">
                                        <h3 className="text-base sm:text-lg font-semibold text-primary group-hover:text-accent transition-colors leading-snug">{post.title}</h3>
                                        {post.tags.length > 0 && (
                                            <div className="flex flex-wrap gap-1.5 mt-2.5">
                                                {post.tags.map((tag) => (
                                                    <span
                                                        key={tag}
                                                        className="text-xs text-neutral-500 bg-neutral-50 dark:bg-neutral-800/50 px-2 py-0.5 rounded border border-neutral-100 dark:border-neutral-800"
                                                    >
                                                        {tag}
                                                    </span>
                                                ))}
                                            </div>
                                        )}
                                    </div>
                                ) : (
                                    <div className="bg-white dark:bg-neutral-900 p-6 rounded-xl shadow-sm border border-neutral-200 dark:border-neutral-800 hover:shadow-lg transition-all duration-200 hover:scale-[1.01]">
                                        <div className="flex flex-col sm:flex-row justify-between items-start gap-2 mb-2">
                                            <h2 className="text-xl font-semibold text-primary">{post.title}</h2>
                                            {post.date && (
                                                <span className="shrink-0 text-sm text-neutral-500 font-medium bg-neutral-100 dark:bg-neutral-800 px-2 py-1 rounded">
                                                    {post.date}
                                                </span>
                                            )}
                                        </div>
                                        {post.summary && (
                                            <p className="text-base text-neutral-600 dark:text-neutral-500 leading-relaxed mb-3">
                                                {post.summary}
                                            </p>
                                        )}
                                        {post.tags.length > 0 && (
                                            <div className="flex flex-wrap gap-2">
                                                {post.tags.map((tag) => (
                                                    <span
                                                        key={tag}
                                                        className="text-xs text-neutral-500 bg-neutral-50 dark:bg-neutral-800/50 px-2 py-1 rounded border border-neutral-100 dark:border-neutral-800"
                                                    >
                                                        {tag}
                                                    </span>
                                                ))}
                                            </div>
                                        )}
                                    </div>
                                )}
                            </Link>
                        </motion.div>
                    ))}
                </div>
            )}
        </motion.div>
    );
}
