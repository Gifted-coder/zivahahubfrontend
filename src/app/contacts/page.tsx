'use client';

import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowLeft,
  ChevronRight,
  Download,
  Mail,
  MoreHorizontal,
  Plus,
  Search,
  Send,
  Trash2,
  Upload,
  UserPlus,
  X,
} from 'lucide-react';
import { apiFetch, formatMoney } from '@/lib/api';
import { useApp } from '@/components/AppContext';

interface ContactItem {
  id: string;
  name: string;
  email: string;
  phone: string;
  source: string;
  isCustomer: boolean;
  totalSpentNgn: number;
  listIds: string[];
  createdAt: string;
}

interface ContactListItem {
  id: string;
  name: string;
  source: string;
  automation: string;
  contactsCount: number;
  customersCount: number;
  spentNgn: number;
  memberIds: string[];
  createdAt: string;
}

type MainTab = 'lists' | 'all';
type CreateModalStep = null | 'choose' | 'empty' | 'pick' | 'csv';
type AddContactTab = 'existing' | 'manual' | 'csv';

function parseCsvText(raw: string): Array<{ name: string; email: string; phone: string }> {
  const lines = raw
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter(Boolean);
  if (lines.length === 0) return [];

  const first = lines[0].toLowerCase();
  const hasHeader = first.includes('email') || first.includes('name') || first.includes('phone');
  const headers = hasHeader
    ? lines[0].split(',').map((h) => h.trim().toLowerCase().replace(/^"|"$/g, ''))
    : ['name', 'email', 'phone'];
  const startIdx = hasHeader ? 1 : 0;

  const emailIdx = headers.findIndex((h) => h.includes('email'));
  const nameIdx = headers.findIndex((h) => h.includes('name'));
  const phoneIdx = headers.findIndex((h) => h.includes('phone') || h.includes('mobile') || h.includes('whatsapp'));

  const results: Array<{ name: string; email: string; phone: string }> = [];
  for (let i = startIdx; i < lines.length; i++) {
    const cols = lines[i].split(',').map((c) => c.trim().replace(/^"|"$/g, ''));
    const email = (emailIdx >= 0 ? cols[emailIdx] : cols.find((c) => c.includes('@')) || '').trim();
    if (!email || !email.includes('@')) continue;
    const name = (nameIdx >= 0 ? cols[nameIdx] : cols[0] !== email ? cols[0] : '') || email.split('@')[0];
    const phone = phoneIdx >= 0 ? cols[phoneIdx] || '' : '';
    results.push({ name, email, phone });
  }
  return results;
}

