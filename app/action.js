"use server";

import { cookies } from "next/headers";

// --- 1. SEARCH ACTION ---
export async function searchProducts(formData) {
  const searchTerm = formData.get("search");
  if (!searchTerm) return [];

  try {
    const res = await fetch(
      `https://backend.tigertigerfoods.com/api/get-products?search=${searchTerm}`
    );
    const data = await res.json();
    return data.success ? data.data : [];
  } catch (error) {
    console.error("Search Error:", error);
    return [];
  }
}

// --- 2. LOGIN ACTION ---
export async function loginUser(email, password) {
  try {
    const res = await fetch("https://backend.tigertigerfoods.com/api/login", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Accept: "application/json",
      },
      body: JSON.stringify({ email, password }),
    });

    const data = await res.json();

    if (res.ok && data?.success) {
      const cookieStore = await cookies();
      cookieStore.set("token", data.token, {
        path: "/",
        httpOnly: true,
        secure: process.env.NODE_ENV === "production",
        maxAge: 60 * 60 * 24, // 1 din
      });

      return { success: true, message: data.message, userData: data.data };
    }

    return { success: false, message: data?.message || "Invalid credentials." };
  } catch (error) {
    console.error("Login Server Error:", error);
    return { success: false, message: "Server connection failed." };
  }
}

// --- 3. FORGOT PASSWORD ACTION ---
export async function sendOtpAction(email) {
  if (!email) return { success: false, message: "Email is required." };

  try {
    const res = await fetch("https://backend.tigertigerfoods.com/api/forgot-password", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Accept: "application/json",
      },
      body: JSON.stringify({ email }),
    });

    const data = await res.json();

    if (res.ok && data?.success) {
      return { 
        success: true, 
        message: data.message || "OTP sent successfully!" 
      };
    }

    return { 
      success: false, 
      message: data?.message || "Email not found in our records." 
    };
  } catch (error) {
    console.error("Forgot PW Error:", error);
    return { success: false, message: "Network error. Please try again." };
  }
}

// --- 4. TRADE REGISTER ACTION ---
export async function registerTradeUser(formData) {
  const rawData = {
    contact_name: formData.get("contact_name"),
    business_name: formData.get("business_name"),
    company_registration: formData.get("company_registration"),
    company_vat: formData.get("company_vat"),
    position_in_business: formData.get("position_in_business"),
    email: formData.get("email"),
    phone: formData.get("phone"),
    password: formData.get("password"),
    address: formData.get("address"),
    address_2: formData.get("address_2"),
    city: formData.get("city"),
    state: formData.get("state"),
    country: formData.get("country"),
    zip_code: formData.get("zip_code"),
    type_business: formData.get("type_business"),
    interest: formData.get("interest"),
  };

  try {
    const res = await fetch("https://backend.tigertigerfoods.com/api/sign-up", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Accept: "application/json",
      },
      body: JSON.stringify(rawData),
    });

    const data = await res.json();

    if (res.ok && data?.success) {
      return { success: true, message: data.message || "Registration Successful!" };
    }

    return { 
      success: false, 
      message: data?.message || "Registration failed." 
    };
  } catch (error) {
    console.error("Registration Error:", error);
    return { success: false, message: "Server connection failed." };
  }
}

// --- 5. GET FEATURED PRODUCTS ---
export async function getFeaturedProducts() {
  try {
    const res = await fetch("https://backend.tigertigerfoods.com/api/get-featured-products", {
      next: { revalidate: 3600 } 
    });
    const data = await res.json();
    return data.success ? data.data : [];
  } catch (error) {
    console.error("Fetch Featured Error:", error);
    return [];
  }
}

// --- 6. GET CATEGORIES ---
export async function getCategories() {
  try {
    const res = await fetch(`https://backend.tigertigerfoods.com/api/get-categories`, {
      next: { revalidate: 3600 } 
    });
    const response = await res.json();
    return response.success ? response.data : [];
  } catch (error) {
    console.error("Error fetching categories:", error);
    return [];
  }
}
// The category API points to a .jpg that does not exist, and the uploaded .png is too slow
// to resize, so this product uses a small copy kept in public/
const IMAGE_FIXES = {
  "801405": "https://www.tigertigerfoods.com/product-images/801405.webp",
};
const withImageFix = (product) =>
  IMAGE_FIXES[String(product?.SKU)]
    ? { ...product, images: IMAGE_FIXES[String(product.SKU)] }
    : product;

