"use client";

import { useState, useEffect, useMemo } from "react";
import Link from "next/link";
import {
  Package,
  Plus,
  Search,
  Edit,
  Trash2,
  Tag,
  CheckCircle2,
  XCircle,
  ExternalLink,
  Loader2,
  AlertCircle,
} from "lucide-react";
import ProductModal from "@/components/catalog/ProductModal";
import PriceModal from "@/components/catalog/PriceModal";
import { ProductItem, ProductFormData, PriceFormData } from "@/types/catalog";

export default function ProductsPage() {
  const [products, setProducts] = useState<ProductItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);

  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState<"All" | "Active" | "Disabled">("All");

  const [isProductModalOpen, setIsProductModalOpen] = useState(false);
  const [editingProduct, setEditingProduct] = useState<ProductItem | null>(null);
  const [isPriceModalOpen, setIsPriceModalOpen] = useState(false);
  const [targetProductForPrice, setTargetProductForPrice] = useState<string>("");

  const triggerSuccess = (msg: string) => {
    setSuccessMessage(msg);
    setTimeout(() => setSuccessMessage(null), 4000);
  };

  const fetchProducts = async () => {
    try {
      setLoading(true);
      setErrorMessage(null);
      const res = await fetch("/api/products");
      const json = await res.json();

      if (json.success && Array.isArray(json.data)) {
        const formatted: ProductItem[] = json.data.map((p: any) => ({
          _id: p._id,
          name: p.name,
          description: p.description || p.descreption || "",
          active: p.active !== undefined ? p.active : true,
          pricingCount: p.pricingCount || 0,
          createdAt: p.createdAt
            ? new Date(p.createdAt).toLocaleDateString("en-US", {
                month: "short",
                day: "2-digit",
                year: "numeric",
              })
            : "Recently",
        }));
        setProducts(formatted);
      } else {
        setErrorMessage(json.error || "Failed to load products from database");
      }
    } catch {
      setErrorMessage("Could not connect to database API.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchProducts();
  }, []);

  const filteredProducts = useMemo(() => {
    return products.filter((prod) => {
      const matchesSearch =
        prod.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        prod.description.toLowerCase().includes(searchQuery.toLowerCase());

      const matchesStatus =
        statusFilter === "All"
          ? true
          : statusFilter === "Active"
          ? prod.active
          : !prod.active;

      return matchesSearch && matchesStatus;
    });
  }, [products, searchQuery, statusFilter]);

  const handleCreateProduct = async (data: ProductFormData) => {
    try {
      const res = await fetch("/api/products", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });
      const json = await res.json();

      if (json.success && json.data) {
        const created: ProductItem = {
          _id: json.data._id,
          name: json.data.name,
          description: json.data.description || json.data.descreption || "",
          active: json.data.active,
          pricingCount: 0,
          createdAt: new Date().toLocaleDateString("en-US", {
            month: "short",
            day: "2-digit",
            year: "numeric",
          }),
        };
        setProducts([created, ...products]);
        triggerSuccess(`Product "${created.name}" created successfully!`);
      } else {
        alert(json.error || "Failed to create product");
      }
    } catch {
      alert("Network error: Could not create product");
    }
  };

  const handleUpdateProduct = async (data: ProductFormData) => {
    if (!editingProduct) return;
    try {
      const res = await fetch("/api/products", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ _id: editingProduct._id, ...data }),
      });
      const json = await res.json();

      if (json.success) {
        setProducts(
          products.map((p) =>
            p._id === editingProduct._id ? { ...p, ...data } : p
          )
        );
        triggerSuccess(`Product "${data.name}" updated!`);
      } else {
        alert(json.error || "Failed to update product");
      }
    } catch {
      alert("Network error: Could not update product");
    } finally {
      setEditingProduct(null);
    }
  };

  const handleToggleStatus = async (id: string, currentActive: boolean) => {
    try {
      const res = await fetch("/api/products", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ _id: id, active: !currentActive }),
      });
      const json = await res.json();

      if (json.success) {
        setProducts(
          products.map((p) => (p._id === id ? { ...p, active: !p.active } : p))
        );
      }
    } catch {
      alert("Network error: Could not toggle status");
    }
  };

  const handleDeleteProduct = async (id: string, name: string) => {
    if (confirm(`Are you sure you want to delete product "${name}" and all its pricing tiers?`)) {
      try {
        const res = await fetch(`/api/products?id=${id}`, {
          method: "DELETE",
        });
        const json = await res.json();

        if (json.success) {
          setProducts(products.filter((p) => p._id !== id));
          triggerSuccess(`Product "${name}" deleted.`);
        } else {
          alert(json.error || "Failed to delete product");
        }
      } catch {
        alert("Network error: Could not delete product");
      }
    }
  };

  const handleCreatePrice = async (priceData: PriceFormData) => {
    try {
      const res = await fetch("/api/prices", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(priceData),
      });
      const json = await res.json();

      if (json.success) {
        setProducts(
          products.map((p) =>
            p._id === priceData.product
              ? { ...p, pricingCount: (p.pricingCount || 0) + 1 }
              : p
          )
        );
        triggerSuccess("New pricing plan attached to product!");
      } else {
        alert(json.error || "Failed to create pricing plan");
      }
    } catch {
      alert("Network error: Could not create pricing plan");
    }
  };

  return (
    <div className="space-y-6">
      {successMessage && (
        <div className="flex items-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-xs font-semibold text-emerald-800 shadow-xs">
          <CheckCircle2 className="h-4 w-4 text-emerald-600" />
          <span>{successMessage}</span>
        </div>
      )}

      {errorMessage && (
        <div className="flex items-center justify-between rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-xs text-rose-800 shadow-xs">
          <div className="flex items-center gap-2">
            <AlertCircle className="h-4 w-4 text-rose-600" />
            <span>{errorMessage}</span>
          </div>
          <button
            type="button"
            onClick={fetchProducts}
            className="font-semibold underline hover:text-rose-900 ml-2"
          >
            Retry
          </button>
        </div>
      )}

      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
            Products
          </h1>
          <p className="mt-1 text-xs sm:text-sm text-slate-500">
            Define your SaaS plans, software modules, and billable products.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <Link
            href="/pricing"
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 shadow-2xs hover:bg-slate-50 transition-colors"
          >
            <Tag className="h-3.5 w-3.5 text-slate-500" />
            View All Pricing
          </Link>
          <button
            type="button"
            onClick={() => {
              setEditingProduct(null);
              setIsProductModalOpen(true);
            }}
            className="inline-flex items-center gap-1.5 rounded-lg bg-indigo-600 px-4 py-2 text-xs font-semibold text-white shadow-xs hover:bg-indigo-500 transition-colors"
          >
            <Plus className="h-4 w-4" />
            Add Product
          </button>
        </div>
      </div>

      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between rounded-xl border border-slate-200/80 bg-white p-4 shadow-xs">
        <div className="relative flex-1 max-w-md">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search products by name or description..."
            className="h-9 w-full rounded-lg border border-slate-200 bg-slate-50/50 pl-9 pr-3 text-xs text-slate-900 placeholder-slate-400 outline-none transition focus:border-indigo-500 focus:bg-white focus:ring-1 focus:ring-indigo-500"
          />
        </div>

        <div className="flex rounded-lg bg-slate-100 p-1 text-xs font-medium text-slate-600">
          {(["All", "Active", "Disabled"] as const).map((filter) => (
            <button
              key={filter}
              type="button"
              onClick={() => setStatusFilter(filter)}
              className={`rounded-md px-3 py-1 transition-colors ${
                statusFilter === filter
                  ? "bg-white text-slate-900 shadow-2xs font-semibold"
                  : "hover:text-slate-900"
              }`}
            >
              {filter}
            </button>
          ))}
        </div>
      </div>

      <div className="rounded-xl border border-slate-200/80 bg-white shadow-xs overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="border-b border-slate-100 bg-slate-50/70 text-slate-500 font-semibold">
                <th className="py-3.5 px-5">Product</th>
                <th className="py-3.5 px-5">Description</th>
                <th className="py-3.5 px-5">Pricing Tiers</th>
                <th className="py-3.5 px-5">Status</th>
                <th className="py-3.5 px-5 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {loading ? (
                <tr>
                  <td colSpan={5} className="py-12 text-center text-slate-400">
                    <Loader2 className="mx-auto h-6 w-6 animate-spin text-indigo-600 mb-2" />
                    <p className="text-xs font-medium text-slate-500">
                      Loading products...
                    </p>
                  </td>
                </tr>
              ) : filteredProducts.length === 0 ? (
                <tr>
                  <td colSpan={5} className="py-12 text-center text-slate-400">
                    <Package className="mx-auto h-8 w-8 text-slate-300 mb-2" />
                    <p className="text-sm font-medium text-slate-600">
                      No products found
                    </p>
                    <p className="text-xs text-slate-400 mt-1">
                      {searchQuery
                        ? "Try adjusting your search filter"
                        : "Click 'Add Product' above to create your first billable SaaS item."}
                    </p>
                  </td>
                </tr>
              ) : (
                filteredProducts.map((product) => (
                  <tr
                    key={product._id}
                    className="hover:bg-slate-50/70 transition-colors"
                  >
                    <td className="py-4 px-5">
                      <div className="flex items-center gap-3">
                        <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-indigo-50 font-bold text-indigo-700">
                          <Package className="h-4 w-4" />
                        </div>
                        <div>
                          <div className="font-semibold text-slate-900">
                            {product.name}
                          </div>
                          <span className="text-[11px] text-slate-400 font-mono">
                            {product._id}
                          </span>
                        </div>
                      </div>
                    </td>

                    <td className="py-4 px-5 max-w-sm text-slate-600">
                      <p className="line-clamp-2 text-xs leading-relaxed">
                        {product.description || "No description provided."}
                      </p>
                    </td>

                    <td className="py-4 px-5">
                      <Link
                        href="/pricing"
                        className="inline-flex items-center gap-1.5 text-slate-700 hover:text-indigo-600 font-medium transition-colors"
                      >
                        <Tag className="h-3.5 w-3.5 text-slate-400" />
                        <span>{product.pricingCount || 0} plans</span>
                        <ExternalLink className="h-3 w-3 text-slate-400" />
                      </Link>
                    </td>

                    <td className="py-4 px-5">
                      <button
                        type="button"
                        onClick={() => handleToggleStatus(product._id, product.active)}
                        className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-[11px] font-medium transition-colors ${
                          product.active
                            ? "bg-emerald-50 text-emerald-700 ring-1 ring-emerald-600/20 hover:bg-emerald-100"
                            : "bg-slate-100 text-slate-600 ring-1 ring-slate-200 hover:bg-slate-200"
                        }`}
                        title="Click to toggle status"
                      >
                        {product.active ? (
                          <>
                            <CheckCircle2 className="h-3 w-3 text-emerald-600" />
                            <span>Active</span>
                          </>
                        ) : (
                          <>
                            <XCircle className="h-3 w-3 text-slate-500" />
                            <span>Disabled</span>
                          </>
                        )}
                      </button>
                    </td>

                    <td className="py-4 px-5 text-right">
                      <div className="flex items-center justify-end gap-1">
                        <button
                          type="button"
                          onClick={() => {
                            setTargetProductForPrice(product._id);
                            setIsPriceModalOpen(true);
                          }}
                          className="rounded-lg p-1.5 text-slate-400 hover:bg-indigo-50 hover:text-indigo-600"
                          title="Add Price Plan for this product"
                        >
                          <Tag className="h-4 w-4" />
                        </button>

                        <button
                          type="button"
                          onClick={() => {
                            setEditingProduct(product);
                            setIsProductModalOpen(true);
                          }}
                          className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-indigo-600"
                          title="Edit Product"
                        >
                          <Edit className="h-4 w-4" />
                        </button>

                        <button
                          type="button"
                          onClick={() =>
                            handleDeleteProduct(product._id, product.name)
                          }
                          className="rounded-lg p-1.5 text-slate-400 hover:bg-rose-50 hover:text-rose-600"
                          title="Delete Product"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        <div className="flex items-center justify-between border-t border-slate-100 px-5 py-3 text-xs text-slate-500">
          <span>
            Total: <strong className="font-semibold text-slate-700">{products.length}</strong> products
          </span>
          <span className="text-[11px] text-slate-400">
            Backed by MongoDB Product Collection
          </span>
        </div>
      </div>

      <ProductModal
        isOpen={isProductModalOpen}
        onClose={() => {
          setIsProductModalOpen(false);
          setEditingProduct(null);
        }}
        onSubmit={editingProduct ? handleUpdateProduct : handleCreateProduct}
        initialData={editingProduct}
      />

      <PriceModal
        isOpen={isPriceModalOpen}
        onClose={() => {
          setIsPriceModalOpen(false);
          setTargetProductForPrice("");
        }}
        onSubmit={handleCreatePrice}
        products={products}
        defaultProductId={targetProductForPrice}
      />
    </div>
  );
}