export default function ContactsPage() {
  const { currency, notify } = useApp();
  const [activeTab, setActiveTab] = useState<MainTab>('lists');
  const [contacts, setContacts] = useState<ContactItem[]>([]);
  const [lists, setLists] = useState<ContactListItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedListId, setSelectedListId] = useState<string | null>(null);
  const [searchAll, setSearchAll] = useState('');

  // Create List modal flow
  const [createStep, setCreateStep] = useState<CreateModalStep>(null);
  const [newListName, setNewListName] = useState('');
  const [pickedIdsForNewList, setPickedIdsForNewList] = useState<string[]>([]);
  const [creatingList, setCreatingList] = useState(false);

  // List actions menu & rename
  const [menuOpen, setMenuOpen] = useState(false);
  const [renaming, setRenaming] = useState(false);
  const [renameDraft, setRenameDraft] = useState('');

  // Add Contacts modal (3 tabs: Your contacts | Add manually | Import CSV)
  const [addModalOpen, setAddModalOpen] = useState(false);
  const [addTab, setAddTab] = useState<AddContactTab>('existing');
  const [pickSearch, setPickSearch] = useState('');
  const [selectedIdsToAdd, setSelectedIdsToAdd] = useState<string[]>([]);
  const [manualName, setManualName] = useState('');
  const [manualEmail, setManualEmail] = useState('');
  const [manualDial, setManualDial] = useState('+234');
  const [manualPhone, setManualPhone] = useState('');
  const [csvRows, setCsvRows] = useState<Array<{ name: string; email: string; phone: string }>>([]);
  const [csvFileName, setCsvFileName] = useState('');
  const [submittingAdd, setSubmittingAdd] = useState(false);
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const createCsvInputRef = useRef<HTMLInputElement | null>(null);

  // Broadcast modal
  const [broadcastOpen, setBroadcastOpen] = useState(false);
  const [bcSubject, setBcSubject] = useState('');
  const [bcMessage, setBcMessage] = useState('');
  const [sendingBc, setSendingBc] = useState(false);

  const load = useCallback(async () => {
    try {
      const res = await apiFetch<{ contacts: ContactItem[]; lists: ContactListItem[] }>('/contacts');
      setContacts(res.contacts || []);
      setLists(res.lists || []);
    } catch {
      setContacts([]);
      setLists([]);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const selectedList = useMemo(
    () => lists.find((l) => l.id === selectedListId) || null,
    [lists, selectedListId],
  );

  const listMembers = useMemo(() => {
    if (!selectedList) return [];
    const set = new Set(selectedList.memberIds);
    return contacts.filter((c) => set.has(c.id));
  }, [contacts, selectedList]);

  const availableContactsForList = useMemo(() => {
    const memberSet = new Set(selectedList?.memberIds || []);
    const q = pickSearch.trim().toLowerCase();
    return contacts.filter((c) => {
      if (selectedList && memberSet.has(c.id)) return false;
      if (!q) return true;
      return (
        c.name.toLowerCase().includes(q) ||
        c.email.toLowerCase().includes(q) ||
        c.phone.toLowerCase().includes(q)
      );
    });
  }, [contacts, selectedList, pickSearch]);

  const filteredAllContacts = useMemo(() => {
    const q = searchAll.trim().toLowerCase();
    if (!q) return contacts;
    return contacts.filter(
      (c) =>
        c.name.toLowerCase().includes(q) ||
        c.email.toLowerCase().includes(q) ||
        c.phone.toLowerCase().includes(q) ||
        c.source.toLowerCase().includes(q),
    );
  }, [contacts, searchAll]);

  const downloadSampleCsv = () => {
    const sample =
      'name,email,phone\nAdaeze Okafor,adaeze@example.com,+2348012345678\nTunde Bakare,tunde@example.com,+2348098765432\n';
    const blob = new Blob([sample], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'zivanahub-contacts-sample.csv';
    a.click();
    URL.revokeObjectURL(url);
  };

  const exportAllCsv = () => {
    const rows = [
      ['Name', 'Email', 'Phone', 'Source', 'Total Spent (NGN)', 'Created At'],
      ...filteredAllContacts.map((c) => [
        c.name,
        c.email,
        c.phone || '',
        c.source,
        String(c.totalSpentNgn),
        c.createdAt.slice(0, 10),
      ]),
    ];
    const csv = rows.map((r) => r.map((v) => `"${v.replace(/"/g, '""')}"`).join(',')).join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'zivanahub-contacts.csv';
    a.click();
    URL.revokeObjectURL(url);
    notify('Contacts exported as CSV');
  };

  const handleCreateEmptyOrPickedList = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newListName.trim()) return;
    setCreatingList(true);
    try {
      const res = await apiFetch<{ list: { id: string }; addedCount: number }>('/contacts/lists', {
        method: 'POST',
        body: JSON.stringify({
          name: newListName.trim(),
          source: 'Created by you',
          contactIds: createStep === 'pick' ? pickedIdsForNewList : [],
        }),
      });
      notify(`List created · ${res.addedCount} contact${res.addedCount === 1 ? '' : 's'} added.`);
      setNewListName('');
      setPickedIdsForNewList([]);
      setCreateStep(null);
      await load();
      if (res.list?.id) setSelectedListId(res.list.id);
    } catch (err) {
      notify(err instanceof Error ? err.message : 'Could not create list.');
    } finally {
      setCreatingList(false);
    }
  };

  const handleCreateListFromCsv = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newListName.trim() || csvRows.length === 0) return;
    setCreatingList(true);
    try {
      const res = await apiFetch<{ imported: number; listId: string | null }>('/contacts/import', {
        method: 'POST',
        body: JSON.stringify({
          listName: newListName.trim(),
          rows: csvRows,
        }),
      });
      notify(`List created · ${res.imported} contacts imported.`);
      setNewListName('');
      setCsvRows([]);
      setCsvFileName('');
      setCreateStep(null);
      await load();
      if (res.listId) setSelectedListId(res.listId);
    } catch (err) {
      notify(err instanceof Error ? err.message : 'Could not import CSV.');
    } finally {
      setCreatingList(false);
    }
  };

  const handleDeleteList = async (id: string) => {
    try {
      await apiFetch(`/contacts/lists/${id}`, { method: 'DELETE' });
      notify('List deleted');
      setSelectedListId(null);
      setMenuOpen(false);
      load();
    } catch {
      notify('Could not delete list');
    }
  };

  const handleRenameList = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedList || !renameDraft.trim()) return;
    try {
      await apiFetch(`/contacts/lists/${selectedList.id}`, {
        method: 'PATCH',
        body: JSON.stringify({ name: renameDraft.trim() }),
      });
      notify('List renamed');
      setRenaming(false);
      load();
    } catch {
      notify('Could not rename list');
    }
  };

  const handleAutomationChange = async (val: string) => {
    if (!selectedList) return;
    try {
      await apiFetch(`/contacts/lists/${selectedList.id}`, {
        method: 'PATCH',
        body: JSON.stringify({ automation: val }),
      });
      notify(val ? `Automation set to ${val}` : 'Automation cleared');
      load();
    } catch {
      notify('Could not update automation');
    }
  };

  const handleAddContactsSubmit = async () => {
    setSubmittingAdd(true);
    try {
      if (addTab === 'existing') {
        if (!selectedList || selectedIdsToAdd.length === 0) return;
        await apiFetch(`/contacts/lists/${selectedList.id}/members`, {
          method: 'POST',
          body: JSON.stringify({ contactIds: selectedIdsToAdd }),
        });
        notify(`Added ${selectedIdsToAdd.length} contact(s) to ${selectedList.name}`);
        setSelectedIdsToAdd([]);
      } else if (addTab === 'manual') {
        if (!manualEmail.trim()) return;
        const phoneFull = manualPhone.trim() ? `${manualDial}${manualPhone.trim().replace(/^0+/, '')}` : '';
        await apiFetch('/contacts', {
          method: 'POST',
          body: JSON.stringify({
            name: manualName.trim(),
            email: manualEmail.trim(),
            phone: phoneFull,
            ...(selectedList ? { listId: selectedList.id } : {}),
          }),
        });
        notify('Contact added!');
        setManualName('');
        setManualEmail('');
        setManualPhone('');
      } else if (addTab === 'csv') {
        if (csvRows.length === 0) return;
        const res = await apiFetch<{ imported: number }>('/contacts/import', {
          method: 'POST',
          body: JSON.stringify({
            ...(selectedList ? { listId: selectedList.id } : {}),
            rows: csvRows,
          }),
        });
        notify(`Imported ${res.imported} contact(s)!`);
        setCsvRows([]);
        setCsvFileName('');
      }
      setAddModalOpen(false);
      load();
    } catch (err) {
      notify(err instanceof Error ? err.message : 'Could not add contact(s).');
    } finally {
      setSubmittingAdd(false);
    }
  };

  const handleRemoveFromList = async (contactId: string) => {
    if (!selectedList) return;
    try {
      await apiFetch(`/contacts/lists/${selectedList.id}/members/${contactId}`, {
        method: 'DELETE',
      });
      notify('Removed from list');
      load();
    } catch {
      notify('Could not remove contact');
    }
  };

  const handleDeleteContact = async (contactId: string) => {
    try {
      await apiFetch(`/contacts/${contactId}`, { method: 'DELETE' });
      notify('Contact deleted');
      load();
    } catch {
      notify('Could not delete contact');
    }
  };

  const handleSendBroadcast = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedList || !bcSubject.trim() || !bcMessage.trim()) return;
    setSendingBc(true);
    try {
      const res = await apiFetch<{ sentCount: number }>(`/contacts/lists/${selectedList.id}/broadcast`, {
        method: 'POST',
        body: JSON.stringify({ subject: bcSubject, message: bcMessage }),
      });
      notify(`Broadcast sent to ${res.sentCount} contact(s)!`);
      setBcSubject('');
      setBcMessage('');
      setBroadcastOpen(false);
    } catch (err) {
      notify(err instanceof Error ? err.message : 'Could not send broadcast.');
    } finally {
      setSendingBc(false);
    }
  };

  const handleCsvFileSelected = async (file: File | undefined) => {
    if (!file) return;
    setCsvFileName(file.name);
    const text = await file.text();
    const parsed = parseCsvText(text);
    setCsvRows(parsed);
    if (parsed.length === 0) {
      notify('No valid email rows found in CSV file.');
    }
  };

  return (
    <div className="space-y-6 w-full max-w-5xl">
      {/* Page Title */}
      <div className="flex items-center justify-between gap-4">
        <div>
          <h1 className="ed-serif text-[28px] sm:text-[32px] font-extrabold tracking-tight text-[#0B1628] leading-[1.12]">
            Your <span className="ed-dash-accent">Contacts.</span>
          </h1>
          <p className="text-[13.5px] text-[#475569] mt-1">
            Organize your audience into lists, import CSVs, and send targeted email broadcasts.
          </p>
        </div>
      </div>

      {/* LIST DETAIL VIEW */}
      {selectedList ? (
        <div className="space-y-6">
          <button
            type="button"
            onClick={() => {
              setSelectedListId(null);
              setMenuOpen(false);
            }}
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#64686F] hover:text-[#0B1628] cursor-pointer"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            Lists
          </button>

          {/* Header row */}
          <div className="flex flex-wrap items-center justify-between gap-3">
            {renaming ? (
              <form onSubmit={handleRenameList} className="flex items-center gap-2">
                <input
                  value={renameDraft}
                  onChange={(e) => setRenameDraft(e.target.value)}
                  className="h-9 px-3 rounded-xl bg-white border border-[#001F3F] text-sm font-bold text-[#16191D]"
                  autoFocus
                />
                <button
                  type="submit"
                  className="px-3 py-1.5 rounded-xl bg-[#001F3F] text-white text-xs font-semibold cursor-pointer"
                >
                  Save
                </button>
                <button
                  type="button"
                  onClick={() => setRenaming(false)}
                  className="px-3 py-1.5 rounded-xl text-xs font-semibold text-[#64686F] hover:bg-[#F2F0EA] cursor-pointer"
                >
                  Cancel
                </button>
              </form>
            ) : (
              <h2 className="text-xl font-bold text-[#16191D]">{selectedList.name}</h2>
            )}

            <div className="flex items-center gap-2 relative">
              <div className="relative">
                <button
                  type="button"
                  onClick={() => setMenuOpen((o) => !o)}
                  className="h-9 w-9 rounded-xl bg-white border border-[#E7E4DA] hover:bg-[#FAF9F6] flex items-center justify-center text-[#4B4F56] cursor-pointer"
                >
                  <MoreHorizontal className="h-4 w-4" />
                </button>
                {menuOpen && (
                  <div className="absolute right-0 mt-1.5 w-40 rounded-xl bg-white border border-[#E7E4DA] shadow-lg py-1 z-20">
                    <button
                      type="button"
                      onClick={() => {
                        setRenameDraft(selectedList.name);
                        setRenaming(true);
                        setMenuOpen(false);
                      }}
                      className="w-full text-left px-3.5 py-2 text-xs font-medium text-[#16191D] hover:bg-[#FAF9F6] cursor-pointer"
                    >
                      Rename list
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDeleteList(selectedList.id)}
                      className="w-full text-left px-3.5 py-2 text-xs font-semibold text-[#B91C1C] hover:bg-[#FCE8E6] cursor-pointer"
                    >
                      Delete list
                    </button>
                  </div>
                )}
              </div>

              <button
                type="button"
                onClick={() => {
                  setAddTab('existing');
                  setAddModalOpen(true);
                }}
                className="h-9 px-4 rounded-xl bg-white border border-[#E7E4DA] hover:bg-[#FAF9F6] text-xs font-semibold text-[#16191D] cursor-pointer"
              >
                Add contacts
              </button>

              <button
                type="button"
                onClick={() => setBroadcastOpen(true)}
                className="h-9 px-4 rounded-xl bg-[#001F3F] hover:bg-[#00152B] text-white text-xs font-semibold cursor-pointer inline-flex items-center gap-1.5"
              >
                <Send className="h-3.5 w-3.5" />
                Send broadcast
              </button>
            </div>
          </div>

          {/* 5-Column Stats Bar */}
          <div className="rounded-2xl bg-white border border-[#E7E4DA] grid grid-cols-2 sm:grid-cols-5 divide-y sm:divide-y-0 sm:divide-x divide-[#F0EDE5]">
            <div className="px-4 py-3.5">
              <p className="text-[11px] text-[#64686F]">Source</p>
              <p className="text-sm font-bold text-[#16191D] mt-0.5">{selectedList.source}</p>
            </div>
            <div className="px-4 py-3.5">
              <p className="text-[11px] text-[#64686F]">Contacts</p>
              <p className="text-sm font-bold font-mono text-[#16191D] mt-0.5">
                {selectedList.contactsCount}
              </p>
            </div>
            <div className="px-4 py-3.5">
              <p className="text-[11px] text-[#64686F]">Automation</p>
              <select
                value={selectedList.automation || ''}
                onChange={(e) => handleAutomationChange(e.target.value)}
                className="mt-0.5 text-sm font-bold text-[#001F3F] underline bg-transparent cursor-pointer focus:outline-none"
              >
                <option value="">Choose one</option>
                <option value="Welcome Email">Welcome Email</option>
                <option value="Product Launch Drip">Product Launch Drip</option>
                <option value="VIP Discount Offer">VIP Discount Offer</option>
              </select>
            </div>
            <div className="px-4 py-3.5">
              <p className="text-[11px] text-[#64686F]">Customers</p>
              <p className="text-sm font-bold font-mono text-[#16191D] mt-0.5">
                {selectedList.customersCount}{' '}
                <span className="text-xs font-normal text-[#64686F]">
                  (
                  {selectedList.contactsCount > 0
                    ? Math.round((selectedList.customersCount / selectedList.contactsCount) * 100)
                    : 0}
                  %)
                </span>
              </p>
            </div>
            <div className="px-4 py-3.5">
              <p className="text-[11px] text-[#64686F]">Spent</p>
              <p className="text-sm font-bold font-mono text-[#16191D] mt-0.5">
                {formatMoney(selectedList.spentNgn, currency)}
              </p>
            </div>
          </div>

          {/* Members List or Empty State */}
          {listMembers.length === 0 ? (
            <div className="py-16 text-center space-y-3">
              <p className="text-sm font-semibold text-[#16191D]">No contacts yet</p>
              <button
                type="button"
                onClick={() => {
                  setAddTab('manual');
                  setAddModalOpen(true);
                }}
                className="px-5 py-2.5 rounded-xl bg-[#001F3F] hover:bg-[#00152B] text-white text-xs font-semibold cursor-pointer"
              >
                Add contacts
              </button>
            </div>
          ) : (
            <div className="rounded-2xl bg-white border border-[#E7E4DA] overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead>
                  <tr className="border-b border-[#F0EDE5] text-[11px] text-[#64686F] uppercase">
                    <th className="px-5 py-3 font-semibold">Contact</th>
                    <th className="px-5 py-3 font-semibold">Phone</th>
                    <th className="px-5 py-3 font-semibold">Source</th>
                    <th className="px-5 py-3 font-semibold">Spent</th>
                    <th className="px-5 py-3 font-semibold text-right">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#F0EDE5]">
                  {listMembers.map((c) => (
                    <tr key={c.id} className="hover:bg-[#FAF9F6]">
                      <td className="px-5 py-3.5">
                        <p className="font-semibold text-[#16191D]">{c.name}</p>
                        <p className="text-[11px] text-[#64686F]">{c.email}</p>
                      </td>
                      <td className="px-5 py-3.5 font-mono text-[#4B4F56]">{c.phone || '—'}</td>
                      <td className="px-5 py-3.5 text-[#64686F]">{c.source}</td>
                      <td className="px-5 py-3.5 font-mono font-semibold text-[#001F3F]">
                        {formatMoney(c.totalSpentNgn, currency)}
                      </td>
                      <td className="px-5 py-3.5 text-right">
                        <button
                          type="button"
                          onClick={() => handleRemoveFromList(c.id)}
                          className="text-xs font-semibold text-[#B91C1C] hover:underline cursor-pointer"
                        >
                          Remove
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      ) : (
        /* MAIN TABS VIEW (Lists | All contacts) */
        <>
          <div className="border-b border-[#E7E4DA] flex items-center gap-6">
            {(
              [
                { id: 'lists', label: 'Lists', count: lists.length },
                { id: 'all', label: 'All contacts', count: contacts.length },
              ] as Array<{ id: MainTab; label: string; count: number }>
            ).map((tab) => {
              const isActive = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setActiveTab(tab.id)}
                  className={`relative pb-3 text-sm font-semibold transition cursor-pointer flex items-center gap-2 ${
                    isActive ? 'text-[#0B1628]' : 'text-[#64686F] hover:text-[#16191D]'
                  }`}
                >
                  {tab.label}
                  {tab.count > 0 && (
                    <span className="px-1.5 py-0.5 rounded-full text-[10px] font-bold bg-[#EDF2F8] text-[#001F3F]">
                      {tab.count}
                    </span>
                  )}
                  {isActive && (
                    <span className="absolute left-0 right-0 bottom-0 h-[2.5px] rounded-full bg-[#001F3F]" />
                  )}
                </button>
              );
            })}
          </div>

          {/* TAB 1: LISTS */}
          {activeTab === 'lists' && (
            <div>
              {loading ? (
                <div className="py-16 text-center text-xs text-[#64686F]">Loading lists...</div>
              ) : lists.length === 0 ? (
                <div className="py-20 text-center space-y-3">
                  <h2 className="text-base font-bold text-[#16191D]">No lists yet</h2>
                  <p className="text-xs text-[#64686F] max-w-sm mx-auto">
                    Every form starts its own list. You can also make one yourself.
                  </p>
                  <button
                    type="button"
                    onClick={() => setCreateStep('choose')}
                    className="mt-2 px-5 py-2.5 rounded-xl bg-[#001F3F] hover:bg-[#00152B] text-white text-xs font-semibold cursor-pointer transition"
                  >
                    Create list
                  </button>
                </div>
              ) : (
                <div className="space-y-4">
                  <div className="flex items-center justify-between gap-3">
                    <p className="text-xs text-[#64686F]">
                      {lists.length} audience list{lists.length === 1 ? '' : 's'}
                    </p>
                    <button
                      type="button"
                      onClick={() => setCreateStep('choose')}
                      className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#001F3F] hover:bg-[#00152B] text-white text-xs font-semibold cursor-pointer"
                    >
                      <Plus className="h-3.5 w-3.5" />
                      Create list
                    </button>
                  </div>

                  <div className="rounded-2xl bg-white border border-[#E7E4DA] divide-y divide-[#F0EDE5]">
                    {lists.map((l) => (
                      <div
                        key={l.id}
                        onClick={() => setSelectedListId(l.id)}
                        className="px-5 py-4 flex items-center justify-between gap-4 hover:bg-[#FAF9F6] cursor-pointer transition"
                      >
                        <div className="min-w-0">
                          <p className="text-sm font-bold text-[#16191D]">{l.name}</p>
                          <p className="text-xs text-[#64686F] mt-0.5">
                            {l.source} · {l.contactsCount} contact{l.contactsCount === 1 ? '' : 's'} ·{' '}
                            {l.customersCount} customer{l.customersCount === 1 ? '' : 's'}
                          </p>
                        </div>
                        <div className="flex items-center gap-4 shrink-0">
                          <span className="text-xs font-mono font-bold text-[#001F3F]">
                            {formatMoney(l.spentNgn, currency)}
                          </span>
                          <ChevronRight className="h-4 w-4 text-[#8C9098]" />
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}

          {/* TAB 2: ALL CONTACTS */}
          {activeTab === 'all' && (
            <div className="space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="relative flex-1 min-w-[220px] max-w-sm">
                  <Search className="h-4 w-4 text-[#8C9098] absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    value={searchAll}
                    onChange={(e) => setSearchAll(e.target.value)}
                    placeholder="Search name, email, or phone..."
                    className="w-full h-9 pl-9 pr-3.5 rounded-xl bg-white border border-[#E7E4DA] text-xs text-[#16191D] focus:outline-none focus:border-[#001F3F]"
                  />
                </div>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={exportAllCsv}
                    className="inline-flex items-center gap-1.5 h-9 px-3.5 rounded-xl bg-white border border-[#E7E4DA] hover:bg-[#FAF9F6] text-xs font-semibold text-[#16191D] cursor-pointer"
                  >
                    <Download className="h-3.5 w-3.5" />
                    Export CSV
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setAddTab('manual');
                      setAddModalOpen(true);
                    }}
                    className="inline-flex items-center gap-1.5 h-9 px-4 rounded-xl bg-[#001F3F] hover:bg-[#00152B] text-white text-xs font-semibold cursor-pointer"
                  >
                    <UserPlus className="h-3.5 w-3.5" />
                    Add contacts
                  </button>
                </div>
              </div>

              {filteredAllContacts.length === 0 ? (
                <div className="rounded-2xl bg-white border border-[#E7E4DA] py-16 text-center space-y-2">
                  <p className="text-sm font-semibold text-[#16191D]">No contacts yet</p>
                  <p className="text-xs text-[#64686F]">
                    Storefront buyers appear here automatically, or add contacts manually / via CSV.
                  </p>
                </div>
              ) : (
                <div className="rounded-2xl bg-white border border-[#E7E4DA] overflow-x-auto">
                  <table className="w-full text-left text-xs">
                    <thead>
                      <tr className="border-b border-[#F0EDE5] text-[11px] text-[#64686F] uppercase">
                        <th className="px-5 py-3 font-semibold">Contact</th>
                        <th className="px-5 py-3 font-semibold">Phone</th>
                        <th className="px-5 py-3 font-semibold">Type</th>
                        <th className="px-5 py-3 font-semibold">Source</th>
                        <th className="px-5 py-3 font-semibold">Spent</th>
                        <th className="px-5 py-3 font-semibold text-right">Action</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[#F0EDE5]">
                      {filteredAllContacts.map((c) => (
                        <tr key={c.id} className="hover:bg-[#FAF9F6]">
                          <td className="px-5 py-3.5">
                            <p className="font-semibold text-[#16191D]">{c.name}</p>
                            <p className="text-[11px] text-[#64686F]">{c.email}</p>
                          </td>
                          <td className="px-5 py-3.5 font-mono text-[#4B4F56]">{c.phone || '—'}</td>
                          <td className="px-5 py-3.5">
                            <span
                              className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                                c.isCustomer
                                  ? 'bg-[#E7F5EE] text-[#147A52]'
                                  : 'bg-[#EDF2F8] text-[#001F3F]'
                              }`}
                            >
                              {c.isCustomer ? 'Customer' : 'Lead'}
                            </span>
                          </td>
                          <td className="px-5 py-3.5 text-[#64686F]">{c.source}</td>
                          <td className="px-5 py-3.5 font-mono font-semibold text-[#001F3F]">
                            {formatMoney(c.totalSpentNgn, currency)}
                          </td>
                          <td className="px-5 py-3.5 text-right">
                            <button
                              type="button"
                              onClick={() => handleDeleteContact(c.id)}
                              className="p-1.5 rounded-lg text-[#B91C1C] hover:bg-[#FCE8E6] cursor-pointer"
                              title="Delete contact"
                            >
                              <Trash2 className="h-3.5 w-3.5" />
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          )}
        </>
      )}

      {/* ==================== MODAL: CREATE LIST ==================== */}
      {createStep && (
        <div className="fixed inset-0 z-50 bg-black/40 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="w-full max-w-md rounded-2xl bg-white border border-[#E7E4DA] shadow-xl p-6 space-y-5">
            {createStep === 'choose' && (
              <>
                <div className="flex items-center justify-between">
                  <h3 className="text-base font-bold text-[#16191D]">Create list</h3>
                  <button
                    type="button"
                    onClick={() => setCreateStep(null)}
                    className="p-1 rounded-lg text-[#64686F] hover:bg-[#F2F0EA] cursor-pointer"
                  >
                    <X className="h-4 w-4" />
                  </button>
                </div>

                <div className="space-y-2.5">
                  <button
                    type="button"
                    onClick={() => {
                      setCsvRows([]);
                      setCsvFileName('');
                      setNewListName('');
                      setCreateStep('csv');
                    }}
                    className="w-full text-left rounded-xl bg-[#FAF9F6] hover:bg-[#F2F0EA] border border-[#ECE9E0] px-4 py-3.5 flex items-center justify-between gap-3 cursor-pointer transition"
                  >
                    <div className="flex items-center gap-3">
                      <Upload className="h-4.5 w-4.5 text-[#4B4F56] shrink-0" />
                      <div>
                        <p className="text-sm font-semibold text-[#16191D]">Import a file</p>
                        <p className="text-xs text-[#64686F]">
                          A CSV from Excel, Google Sheets or another app
                        </p>
                      </div>
                    </div>
                    <ChevronRight className="h-4 w-4 text-[#8C9098] shrink-0" />
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      setPickedIdsForNewList([]);
                      setNewListName('');
                      setCreateStep('pick');
                    }}
                    className="w-full text-left rounded-xl bg-[#FAF9F6] hover:bg-[#F2F0EA] border border-[#ECE9E0] px-4 py-3.5 flex items-center justify-between gap-3 cursor-pointer transition"
                  >
                    <div className="flex items-center gap-3">
                      <UserPlus className="h-4.5 w-4.5 text-[#4B4F56] shrink-0" />
                      <div>
                        <p className="text-sm font-semibold text-[#16191D]">
                          Choose from your contacts
                        </p>
                        <p className="text-xs text-[#64686F]">Pick people you already have</p>
                      </div>
                    </div>
                    <ChevronRight className="h-4 w-4 text-[#8C9098] shrink-0" />
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      setNewListName('');
                      setCreateStep('empty');
                    }}
                    className="w-full text-left rounded-xl bg-[#FAF9F6] hover:bg-[#F2F0EA] border border-[#ECE9E0] px-4 py-3.5 flex items-center justify-between gap-3 cursor-pointer transition"
                  >
                    <div className="flex items-center gap-3">
                      <Plus className="h-4.5 w-4.5 text-[#4B4F56] shrink-0" />
                      <div>
                        <p className="text-sm font-semibold text-[#16191D]">
                          Start with an empty list
                        </p>
                        <p className="text-xs text-[#64686F]">Add people later</p>
                      </div>
                    </div>
                    <ChevronRight className="h-4 w-4 text-[#8C9098] shrink-0" />
                  </button>
                </div>
              </>
            )}

            {createStep === 'empty' && (
              <form onSubmit={handleCreateEmptyOrPickedList} className="space-y-4">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => setCreateStep('choose')}
                      className="p-1 rounded-lg text-[#64686F] hover:bg-[#F2F0EA] cursor-pointer"
                    >
                      <ArrowLeft className="h-4 w-4" />
                    </button>
                    <h3 className="text-base font-bold text-[#16191D]">Start with an empty list</h3>
                  </div>
                  <button
                    type="button"
                    onClick={() => setCreateStep(null)}
                    className="p-1 rounded-lg text-[#64686F] hover:bg-[#F2F0EA] cursor-pointer"
                  >
                    <X className="h-4 w-4" />
                  </button>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-[#16191D] mb-1.5">
                    List name
                  </label>
                  <input
                    value={newListName}
                    onChange={(e) => setNewListName(e.target.value)}
                    placeholder="e.g. VIP Launch List"
                    required
                    autoFocus
                    className="w-full h-10 px-3.5 rounded-xl bg-white border border-[#001F3F] text-sm text-[#16191D] focus:outline-none"
                  />
                </div>

                <div className="flex items-center justify-end gap-2 pt-1">
                  <button
                    type="button"
                    onClick={() => setCreateStep(null)}
                    className="px-4 py-2 rounded-xl border border-[#E7E4DA] text-xs font-semibold text-[#4B4F56] hover:bg-[#FAF9F6] cursor-pointer"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={creatingList || !newListName.trim()}
                    className="px-4 py-2 rounded-xl bg-[#001F3F] hover:bg-[#00152B] text-white text-xs font-semibold cursor-pointer disabled:opacity-50"
                  >
                    {creatingList ? 'Creating...' : 'Create list'}
                  </button>
                </div>
              </form>
            )}

            {createStep === 'pick' && (
              <form onSubmit={handleCreateEmptyOrPickedList} className="space-y-4">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => setCreateStep('choose')}
                      className="p-1 rounded-lg text-[#64686F] hover:bg-[#F2F0EA] cursor-pointer"
                    >
                      <ArrowLeft className="h-4 w-4" />
                    </button>
                    <h3 className="text-base font-bold text-[#16191D]">Choose from your contacts</h3>
                  </div>
                  <button
                    type="button"
                    onClick={() => setCreateStep(null)}
                    className="p-1 rounded-lg text-[#64686F] hover:bg-[#F2F0EA] cursor-pointer"
                  >
                    <X className="h-4 w-4" />
                  </button>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-[#16191D] mb-1.5">
                    List name
                  </label>
                  <input
                    value={newListName}
                    onChange={(e) => setNewListName(e.target.value)}
                    placeholder="e.g. Repeat Buyers"
                    required
                    className="w-full h-10 px-3.5 rounded-xl bg-[#FAF9F6] border border-[#E7E4DA] text-xs"
                  />
                </div>

                <div className="max-h-48 overflow-y-auto rounded-xl border border-[#ECE9E0] divide-y divide-[#F0EDE5]">
                  {contacts.length === 0 ? (
                    <p className="p-4 text-xs text-[#64686F] text-center">No contacts yet.</p>
                  ) : (
                    contacts.map((c) => {
                      const checked = pickedIdsForNewList.includes(c.id);
                      return (
                        <label
                          key={c.id}
                          className="flex items-center gap-3 px-3.5 py-2.5 hover:bg-[#FAF9F6] cursor-pointer"
                        >
                          <input
                            type="checkbox"
                            checked={checked}
                            onChange={() =>
                              setPickedIdsForNewList((prev) =>
                                checked ? prev.filter((id) => id !== c.id) : [...prev, c.id],
                              )
                            }
                            className="accent-[#001F3F]"
                          />
                          <div className="min-w-0">
                            <p className="text-xs font-semibold text-[#16191D] truncate">{c.name}</p>
                            <p className="text-[11px] text-[#64686F] truncate">{c.email}</p>
                          </div>
                        </label>
                      );
                    })
                  )}
                </div>

                <div className="flex items-center justify-end gap-2">
                  <button
                    type="button"
                    onClick={() => setCreateStep(null)}
                    className="px-4 py-2 rounded-xl border border-[#E7E4DA] text-xs font-semibold text-[#4B4F56] cursor-pointer"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={creatingList || !newListName.trim()}
                    className="px-4 py-2 rounded-xl bg-[#001F3F] text-white text-xs font-semibold cursor-pointer disabled:opacity-50"
                  >
                    {creatingList ? 'Creating...' : `Create list (${pickedIdsForNewList.length})`}
                  </button>
                </div>
              </form>
            )}

            {createStep === 'csv' && (
              <form onSubmit={handleCreateListFromCsv} className="space-y-4">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => setCreateStep('choose')}
                      className="p-1 rounded-lg text-[#64686F] hover:bg-[#F2F0EA] cursor-pointer"
                    >
                      <ArrowLeft className="h-4 w-4" />
                    </button>
                    <h3 className="text-base font-bold text-[#16191D]">Import CSV into new list</h3>
                  </div>
                  <button
                    type="button"
                    onClick={() => setCreateStep(null)}
                    className="p-1 rounded-lg text-[#64686F] hover:bg-[#F2F0EA] cursor-pointer"
                  >
                    <X className="h-4 w-4" />
                  </button>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-[#16191D] mb-1.5">
                    List name
                  </label>
                  <input
                    value={newListName}
                    onChange={(e) => setNewListName(e.target.value)}
                    placeholder="e.g. Newsletter Subscribers"
                    required
                    className="w-full h-10 px-3.5 rounded-xl bg-[#FAF9F6] border border-[#E7E4DA] text-xs"
                  />
                </div>

                <input
                  ref={createCsvInputRef}
                  type="file"
                  accept=".csv,text/csv"
                  className="hidden"
                  onChange={(e) => handleCsvFileSelected(e.target.files?.[0])}
                />
                <button
                  type="button"
                  onClick={() => createCsvInputRef.current?.click()}
                  className="w-full rounded-xl border border-dashed border-[#D4D0C4] hover:border-[#001F3F] bg-[#FAF9F6] py-8 px-4 text-center space-y-1.5 cursor-pointer transition"
                >
                  <Upload className="h-5 w-5 text-[#64686F] mx-auto" />
                  <p className="text-xs font-semibold text-[#16191D]">
                    {csvFileName ? `${csvFileName} (${csvRows.length} contacts ready)` : 'Choose a CSV file'}
                  </p>
                  <p className="text-[11px] text-[#64686F]">Include emails or phone numbers</p>
                </button>

                <button
                  type="button"
                  onClick={downloadSampleCsv}
                  className="text-xs font-semibold text-[#001F3F] hover:underline cursor-pointer"
                >
                  Download a sample file
                </button>

                <div className="flex items-center justify-end gap-2 pt-1">
                  <button
                    type="button"
                    onClick={() => setCreateStep(null)}
                    className="px-4 py-2 rounded-xl border border-[#E7E4DA] text-xs font-semibold text-[#4B4F56] cursor-pointer"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={creatingList || !newListName.trim() || csvRows.length === 0}
                    className="px-4 py-2 rounded-xl bg-[#001F3F] text-white text-xs font-semibold cursor-pointer disabled:opacity-50"
                  >
                    {creatingList ? 'Importing...' : `Import ${csvRows.length} contacts`}
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>
      )}

      {/* ==================== MODAL: ADD CONTACTS (3 TABS) ==================== */}
      {addModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/40 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="w-full max-w-md rounded-2xl bg-white border border-[#E7E4DA] shadow-xl p-6 space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-base font-bold text-[#16191D]">Add contacts</h3>
              <button
                type="button"
                onClick={() => setAddModalOpen(false)}
                className="p-1 rounded-lg text-[#64686F] hover:bg-[#F2F0EA] cursor-pointer"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            {/* Segmented 3-tab control */}
            <div className="grid grid-cols-3 p-1 rounded-xl bg-[#F4F3EE] text-xs font-semibold">
              {(
                [
                  { id: 'existing', label: 'Your contacts', hidden: !selectedList },
                  { id: 'manual', label: 'Add manually', hidden: false },
                  { id: 'csv', label: 'Import CSV', hidden: false },
                ] as Array<{ id: AddContactTab; label: string; hidden: boolean }>
              )
                .filter((t) => !t.hidden)
                .map((t) => (
                  <button
                    key={t.id}
                    type="button"
                    onClick={() => setAddTab(t.id)}
                    className={`py-1.5 rounded-lg transition cursor-pointer ${
                      addTab === t.id
                        ? 'bg-white text-[#16191D] shadow-2xs'
                        : 'text-[#64686F] hover:text-[#16191D]'
                    }`}
                  >
                    {t.label}
                  </button>
                ))}
            </div>

            {/* Tab A: Your contacts */}
            {addTab === 'existing' && selectedList && (
              <div className="space-y-3">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-semibold text-[#16191D]">Contacts</span>
                  <span className="text-[#64686F]">{selectedIdsToAdd.length} selected</span>
                </div>
                <div className="relative">
                  <Search className="h-3.5 w-3.5 text-[#8C9098] absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    value={pickSearch}
                    onChange={(e) => setPickSearch(e.target.value)}
                    placeholder="Name, email or phone"
                    className="w-full h-9 pl-8 pr-3 rounded-xl bg-white border border-[#E7E4DA] text-xs"
                  />
                </div>
                <div className="max-h-48 overflow-y-auto space-y-1">
                  {availableContactsForList.length === 0 ? (
                    <p className="text-xs text-[#64686F] py-3">
                      {contacts.length === 0
                        ? 'No contacts available yet. Switch to "Add manually" or "Import CSV".'
                        : 'Everyone is already in this list'}
                    </p>
                  ) : (
                    availableContactsForList.map((c) => {
                      const checked = selectedIdsToAdd.includes(c.id);
                      return (
                        <label
                          key={c.id}
                          className="flex items-center gap-3 px-3 py-2 rounded-xl hover:bg-[#FAF9F6] cursor-pointer"
                        >
                          <input
                            type="checkbox"
                            checked={checked}
                            onChange={() =>
                              setSelectedIdsToAdd((prev) =>
                                checked ? prev.filter((id) => id !== c.id) : [...prev, c.id],
                              )
                            }
                            className="accent-[#001F3F]"
                          />
                          <div className="min-w-0">
                            <p className="text-xs font-semibold text-[#16191D] truncate">{c.name}</p>
                            <p className="text-[11px] text-[#64686F] truncate">{c.email}</p>
                          </div>
                        </label>
                      );
                    })
                  )}
                </div>
              </div>
            )}

            {/* Tab B: Add manually */}
            {addTab === 'manual' && (
              <div className="space-y-3">
                <div>
                  <label className="block text-xs font-semibold text-[#16191D] mb-1">Name</label>
                  <input
                    value={manualName}
                    onChange={(e) => setManualName(e.target.value)}
                    placeholder="Full name"
                    className="w-full h-10 px-3.5 rounded-xl bg-white border border-[#E7E4DA] text-xs focus:outline-none focus:border-[#001F3F]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#16191D] mb-1">Email</label>
                  <input
                    type="email"
                    value={manualEmail}
                    onChange={(e) => setManualEmail(e.target.value)}
                    placeholder="email@example.com"
                    required
                    className="w-full h-10 px-3.5 rounded-xl bg-white border border-[#E7E4DA] text-xs focus:outline-none focus:border-[#001F3F]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#16191D] mb-1">
                    Phone <span className="font-normal text-[#8C9098]">(optional)</span>
                  </label>
                  <div className="flex items-center rounded-xl border border-[#E7E4DA] overflow-hidden focus-within:border-[#001F3F]">
                    <select
                      value={manualDial}
                      onChange={(e) => setManualDial(e.target.value)}
                      className="h-10 px-2.5 bg-[#FAF9F6] border-r border-[#E7E4DA] text-xs font-semibold text-[#16191D] focus:outline-none"
                    >
                      <option value="+234">+234</option>
                      <option value="+233">+233</option>
                      <option value="+254">+254</option>
                      <option value="+27">+27</option>
                      <option value="+44">+44</option>
                      <option value="+1">+1</option>
                    </select>
                    <input
                      value={manualPhone}
                      onChange={(e) => setManualPhone(e.target.value)}
                      placeholder="Enter number"
                      className="flex-1 h-10 px-3 text-xs focus:outline-none"
                    />
                  </div>
                </div>
              </div>
            )}

            {/* Tab C: Import CSV */}
            {addTab === 'csv' && (
              <div className="space-y-3">
                <input
                  ref={fileInputRef}
                  type="file"
                  accept=".csv,text/csv"
                  className="hidden"
                  onChange={(e) => handleCsvFileSelected(e.target.files?.[0])}
                />
                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  className="w-full rounded-xl border border-dashed border-[#D4D0C4] hover:border-[#001F3F] bg-[#FAF9F6] py-8 px-4 text-center space-y-1.5 cursor-pointer transition"
                >
                  <Upload className="h-5 w-5 text-[#64686F] mx-auto" />
                  <p className="text-xs font-semibold text-[#16191D]">
                    {csvFileName ? `${csvFileName} (${csvRows.length} contacts ready)` : 'Choose a CSV file'}
                  </p>
                  <p className="text-[11px] text-[#64686F]">Include emails or phone numbers</p>
                </button>
                <button
                  type="button"
                  onClick={downloadSampleCsv}
                  className="text-xs font-semibold text-[#001F3F] hover:underline cursor-pointer"
                >
                  Download a sample file
                </button>
              </div>
            )}

            <div className="flex items-center justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setAddModalOpen(false)}
                className="px-4 py-2 rounded-xl border border-[#E7E4DA] text-xs font-semibold text-[#4B4F56] hover:bg-[#FAF9F6] cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={
                  submittingAdd ||
                  (addTab === 'existing' && selectedIdsToAdd.length === 0) ||
                  (addTab === 'manual' && !manualEmail.trim()) ||
                  (addTab === 'csv' && csvRows.length === 0)
                }
                onClick={handleAddContactsSubmit}
                className="px-4 py-2 rounded-xl bg-[#001F3F] hover:bg-[#00152B] text-white text-xs font-semibold cursor-pointer disabled:opacity-40"
              >
                {submittingAdd
                  ? 'Saving...'
                  : addTab === 'manual'
                  ? 'Add contact'
                  : 'Add contacts'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ==================== MODAL: SEND BROADCAST ==================== */}
      {broadcastOpen && selectedList && (
        <div className="fixed inset-0 z-50 bg-black/40 backdrop-blur-xs flex items-center justify-center p-4">
          <form
            onSubmit={handleSendBroadcast}
            className="w-full max-w-md rounded-2xl bg-white border border-[#E7E4DA] shadow-xl p-6 space-y-4"
          >
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Mail className="h-4 w-4 text-[#001F3F]" />
                <h3 className="text-base font-bold text-[#16191D]">
                  Broadcast to {selectedList.name}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setBroadcastOpen(false)}
                className="p-1 rounded-lg text-[#64686F] hover:bg-[#F2F0EA] cursor-pointer"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <p className="text-xs text-[#64686F]">
              Sends an email to all {selectedList.contactsCount} contact(s) in this list.
            </p>
            <div className="space-y-3">
              <div>
                <label className="block text-xs font-semibold text-[#16191D] mb-1">Subject</label>
                <input
                  value={bcSubject}
                  onChange={(e) => setBcSubject(e.target.value)}
                  placeholder="e.g. Early access is now live!"
                  required
                  className="w-full h-10 px-3.5 rounded-xl bg-[#FAF9F6] border border-[#E7E4DA] text-xs"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#16191D] mb-1">Message</label>
                <textarea
                  rows={5}
                  value={bcMessage}
                  onChange={(e) => setBcMessage(e.target.value)}
                  placeholder="Write your update..."
                  required
                  className="w-full p-3.5 rounded-xl bg-[#FAF9F6] border border-[#E7E4DA] text-xs resize-none"
                />
              </div>
            </div>
            <div className="flex items-center justify-end gap-2">
              <button
                type="button"
                onClick={() => setBroadcastOpen(false)}
                className="px-4 py-2 rounded-xl border border-[#E7E4DA] text-xs font-semibold text-[#4B4F56] cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={sendingBc}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#001F3F] hover:bg-[#00152B] text-white text-xs font-semibold cursor-pointer disabled:opacity-50"
              >
                <Send className="h-3.5 w-3.5" />
                {sendingBc ? 'Sending...' : 'Send broadcast'}
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