export async function getProductsByCategory(slug) {
  // Defensive check
  if (!slug || slug === "undefined") {
    console.warn("Category slug is undefined/missing");
    return { success: false, data: [] };
  }

  try {
    const res = await fetch(
      `https://backend.tigertigerfoods.com/api/get-product-by-category?category=${encodeURIComponent(slug)}`,
      { next: { revalidate: 3600 } }
    );

    if (!res.ok) throw new Error("Fetch failed");
    
    const data = await res.json();
    return { success: data.success || false, data: (data.data || []).map(withImageFix) };
  } catch (error) {
    console.error(`Error for category ${slug}:`, error);
    return { success: false, data: [] };
  }
}
export async function getProductDetail(sku) {
  // Agar SKU undefined hai, toh function execute hi mat hone do
  if (!sku || sku === "undefined") {
    console.error("getProductDetail: SKU is missing or undefined");
    return null;
  }

  try {
    const resList = await fetch(`https://backend.tigertigerfoods.com/api/get-products`, { next: { revalidate: 3600 } });
    const listData = await resList.json();

    const found = listData.data?.find(p => String(p.SKU).trim() === String(sku).trim());
    if (!found) return null;

    // Yahan ensure karein ki ID aur SKU sahi hain
    const url = `https://backend.tigertigerfoods.com/api/get-product-detail/${found.id}/${found.SKU}`;
    const resDetail = await fetch(url, { next: { revalidate: 3600 } });
    
    const finalData = await resDetail.json();
    return finalData.success ? finalData.data : null;
  } catch (e) {
    console.error("Action Error:", e);
    return null;
  }
}


export async function getRelatedProducts(productId) {
  try {
    const res = await fetch(
      `https://backend.tigertigerfoods.com/api/get-related-product/${productId}`,
      { next: { revalidate: 3600 } } // 1 ghante tak data cache rahega
    );
    const response = await res.json();
    return response?.data || [];
  } catch (error) {
    console.error("Error fetching related products:", error);
    return [];
  }
}

export async function getBlogsAction() {
  try {
    const response = await fetch("https://backend.tigertigerfoods.com/api/get-blogs", {
      method: "GET",
      headers: {
        "Content-Type": "application/json",
      },
      // Cache management: 60 seconds tak data cache rahega (ISR)
      next: { revalidate: 60 }, 
    });

    // Agar response ok nahi hai (e.g. 404 or 500)
    if (!response.ok) {
      return {
        success: false,
        message: `API Error: ${response.status}`,
        data: [],
      };
    }

    const result = await response.json();

    // API ke 'success' field ko check karna
    if (result.success) {
      return {
        success: true,
        data: result.data || [],
        message: "Blogs fetched successfully",
      };
    } else {
      return {
        success: false,
        data: [],
        message: result.message || "Failed to fetch blogs",
      };
    }

  } catch (error) {
    console.error("Server Action Error:", error);
    return {
      success: false,
      message: "Server par koi masla aa gaya hai.",
      data: [],
    };
  }
}


// ✅ Single Blog fetch function
export async function getSingleBlogAction(slug) {
  try {
    const res = await fetch(`https://backend.tigertigerfoods.com/api/get-blog/${slug}`, {
      next: { revalidate: 60 },
    });
    const data = await res.json();
    return data.success ? { success: true, data: data.data } : { success: false };
  } catch (error) {
    return { success: false };
  }
}

