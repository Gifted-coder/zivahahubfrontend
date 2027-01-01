'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { FolderOpen, Pencil, Plus, Search, Trash2, X } from 'lucide-react';
import { apiFetch, formatMoney } from '@/lib/api';
import { useApp } from '@/components/AppContext';

interface CategoryItem {
  id?: string | null;
  name: string;
  description?: string;
  count: number;
  revenueNgn: number;
}

export default function ProductCategoriesPage() {
  const { notify } = useApp();
  const [items, setItems] = useState<CategoryItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [query, setQuery] = useState('');

  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<CategoryItem | null>(null);
  const [catName, setCatName] = useState('');
  const [catDesc, setCatDesc] = useState('');
  const [saving, setSaving] = useState(false);

  const loadCategories = () => {
    setLoading(true);
    apiFetch<{ items: CategoryItem[] }>('/products/categories')
      .then((res) => setItems(res.items || []))
      .catch(() => setItems([]))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    loadCategories();
  }, []);

  const openCreateModal = () => {
    setEditing(null);
    setCatName('');
    setCatDesc('');
    setModalOpen(true);
  };

  const openEditModal = (cat: CategoryItem) => {
    setEditing(cat);
    setCatName(cat.name);
    setCatDesc(cat.description || '');
    setModalOpen(true);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (catName.trim().length < 2) {
      notify('Category name must be at least 2 characters');
      return;
    }
    setSaving(true);
    try {
      if (editing?.id) {
        await apiFetch(`/products/categories/${editing.id}`, {
          method: 'PATCH',
          body: JSON.stringify({ name: catName.trim(), description: catDesc.trim() }),
        });
        notify(`Updated category "${catName.trim()}"`);
      } else {
        await apiFetch('/products/categories', {
          method: 'POST',
          body: JSON.stringify({ name: catName.trim(), description: catDesc.trim() }),
        });
        notify(`Created category "${catName.trim()}"`);
      }
      setModalOpen(false);
      loadCategories();
    } catch (err) {
      notify(err instanceof Error ? err.message : 'Could not save category');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (cat: CategoryItem) => {
    if (!cat.id) return;
    try {
      await apiFetch(`/products/categories/${cat.id}`, { method: 'DELETE' });
      notify(`Deleted category "${cat.name}"`);
      loadCategories();
    } catch (err) {
      notify(err instanceof Error ? err.message : 'Could not delete category');
    }
  };

  const visible = items.filter((c) =>
    !query.trim() ? true : c.name.toLowerCase().includes(query.trim().toLowerCase()),
  );

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="ed-serif text-[28px] sm:text-[32px] font-extrabold tracking-tight text-[#0B1628] leading-[1.12]">
            Product <span className="ed-dash-accent">Categories.</span>
          </h1>
          <p className="text-[13.5px] text-[#64686F] mt-0.5">
            Create and organize your storefront catalog into clean browsable categories.
          </p>
        </div>

        <div className="flex items-center gap-2.5 self-start">
          <button
            type="button"
            onClick={openCreateModal}
            className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-full bg-[#001F3F] hover:bg-[#00152B] text-white text-xs font-semibold shadow-sm transition cursor-pointer"
          >
            <Plus className="h-4 w-4" />
            Create Category
          </button>
          <Link
            href="/products/new"
            className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-full bg-white border border-[#E2D9C6] hover:border-[#001F3F] text-[#0B1628] text-xs font-semibold transition"
          >
            Add Product
          </Link>
        </div>
      </div>

      <div className="zivana-card p-5 space-y-5">
        <div className="relative max-w-md">
          <Search className="h-4 w-4 text-[#8C9098] absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search categories..."
            className="w-full h-10 pl-9 pr-4 rounded-xl bg-[#FAF9F6] border border-[#E7E4DA] text-xs focus:outline-none focus:border-[#001F3F]"
          />
        </div>

        {loading ? (
          <div className="py-12 text-center text-xs text-[#8C9098]">Loading categories...</div>
        ) : visible.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-[#DFDCD2] bg-[#FAF9F6] py-14 px-6 text-center space-y-3">
            <span className="h-11 w-11 rounded-xl bg-[#E8EEF5] text-[#001F3F] inline-flex items-center justify-center mx-auto">
              <FolderOpen className="h-5 w-5" />
            </span>
            <p className="text-sm font-bold text-[#16191D]">No product categories yet</p>
            <p className="text-xs text-[#64686F] max-w-sm mx-auto">
              Create your own categories (e.g. Merch, Design Kits, E-Books) so you can organize products and pick them quickly when adding new items.
            </p>
            <button
              type="button"
              onClick={openCreateModal}
              className="inline-flex items-center gap-1.5 px-5 py-2 rounded-full bg-[#001F3F] hover:bg-[#00152B] text-white text-xs font-semibold transition cursor-pointer"
            >
              <Plus className="h-3.5 w-3.5" />
              Create Category
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {visible.map((cat) => (
              <div
                key={cat.id || cat.name}
                className="rounded-2xl border border-[#ECE9E0] bg-[#FCFBF9] p-5 flex flex-col justify-between gap-4"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="h-10 w-10 rounded-xl bg-[#E8EEF5] text-[#001F3F] flex items-center justify-center shrink-0">
                    <FolderOpen className="h-5 w-5" />
                  </span>
                  <div className="flex items-center gap-1.5">
                    <span className="px-2.5 py-1 rounded-full bg-[#F2F0EA] text-xs font-semibold text-[#16191D]">
                      {cat.count} {cat.count === 1 ? 'product' : 'products'}
                    </span>
                    {cat.id && (
                      <>
                        <button
                          type="button"
                          onClick={() => openEditModal(cat)}
                          title="Rename category"
                          className="h-7 w-7 rounded-lg bg-white border border-[#E7E4DA] hover:border-[#001F3F] text-[#475569] flex items-center justify-center cursor-pointer"
                        >
                          <Pencil className="h-3.5 w-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDelete(cat)}
                          title="Delete category"
                          className="h-7 w-7 rounded-lg bg-white border border-[#E7E4DA] hover:border-[#E76F51] text-[#64748B] hover:text-[#E76F51] flex items-center justify-center cursor-pointer"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </>
                    )}
                  </div>
                </div>
                <div>
                  <h2 className="text-[16px] font-semibold text-[#16191D]">{cat.name}</h2>
                  {cat.description && (
                    <p className="text-xs text-[#64686F] mt-0.5 line-clamp-2">{cat.description}</p>
                  )}
                  <p className="text-xs text-[#64686F] mt-2">
                    Total revenue:{' '}
                    <span className="font-mono font-bold text-[#001F3F]">
                      {formatMoney(cat.revenueNgn, 'NGN')}
                    </span>
                  </p>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Create / Edit Category Modal */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="w-full max-w-md rounded-2xl bg-white border border-[#E7E4DA] p-6 shadow-2xl space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-base font-extrabold text-[#0B1628]">
                  {editing ? 'Edit Category' : 'Create Product Category'}
                </h2>
                <p className="text-xs text-[#64748B]">
                  {editing
                    ? 'Renaming also updates all products inside this category.'
                    : 'Organize digital & physical items into clean storefront sections.'}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                className="h-8 w-8 rounded-full bg-[#FAF9F6] flex items-center justify-center text-[#64748B] cursor-pointer"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <form onSubmit={handleSave} className="space-y-3.5">
              <div>
                <label className="block text-xs font-bold text-[#475569] mb-1">
                  Category Name
                </label>
                <input
                  type="text"
                  required
                  value={catName}
                  onChange={(e) => setCatName(e.target.value)}
                  placeholder="e.g. Branded Merch, Design Kits, Video Courses"
                  className="w-full h-10 px-3.5 rounded-xl bg-[#FAF9F6] border border-[#E2D9C6] text-xs font-semibold text-[#0B1628] focus:outline-none focus:border-[#001F3F]"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-[#475569] mb-1">
                  Short Description <span className="font-normal text-[#8C9098]">(Optional)</span>
                </label>
                <textarea
                  rows={2}
                  value={catDesc}
                  onChange={(e) => setCatDesc(e.target.value)}
                  placeholder="What kind of products belong here?"
                  className="w-full p-3 rounded-xl bg-[#FAF9F6] border border-[#E2D9C6] text-xs text-[#0B1628] focus:outline-none focus:border-[#001F3F]"
                />
              </div>

              <div className="pt-2 flex items-center justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="px-4 py-2 rounded-full border border-[#E2D9C6] text-xs font-semibold text-[#475569] cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="px-5 py-2 rounded-full bg-[#001F3F] hover:bg-[#00152B] text-white text-xs font-bold cursor-pointer disabled:opacity-60"
                >
                  {saving ? 'Saving...' : editing ? 'Save Changes' : 'Create Category'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
