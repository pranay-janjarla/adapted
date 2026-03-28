"use client";

import { useEffect, useState } from "react";
import { CheckCircle2, Link, ExternalLink, Loader2, Plug } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";

interface Integration {
  id: string;
  provider: string;
  created_at: string;
}

interface IntegrationDef {
  id: string;
  name: string;
  description: string;
  icon: string;
  category: "oauth" | "apikey";
  color: string;
  docsUrl?: string;
  placeholder?: string;
}

const INTEGRATIONS: IntegrationDef[] = [
  {
    id: "tavily",
    name: "Tavily",
    description: "AI-powered web search for competitive research and market intelligence",
    icon: "🔍",
    category: "apikey",
    color: "bg-blue-50 border-blue-200",
    placeholder: "tvly-...",
  },
  {
    id: "notion",
    name: "Notion",
    description: "Sync insights, PRDs, and reports directly to your workspace",
    icon: "📝",
    category: "apikey",
    color: "bg-gray-50 border-gray-200",
    placeholder: "secret_...",
  },
  {
    id: "gmail",
    name: "Gmail",
    description: "Send digests, alerts, and reports to your inbox or teammates",
    icon: "📧",
    category: "oauth",
    color: "bg-red-50 border-red-200",
  },
  {
    id: "google_sheets",
    name: "Google Sheets",
    description: "Export data, roadmaps, and competitive trackers to spreadsheets",
    icon: "📊",
    category: "oauth",
    color: "bg-green-50 border-green-200",
  },
  {
    id: "jira",
    name: "Jira",
    description: "Push PRDs, epics, and stories directly to your Jira project",
    icon: "🔵",
    category: "apikey",
    color: "bg-blue-50 border-blue-200",
    placeholder: "Your Jira API token",
  },
  {
    id: "monday",
    name: "Monday.com",
    description: "Sync coordination tasks and status updates to Monday boards",
    icon: "📋",
    category: "apikey",
    color: "bg-orange-50 border-orange-200",
    placeholder: "Your Monday API key",
  },
  {
    id: "asana",
    name: "Asana",
    description: "Create and update Asana tasks from coordination workflows",
    icon: "✅",
    category: "apikey",
    color: "bg-pink-50 border-pink-200",
    placeholder: "Your Asana personal access token",
  },
];

