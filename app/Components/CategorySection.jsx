import React from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { getCategories } from '../action'; // Adjust path according to your folder structure

export default async function CategorySection() {
  // Server-side fetching
  const data = await getCategories();

  // Categories Main Page Schema with dynamic ItemList mapping
  const categoriesPageSchema = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "CollectionPage",
        "@id": "https://www.tigertigerfoods.com/categories/#webpage",
        "url": "https://www.tigertigerfoods.com/categories/",
        "name": "Product Categories | Tiger Tiger Foods",
        "description": "Browse Tiger Tiger's pan-Asian wholesale ranges: canned, drinks, frozen, noodles and rice.",
        "isPartOf": {
          "@id": "https://www.tigertigerfoods.com/#website"
        },
        "inLanguage": "en-GB",
        "mainEntity": {
          "@type": "ItemList",
          "itemListElement": data?.map((cat, index) => ({
            "@type": "ListItem",
            "position": index + 1,
            "name": cat.name,
            "url": `https://www.tigertigerfoods.com/categories/${cat.slug}/`
          })) || []
        }
      },
      {
        "@type": "BreadcrumbList",
        "itemListElement": [
          {
            "@type": "ListItem",
            "position": 1,
            "name": "Home",
            "item": "https://www.tigertigerfoods.com/"
          },
          {
            "@type": "ListItem",
            "position": 2,
            "name": "Categories",
            "item": "https://www.tigertigerfoods.com/categories/"
          }
        ]
      }
    ]
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(categoriesPageSchema) }}
      />

      <section className="max-w-7xl mx-auto px-4 py-12 md:py-20">
        {/* Header Row */}
        <div>
          <h1 className="text-[32px] md:text-[45px] font-black text-[#431A4F] uppercase tracking-tighter">
          All Product Categories
          </h1>
          <p className="text-sm md:text-base leading-relaxed text-[#431A4F] mb-6 opacity-90">
            We have wide variety of products ranging from drinks to noodles and frozen. You name it, we got it.
          </p>
        </div>

        {/* Categories Grid - UI Not Changed */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8">
          {data?.map((category, i) => (
            <Link key={i} href={`/categories/${category.slug}/`}>
              <div className="group relative h-[400px] md:h-[450px] overflow-hidden rounded-[2rem] cursor-pointer shadow-lg bg-gray-100">
                {/* Image Container - Added priority for first 3 items to optimize LCP & Performance score */}
                <Image
                  src={category.image}
                  alt={category.name}
                  fill
                  priority={i < 3}
                  sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
                  className="object-cover transition-transform duration-700 group-hover:scale-110"
                />
                
                {/* Gradient Overlays */}
                <div className="absolute inset-0 bg-gradient-to-t from-black/40 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
                <div className="absolute inset-0 bg-black/5 transition-colors group-hover:bg-black/10" />

                {/* Label Button Overlay with Hover Invert Effect */}
                <div className="absolute bottom-4 left-1/2 -translate-x-1/2 w-fit z-20">
                  <div className="bg-white px-10 py-3 rounded-md shadow-md transition-all duration-300 hover:!bg-[#4e1a51] group/btn">
                    <span 
                      className="text-xl font-semibold whitespace-nowrap transition-colors duration-300 text-[#4e1a51] group-hover/btn:!text-white"
                    >
                      {category.name}
                    </span>
                  </div>
                </div>
              </div>
            </Link>
          ))}
        </div>
      </section>
    </>
  );
}
