"use client";

import { useState, useEffect, useRef } from "react";
import Link from "next/link";
import { Search, ShoppingCart, User, Loader2, X, Tag } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { getCart } from "@/actions/cartActions";

export default function Navbar() {
  const [query, setQuery] = useState("");
  const [results, setResults] = useState([]);
  const [isSearching, setIsSearching] = useState(false);
  const [showDropdown, setShowDropdown] = useState(false);
  const [showMobileSearch, setShowMobileSearch] = useState(false);
  const [cartCount, setCartCount] = useState(0);
  const [categories, setCategories] = useState([]);

  const searchRef = useRef(null);
  const mobileInputRef = useRef(null);

  useEffect(() => {
    async function fetchCartCount() {
      const res = await getCart();
      if (res.success) {
        const totalQty = res.items.reduce((sum, item) => sum + item.quantity, 0);
        setCartCount(totalQty);
      }
    }
    fetchCartCount();
  }, []);

  useEffect(() => {
    if (query.trim().length === 0) {
      setResults([]);
      setShowDropdown(false);
      return;
    }

    const fetchSearch = async () => {
      setIsSearching(true);
      setShowDropdown(true);

      try {
        const res = await fetch(`/api/search?q=${query}`);
        const data = await res.json();
        setResults(data.products || []);
        setCategories(data.categories || []); // ✅ नया
      } catch (error) {
        console.error("Search error", error);
      } finally {
        setIsSearching(false);
      }
    };

    const timer = setTimeout(() => {
      fetchSearch();
    }, 300);

    return () => clearTimeout(timer);
  }, [query]);

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (searchRef.current && !searchRef.current.contains(event.target)) {
        setShowDropdown(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  useEffect(() => {
    if (showMobileSearch && mobileInputRef.current) {
      mobileInputRef.current.focus();
    }
  }, [showMobileSearch]);

  const closeMobileSearch = () => {
    setShowMobileSearch(false);
    setQuery("");
    setShowDropdown(false);
  };

  const renderResults = () => (
    <>
      {(categories.length > 0 || results.length > 0) ? (
        <div className="py-2">
          {/* ✅ Category Cards - sabse upar */}
          {categories.map((cat) => (
            <Link
              href={`/category/${encodeURIComponent(cat.name)}`}
              key={cat.name}
              onClick={() => { setShowDropdown(false); setQuery(""); setShowMobileSearch(false); }}
              className="flex items-center justify-between gap-4 px-4 py-3 hover:bg-indigo-50 transition border-b border-slate-50"
            >
              <div className="flex items-center gap-3">
                <div className="size-10 bg-indigo-50 rounded-lg flex items-center justify-center shrink-0">
                  <Tag className="size-5 text-indigo-600" />
                </div>
                <div>
                  <h4 className="text-sm font-bold text-slate-800 capitalize">{cat.name}</h4>
                  <p className="text-xs text-slate-500">{cat.count} product{cat.count !== 1 ? "s" : ""}</p>
                </div>
              </div>
              <span className="text-indigo-600 text-xs font-bold">View All →</span>
            </Link>
          ))}

          {/* Product Name Matches */}
          {results.map((product) => (
            <Link
              href={`/product/${product._id}`}
              key={product._id}
              onClick={() => { setShowDropdown(false); setQuery(""); setShowMobileSearch(false); }}
              className="flex items-center gap-4 px-4 py-3 hover:bg-slate-50 transition"
            >
              <div className="size-12 bg-slate-100 rounded-lg shrink-0 overflow-hidden border border-slate-100 p-1">
                <img src={product.image} alt={product.name} className="w-full h-full object-contain" />
              </div>
              <div className="flex-1 min-w-0">
                <h4 className="text-sm font-semibold text-slate-800 line-clamp-1">{product.name}</h4>
                <p className="text-xs text-slate-500 capitalize mt-0.5">{product.category}</p>
              </div>
              <div className="text-indigo-600 font-bold text-sm">
                ₹{product.price.toLocaleString("en-IN")}
              </div>
            </Link>
          ))}
        </div>
      ) : !isSearching ? (
        <div className="p-6 text-center text-slate-500 text-sm">
          No results found for <span className="font-bold text-slate-800">"{query}"</span>
        </div>
      ) : null}
    </>
  );

  return (
    <>
      <nav className="bg-white border-b border-slate-100 sticky top-0 z-50 shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-20 gap-4 sm:gap-8">

            <Link href="/" className="shrink-0">
              <span className="text-3xl font-extrabold text-slate-900 tracking-tighter">
                Swift<span className="text-indigo-600">Cart</span>
              </span>
            </Link>

            <div className="hidden sm:block flex-1 max-w-2xl relative" ref={searchRef}>
              <div className="relative flex items-center w-full group">
                <div className="absolute left-4 text-slate-400 group-focus-within:text-indigo-600 transition-colors">
                  <Search className="size-5" />
                </div>

                <input
                  type="text"
                  placeholder="Search for products, categories..."
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  onFocus={() => query.trim().length > 0 && setShowDropdown(true)}
                  className="w-full bg-slate-50 border border-slate-200 text-slate-800 rounded-full py-3 pl-12 pr-12 focus:outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100 transition-all shadow-inner"
                />

                <div className="absolute right-4 text-slate-400 flex items-center">
                  {isSearching ? (
                    <Loader2 className="size-5 animate-spin text-indigo-500" />
                  ) : query.length > 0 ? (
                    <button onClick={() => setQuery("")} className="hover:text-red-500 transition">
                      <X className="size-5" />
                    </button>
                  ) : null}
                </div>
              </div>

              <AnimatePresence>
                {showDropdown && (
                  <motion.div
                    initial={{ opacity: 0, y: 10, scale: 0.98 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={{ opacity: 0, y: 10, scale: 0.98 }}
                    transition={{ duration: 0.2 }}
                    className="absolute top-full left-0 w-full mt-2 bg-white rounded-2xl shadow-xl border border-slate-100 overflow-hidden z-50"
                  >
                    {renderResults()}
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

            <div className="flex items-center gap-2 sm:gap-4 shrink-0">
              <button
                onClick={() => setShowMobileSearch(true)}
                className="sm:hidden p-2 text-slate-500 hover:text-indigo-600 hover:bg-indigo-50 rounded-full transition"
              >
                <Search className="size-6" />
              </button>

              <Link href="/cart" className="relative p-2 text-slate-500 hover:text-indigo-600 hover:bg-indigo-50 rounded-full transition">
                <ShoppingCart className="size-6" />
                {cartCount > 0 && (
                  <span className="absolute top-0 right-0 size-5 bg-indigo-600 text-white text-[10px] font-bold rounded-full flex items-center justify-center border-2 border-white shadow-sm">
                    {cartCount}
                  </span>
                )}
              </Link>

              <Link href="/profile" className="p-2 text-slate-500 hover:text-indigo-600 hover:bg-indigo-50 rounded-full transition">
                <User className="size-6" />
              </Link>
            </div>

          </div>
        </div>
      </nav>

      <AnimatePresence>
        {showMobileSearch && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-white sm:hidden flex flex-col"
          >
            <div className="flex items-center gap-3 p-4 border-b border-slate-100">
              <div className="relative flex items-center flex-1 group">
                <div className="absolute left-4 text-slate-400">
                  <Search className="size-5" />
                </div>
                <input
                  ref={mobileInputRef}
                  type="text"
                  placeholder="Search for products..."
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-200 text-slate-800 rounded-full py-3 pl-12 pr-4 focus:outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100 transition-all"
                />
              </div>
              <button
                onClick={closeMobileSearch}
                className="text-slate-500 hover:text-red-500 font-semibold text-sm shrink-0"
              >
                Cancel
              </button>
            </div>

            <div className="flex-1 overflow-y-auto">
              {isSearching && (
                <div className="p-6 flex justify-center">
                  <Loader2 className="size-6 animate-spin text-indigo-500" />
                </div>
              )}
              {!isSearching && query.trim().length > 0 && renderResults()}
              {query.trim().length === 0 && (
                <div className="p-8 text-center text-slate-400 text-sm">
                  Start typing to search products
                </div>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}