'use client';

import React, { useCallback, useEffect, useState } from 'react';
import { Plug, Save } from 'lucide-react';
import { apiFetch } from '@/lib/api';
import { useApp } from '@/components/AppContext';
import { PlanGate } from '@/components/PlanGate';

interface ToolItem {
  id: string;
  key: string;
  name: string;
  category: string;
  description: string;
  connected: boolean;
  statusLabel: string;
  config?: Record<string, string> | null;
}

const TOOL_FIELDS: Record<string, { field: string; label: string; placeholder: string }[]> = {
  'meta-pixel': [
    { field: 'pixelId', label: 'Meta Pixel ID', placeholder: 'e.g. 123456789012345' },
  ],
  'google-analytics': [
    { field: 'gaId', label: 'GA4 Measurement ID', placeholder: 'e.g. G-XXXXXXXXXX' },
  ],
  convertkit: [
    { field: 'apiKey', label: 'Kit API Key', placeholder: 'Paste your Kit API key' },
    { field: 'formId', label: 'Kit Form ID', placeholder: 'e.g. 5432109' },
  ],
  mailchimp: [
    { field: 'apiKey', label: 'Mailchimp API Key', placeholder: 'xxxxx-us21' },
    { field: 'audienceId', label: 'Audience / List ID', placeholder: 'e.g. a1b2c3d4e5' },
  ],
};

export default function ConnectedToolsPage() {
  const { notify } = useApp();
  const [tools, setTools] = useState<ToolItem[]>([]);
  const [drafts, setDrafts] = useState<Record<string, Record<string, string>>>({});
  const [savingId, setSavingId] = useState<string | null>(null);

  const load = useCallback(async () => {
    try {
      const res = await apiFetch<{ items: ToolItem[] }>('/workspace/tools');
      setTools(res.items);
      const nextDrafts: Record<string, Record<string, string>> = {};
      for (const t of res.items) {
        nextDrafts[t.id] = { ...(t.config || {}) };
      }
      setDrafts(nextDrafts);
    } catch {
      setTools([]);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const toggle = async (tool: ToolItem) => {
    try {
      const updated = await apiFetch<ToolItem>(`/workspace/tools/${tool.id}`, {
        method: 'PATCH',
        body: JSON.stringify({
          connected: !tool.connected,
          config: drafts[tool.id] || {},
        }),
      });
      notify(updated.connected ? `Connected ${updated.name}` : `Disconnected ${updated.name}`);
      load();
    } catch {
      notify('Could not update tool status');
    }
  };

  const saveConfig = async (tool: ToolItem) => {
    setSavingId(tool.id);
    try {
      await apiFetch<ToolItem>(`/workspace/tools/${tool.id}`, {
        method: 'PATCH',
        body: JSON.stringify({
          connected: true,
          config: drafts[tool.id] || {},
        }),
      });
      notify(`Saved & activated ${tool.name}`);
      load();
    } catch {
      notify('Could not save tool configuration');
    } finally {
      setSavingId(null);
    }
  };

  return (
    <PlanGate
      feature="pixels_crm"
      requiredPlan="pro"
      title="Pixels, Analytics & CRM Automations"
      description="Inject Meta Pixel & GA4 on your storefront and automatically sync every buyer to Kit (ConvertKit) and Mailchimp."
    >
    <div className="space-y-6">
      <div>
        <h1 className="text-[26px] font-bold tracking-tight text-[#16191D]">Connected Tools</h1>
        <p className="text-[13.5px] text-[#64686F] mt-0.5">
          Inject Meta Pixel &amp; GA4 on your storefront, sync buyers to Kit / Mailchimp, and automate delivery
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
        {tools.map((tool) => {
          const fields = TOOL_FIELDS[tool.key] || [];
          const cfg = drafts[tool.id] || {};
          return (
            <div key={tool.id} className="zivana-card p-6 flex flex-col justify-between gap-4">
              <div>
                <div className="flex items-center justify-between mb-3">
                  <span className="h-10 w-10 rounded-xl bg-[#E8EEF5] text-[#001F3F] flex items-center justify-center">
                    <Plug className="h-5 w-5" />
                  </span>
                  <span className="px-2.5 py-0.5 rounded-full bg-[#F2F0EA] text-[11px] font-semibold text-[#64686F]">
                    {tool.category}
                  </span>
                </div>
                <h2 className="text-[16px] font-semibold text-[#16191D]">{tool.name}</h2>
                <p className="text-xs text-[#64686F] mt-1 leading-relaxed">{tool.description}</p>

                {fields.length > 0 && (
                  <div className="mt-4 space-y-2.5">
                    {fields.map((f) => (
                      <div key={f.field}>
                        <label className="block text-[11px] font-semibold text-[#4B4F56] mb-1">
                          {f.label}
                        </label>
                        <input
                          type="text"
                          value={cfg[f.field] || ''}
                          onChange={(e) =>
                            setDrafts((prev) => ({
                              ...prev,
                              [tool.id]: { ...(prev[tool.id] || {}), [f.field]: e.target.value },
                            }))
                          }
                          placeholder={f.placeholder}
                          className="w-full h-9 px-3 rounded-lg bg-[#F7F6F2] border border-[#E5E2D9] text-xs font-mono focus:outline-none focus:border-[#001F3F]"
                        />
                      </div>
                    ))}
                  </div>
                )}
              </div>

              <div className="pt-4 border-t border-[#F0EDE5] flex items-center justify-between gap-2">
                <span
                  className={`text-[11px] font-semibold ${
                    tool.connected ? 'text-[#001F3F]' : 'text-[#8C9098]'
                  }`}
                >
                  {tool.statusLabel}
                </span>
                <div className="flex items-center gap-2">
                  {fields.length > 0 && (
                    <button
                      onClick={() => saveConfig(tool)}
                      disabled={savingId === tool.id}
                      className="inline-flex items-center gap-1 px-3 py-1.5 rounded-full bg-[#E8EEF5] text-[#001F3F] hover:bg-[#DAE5F2] text-xs font-semibold transition cursor-pointer"
                    >
                      <Save className="h-3 w-3" />
                      {savingId === tool.id ? 'Saving...' : 'Save'}
                    </button>
                  )}
                  <button
                    onClick={() => toggle(tool)}
                    className={`px-3.5 py-1.5 rounded-full text-xs font-semibold transition cursor-pointer ${
                      tool.connected
                        ? 'bg-[#F2F0EA] text-[#16191D] hover:bg-[#E7E4DA]'
                        : 'bg-[#001F3F] text-white hover:bg-[#00152B]'
                    }`}
                  >
                    {tool.connected ? 'Disconnect' : 'Connect'}
                  </button>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
    </PlanGate>
  );
}