// ✅ Latest 5 Blogs for Sidebar (Logic Fixed)
export async function getLatestSidebarBlogsAction(currentSlug) {
  try {
    const res = await fetch("https://backend.tigertigerfoods.com/api/get-blogs", {
      next: { revalidate: 60 },
    });
    const data = await res.json();

    if (data.success) {
      const all = data.data.slice().reverse(); // latest first
      const index = all.findIndex((b) => b.slug === currentSlug);
      // The two posts after this one (wrapping round), so every post gets linked from somewhere
      const neighbours = index < 0 ? [] : [1, 2].map((step) => all[(index + step) % all.length]);
      const picked = new Set([currentSlug, ...neighbours.map((b) => b.slug)]);
      const latest = all.filter((b) => !picked.has(b.slug)).slice(0, 5 - neighbours.length);
      const limitedBlogs = [...latest, ...neighbours.filter((b) => b.slug !== currentSlug)];

      return { success: true, data: limitedBlogs };
    }
    return { success: false, data: [] };
  } catch (error) {
    console.error("❌ Sidebar Action Error:", error);
    return { success: false, data: [] };
  }
}



export async function fetchProductsPage(page = 1, limit = 20) {
  const pageNumber = Number(page) || 1;
  const pageSize = Number(limit) || 20;

  try {
    const res = await fetch(
      `https://backend.tigertigerfoods.com/api/get-products?page=${pageNumber}&limit=${pageSize}`,
      { next: { revalidate: 3600 } }
    );

    if (res.ok) {
      const data = await res.json();
      const products = Array.isArray(data.data) ? data.data : [];
      let total = Number(data.total || data.count || 0);

      if (!total && products.length < pageSize) {
        total = (pageNumber - 1) * pageSize + products.length;
      }

      if (products.length > 0 || pageNumber > 1) {
        return {
          products,
          total,
          pageSize,
        };
      }
    }

    const fallbackRes = await fetch("https://backend.tigertigerfoods.com/api/get-products", {
      next: { revalidate: 3600 },
    });
    if (!fallbackRes.ok) {
      throw new Error(`Product API returned ${fallbackRes.status}`);
    }

    const fallbackData = await fallbackRes.json();
    const allProducts = Array.isArray(fallbackData.data) ? fallbackData.data : [];
    const total = allProducts.length;
    const startIndex = (pageNumber - 1) * pageSize;

    return {
      products: allProducts.slice(startIndex, startIndex + pageSize),
      total,
      pageSize,
    };
  } catch (error) {
    console.error("Paged fetch error:", error);
    return { products: [], total: 0, pageSize };
  }
}

export async function fetchAllProducts() {
  try {
    const res = await fetch("https://backend.tigertigerfoods.com/api/get-products", {
      next: { revalidate: 300 },
    });

    if (!res.ok) return [];

    const data = await res.json();
    const rawProducts = Array.isArray(data?.data) ? data.data : [];

    // get-products returns at most 300 items, so pick up the rest from the categories
    if (rawProducts.length >= 300) {
      const categories = await getCategories();
      const lists = await Promise.all(categories.map((c) => getProductsByCategory(c.slug)));
      const seen = new Set(rawProducts.map((item) => String(item?.SKU).trim()));
      for (const item of lists.flatMap((list) => list.data)) {
        if (!seen.has(String(item?.SKU).trim())) rawProducts.push(item);
      }
    }

    // Keep only real products: skip blog entries and items without a SKU
    const productsOnly = rawProducts.filter(
      (item) => item?.type !== "blog" && item?.SKU && String(item.SKU).trim()
    );

    // SKU based unique filtering
    const uniqueProducts = Array.from(
      new Map(productsOnly.map((item) => [String(item.SKU).trim(), item])).values()
    );

    if (process.env.NODE_ENV !== "production") {
      console.log(`Total API Items: ${rawProducts.length} | Unique products: ${uniqueProducts.length}`);
    }

    return uniqueProducts;
  } catch (error) {
    console.error("Critical API Fetch Error:", error.message);
    return [];
  }
}
// Fallback: find a single product directly by SKU through the search endpoint
export async function fetchProductBySku(sku) {
  if (!sku || sku === "undefined") return null;

  try {
    const res = await fetch(
      `https://backend.tigertigerfoods.com/api/get-products?search=${encodeURIComponent(sku)}`,
      { next: { revalidate: 300 } }
    );

    if (!res.ok) return null;

    const data = await res.json();
    const list = Array.isArray(data?.data) ? data.data : [];

    return (
      list.find(
        (p) => p.type !== "blog" && String(p.SKU).trim() === String(sku).trim()
      ) || null
    );
  } catch (error) {
    console.error("fetchProductBySku error:", error.message);
    return null;
  }
}