function IntegrationCard({
  integration,
  connected,
  onConnect,
  onDisconnect,
}: {
  integration: IntegrationDef;
  connected: boolean;
  onConnect: (provider: string, apiKey?: string) => Promise<void>;
  onDisconnect: (provider: string) => Promise<void>;
}) {
  const [apiKey, setApiKey] = useState("");
  const [showKeyInput, setShowKeyInput] = useState(false);
  const [loading, setLoading] = useState(false);

  const handleConnect = async () => {
    if (integration.category === "apikey") {
      if (!showKeyInput) {
        setShowKeyInput(true);
        return;
      }
      if (!apiKey.trim()) return;
      setLoading(true);
      await onConnect(integration.id, apiKey.trim());
      setLoading(false);
      setShowKeyInput(false);
      setApiKey("");
    } else {
      // OAuth — show info for now
      alert(`OAuth for ${integration.name} will be available soon. Connect via API key or check the docs.`);
    }
  };

  const handleDisconnect = async () => {
    setLoading(true);
    await onDisconnect(integration.id);
    setLoading(false);
  };

  return (
    <div className={cn("rounded-xl border p-5 bg-white transition-all", connected && "border-emerald-200")}>
      <div className="flex items-start gap-4">
        <div className={cn("w-10 h-10 rounded-xl border flex items-center justify-center text-xl shrink-0", integration.color)}>
          {integration.icon}
        </div>
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 flex-wrap">
            <h3 className="font-semibold text-gray-900">{integration.name}</h3>
            {connected ? (
              <Badge variant="success" className="flex items-center gap-1">
                <CheckCircle2 className="w-3 h-3" />
                Connected
              </Badge>
            ) : integration.category === "oauth" ? (
              <Badge variant="outline" className="text-xs">OAuth</Badge>
            ) : (
              <Badge variant="outline" className="text-xs">API Key</Badge>
            )}
          </div>
          <p className="text-sm text-muted-foreground mt-0.5 leading-relaxed">
            {integration.description}
          </p>

          {showKeyInput && !connected && (
            <div className="mt-3 flex gap-2">
              <Input
                type="password"
                placeholder={integration.placeholder || "Enter API key"}
                value={apiKey}
                onChange={(e) => setApiKey(e.target.value)}
                className="text-sm"
                onKeyDown={(e) => e.key === "Enter" && handleConnect()}
              />
            </div>
          )}
        </div>

        <div className="shrink-0 flex flex-col gap-2">
          {connected ? (
            <Button
              variant="outline"
              size="sm"
              onClick={handleDisconnect}
              disabled={loading}
              className="text-xs text-gray-500 hover:text-red-600 hover:border-red-200"
            >
              {loading ? <Loader2 className="w-3 h-3 animate-spin" /> : "Disconnect"}
            </Button>
          ) : (
            <Button
              size="sm"
              onClick={handleConnect}
              disabled={loading}
              variant={showKeyInput ? "default" : "outline"}
              className="text-xs"
            >
              {loading ? (
                <Loader2 className="w-3 h-3 animate-spin" />
              ) : integration.category === "oauth" ? (
                <>
                  <Link className="w-3 h-3 mr-1" />
                  Connect
                </>
              ) : showKeyInput ? (
                "Save key"
              ) : (
                <>
                  <Link className="w-3 h-3 mr-1" />
                  Connect
                </>
              )}
            </Button>
          )}
          {integration.docsUrl && (
            <Button variant="ghost" size="sm" asChild className="text-xs text-muted-foreground">
              <a href={integration.docsUrl} target="_blank" rel="noopener noreferrer">
                <ExternalLink className="w-3 h-3 mr-1" />
                Docs
              </a>
            </Button>
          )}
        </div>
      </div>
    </div>
  );
}

export default function IntegrationsPage() {
  const [connected, setConnected] = useState<Set<string>>(new Set());
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch("/api/integrations")
      .then((r) => r.json())
      .then((data: Integration[]) => {
        if (Array.isArray(data)) {
          setConnected(new Set(data.map((i) => i.provider)));
        }
        setLoading(false);
      });
  }, []);

  const handleConnect = async (provider: string, apiKey?: string) => {
    const res = await fetch("/api/integrations/apikey", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ provider, apiKey }),
    });
    if (res.ok) {
      setConnected((prev) => new Set(Array.from(prev).concat(provider)));
    }
  };

  const handleDisconnect = async (provider: string) => {
    const res = await fetch("/api/integrations/apikey", {
      method: "DELETE",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ provider }),
    });
    if (res.ok) {
      setConnected((prev) => {
        const next = new Set(prev);
        next.delete(provider);
        return next;
      });
    }
  };

  return (
    <div className="p-8 max-w-3xl">
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-gray-900">Integrations</h1>
        <p className="text-sm text-muted-foreground mt-1">
          Connect your tools so Adapted can automate your workflows end-to-end
        </p>
      </div>

      {loading ? (
        <div className="flex items-center gap-2 text-muted-foreground text-sm">
          <Loader2 className="w-4 h-4 animate-spin" />
          Loading...
        </div>
      ) : (
        <>
          {connected.size > 0 && (
            <div className="mb-4 flex items-center gap-2 text-sm text-emerald-700 bg-emerald-50 border border-emerald-200 rounded-lg px-4 py-3">
              <Plug className="w-4 h-4" />
              <span>
                {connected.size} integration{connected.size !== 1 ? "s" : ""} connected
              </span>
            </div>
          )}

          <div className="space-y-3">
            {INTEGRATIONS.map((integration) => (
              <IntegrationCard
                key={integration.id}
                integration={integration}
                connected={connected.has(integration.id)}
                onConnect={handleConnect}
                onDisconnect={handleDisconnect}
              />
            ))}
          </div>
        </>
      )}
    </div>
  );
}
