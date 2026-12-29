import { buildMeta } from '@/lib/seo';
import CategorySection from '../Components/CategorySection';

export const metadata = buildMeta({
  title: 'Categories', // <-- Yeh line missing thi!
  description: 'Browse Tiger Tiger categories: rice, noodles, sauces, pastes, frozen foods, drinks and spices, supplied in bulk to UK food businesses.', // Yahan apni description dein
  path: '/categories/', 
  image: '/og-default.png', 
});

export default function CategoriesPage() {
  return <CategorySection />;
}