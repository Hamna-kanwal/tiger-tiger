import { buildMeta } from '@/lib/seo';

export const metadata = buildMeta({
  title: 'Blog',
  description: 'Articles on Pan Asian ingredients, sourcing, recipes and food trends for restaurants, takeaways and Asian grocers across the UK.',
  path: '/blogs/',
  image: '/og-default.png',
})
export default function BlogsLayout({ children }) {
  return children;
}