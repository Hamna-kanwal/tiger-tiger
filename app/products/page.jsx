import Script from 'next/script';
import { fetchProductsPage } from "../action"; 
import Image from 'next/image';
import Link from 'next/link';
import { buildMeta } from '@/lib/seo';

export const metadata = buildMeta({
  title: 'All Products',
  description: 'Sample product description between 120 to 155 characters explaining the product features and wholesale details.',
  path: '/products/',
  image: '/og-default.png',
});

export default async function AllProductsPage({ searchParams }) {
  const resolvedSearchParams = await searchParams;
  const currentPage = Number(resolvedSearchParams.page) || 1;
  const itemsPerPage = 20;

  const { products: currentProducts, total } = await fetchProductsPage(currentPage, itemsPerPage);
  const totalPages = Math.ceil(total / itemsPerPage);

  const getProductImage = (product) => {
    const image = Array.isArray(product.images)
      ? product.images[0]
      : product.images || product.image;

    if (typeof image !== "string" || !image.trim()) {
      return "/placeholder.png";
    }

    if (/^https?:\/\//i.test(image)) {
      return image;
    }

    return `https://backend.tigertigerfoods.com${image.startsWith("/") ? "" : "/"}${image}`;
  };

  // Products shown on this page, used for the ItemList schema
  const itemListProducts = currentProducts.filter((p) => p?.slug && p?.SKU);

  const allProductsSchema = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "CollectionPage",
        "@id": "https://www.tigertigerfoods.com/products/#webpage",
        "url": "https://www.tigertigerfoods.com/products/",
        "name": "All Products | Tiger Tiger Foods",
        "description": "Browse the full Tiger Tiger range of Pan Asian ingredients, from sauces and noodles to drinks, frozen lines and canned goods.",
        "isPartOf": {
          "@id": "https://www.tigertigerfoods.com/#website"
        },
        "about": {
          "@id": "https://www.tigertigerfoods.com/#organization"
        },
        "inLanguage": "en-GB"
      },
      {
        "@type": "ItemList",
        "@id": "https://www.tigertigerfoods.com/products/#itemlist",
        "name": "Tiger Tiger products",
        "numberOfItems": itemListProducts.length,
        "itemListElement": itemListProducts.map((p, i) => ({
          "@type": "ListItem",
          "position": i + 1,
          "url": `https://www.tigertigerfoods.com/products/${p.slug}/${p.SKU}/`,
          "name": p.name || p.slug
        }))
      },
      {
        "@type": "BreadcrumbList",
        "itemListElement": [
          {
            "@type": "ListItem",
            "@position": 1,
            "@name": "Home",
            "@item": "https://www.tigertigerfoods.com/"
          },
          {
            "@type": "ListItem",
            "@position": 2,
            "@name": "All Products",
            "@item": "https://www.tigertigerfoods.com/products/"
          }
        ]
      }
    ]
  };

  return (
    <div className="container mx-auto px-4 py-20 font-outfit">
      <Script
        id="all-products-schema"
        type="application/ld+json"
        strategy="afterInteractive"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(allProductsSchema) }}
      />

      <h1 className="text-4xl font-black text-center text-[#431A4F] mb-4 uppercase italic">
        Our Collection
      </h1>
      
      {/* Products Grid */}
      {currentProducts.length > 0 ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8 mb-20">
          {currentProducts.map((product, index) => (
            <div key={product.SKU || index} className="group bg-white rounded-3xl p-4 shadow-sm border border-gray-100 hover:shadow-xl transition-all">
              <Link href={`/products/${product.slug}/${product.SKU}/`}>
                <div className="aspect-square relative mb-4">
                  <Image
                    src={getProductImage(product)}
                    alt={product.name || "Product Image"}
                    fill
                    sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 25vw"
                    className="object-contain p-2 group-hover:scale-105 transition-transform"
                    priority={index < 4}
                  />
                </div>
                <h3 className="text-lg font-bold text-[#431A4F] uppercase line-clamp-2 leading-tight">
                  {product.name}
                </h3>
                <p className="text-gray-400 mt-2 text-sm font-semibold">SKU: {product.SKU}</p>
              </Link>
            </div>
          ))}
        </div>
      ) : (
        <p className="py-16 text-center text-lg font-semibold text-gray-500">
          No products are available right now. Please check back soon.
        </p>
      )}

      {/* --- PAGINATION --- */}
      {totalPages > 1 && (
        <div className="mt-12 w-full font-outfit">
          <div className="border-t border-gray-200 pt-6">
            <div className="flex items-center justify-center gap-2 flex-wrap w-full select-none">
              
              {/* First Page */}
              <Link href="/products?page=1" className={`px-2 py-2 flex items-center justify-center rounded-xl transition-all bg-[#431A4F] ${currentPage === 1 ? 'opacity-40 pointer-events-none' : 'hover:opacity-80'}`}>
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round"><path d="m18 17-5-5 5-5M11 17l-5-5 5-5"/></svg>
              </Link>
              
              {/* Previous Page */}
              <Link href={`/products?page=${Math.max(1, currentPage - 1)}`} className={`px-2 py-2 flex items-center justify-center rounded-xl transition-all bg-[#431A4F] ${currentPage === 1 ? 'opacity-40 pointer-events-none' : 'hover:opacity-80'}`}>
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round"><path d="m15 18-6-6 6-6"/></svg>
              </Link>

              {/* Dynamic Page Numbers */}
              {(() => {
                const pages = [];
                for (let i = 1; i <= totalPages; i++) {
                   if (i === currentPage || i === 1 || i === totalPages || (i > currentPage - 2 && i < currentPage + 2)) {
                     const isActive = currentPage === i;
                     pages.push(
                       <Link 
                         key={i} 
                         href={`/products?page=${i}`} 
                         prefetch={false}
                         className={`min-w-[40px] h-9 px-3 flex items-center justify-center rounded-xl text-base font-black transition-all ${
                           isActive 
                             ? "bg-[#431A4F] text-white shadow-md scale-105" 
                             : "text-[#431A4F] hover:bg-gray-200"
                         }`}
                       >
                         {i}
                       </Link>
                     );
                   } else if (pages[pages.length - 1]?.props.children !== '...') {
                     pages.push(<span key={`dots-${i}`} className="text-[#431A4F] px-2 flex items-center">...</span>);
                   }
                }
                return pages;
              })()}

              {/* Next Page */}
              <Link href={`/products?page=${Math.min(totalPages, currentPage + 1)}`} className={`px-2 py-2 flex items-center justify-center rounded-xl transition-all bg-[#431A4F] ${currentPage === totalPages ? 'opacity-40 pointer-events-none' : 'hover:opacity-80'}`}>
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round"><path d="m9 18 6-6-6-6"/></svg>
              </Link>
              
              {/* Last Page */}
              <Link href={`/products?page=${totalPages}`} className={`px-2 py-2 flex items-center justify-center rounded-xl transition-all bg-[#431A4F] ${currentPage === totalPages ? 'opacity-40 pointer-events-none' : 'hover:opacity-80'}`}>
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round"><path d="m6 17 5-5-5-5M13 17l5-5-5-5"/></svg>
              </Link>

            </div>
          </div>
        </div>
      )}
    </div>
  );
}
