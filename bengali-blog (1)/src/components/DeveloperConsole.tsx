import React, { useState } from 'react';
import { 
  Terminal, 
  BookOpen, 
  Send, 
  Copy, 
  Check, 
  ExternalLink,
  Activity,
  Database
} from 'lucide-react';

interface DeveloperConsoleProps {
  token: string;
  theme: 'light' | 'dark';
  dbMode: string;
}

export default function DeveloperConsole({ token, theme, dbMode }: DeveloperConsoleProps) {
  const [activeTab, setActiveTab] = useState<'docs' | 'playground'>('docs');
  const [selectedMethod, setSelectedMethod] = useState<'GET' | 'POST' | 'PUT' | 'DELETE'>('GET');
  const [endpoint, setEndpoint] = useState('/api/posts');
  const [requestBody, setRequestBody] = useState(
    '{\n  "title": "নতুন ব্লগ পোস্ট",\n  "content": "<p>এটি একটি চমৎকার বাংলা পোস্ট।</p>",\n  "thumbnail": "https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?w=800",\n  "category": "science-tech",\n  "tags": "প্রযুক্তি, বাংলা"\n}'
  );
  const [responseOutput, setResponseOutput] = useState<any>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [errorStatus, setErrorStatus] = useState<number | null>(null);
  const [copiedText, setCopiedText] = useState<string | null>(null);

  const handleCopy = (text: string, label: string) => {
    navigator.clipboard.writeText(text);
    setCopiedText(label);
    setTimeout(() => setCopiedText(null), 2000);
  };

  // Pre-configured triggers
  const loadQuickAction = (method: 'GET' | 'POST' | 'PUT' | 'DELETE', url: string, bodyText?: string) => {
    setSelectedMethod(method);
    setEndpoint(url);
    if (bodyText) {
      setRequestBody(bodyText);
    }
    setActiveTab('playground');
  };

  const handleExecute = async () => {
    setIsLoading(true);
    setResponseOutput(null);
    setErrorStatus(null);
    try {
      const options: RequestInit = {
        method: selectedMethod,
        headers: { 'Content-Type': 'application/json' }
      };

      if (token) {
        (options.headers as any)['Authorization'] = `Bearer ${token}`;
      }

      if (selectedMethod !== 'GET' && selectedMethod !== 'DELETE') {
        try {
          options.body = JSON.stringify(JSON.parse(requestBody));
        } catch (err) {
          setIsLoading(false);
          setResponseOutput({ error: 'Invalid JSON request body payload.' });
          return;
        }
      }

      const startTime = Date.now();
      const res = await fetch(endpoint, options);
      const latency = Date.now() - startTime;
      
      const data = await res.json();
      setErrorStatus(res.status);
      setResponseOutput({
        status: `${res.status} ${res.statusText}`,
        latency: `${latency}ms`,
        body: data
      });
    } catch (err: any) {
      setResponseOutput({
        error: 'Network request broke down or target endpoint is unreachable.',
        details: err.message
      });
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className={`max-w-7xl mx-auto py-6 px-4 md:px-6 grid grid-cols-1 lg:grid-cols-12 gap-8 animate-fade-in ${
      theme === 'dark' ? 'text-neutral-100' : 'text-neutral-900'
    }`}>
      
      {/* Left column: Preset Quick triggers */}
      <div className="lg:col-span-4 space-y-6">
        <div className={`border rounded-lg p-5 ${
          theme === 'dark' ? 'bg-neutral-900 border-neutral-800' : 'bg-white border-neutral-150'
        }`}>
          <div className="flex items-center gap-2 border-b pb-3 mb-4">
            <Terminal size={16} className="text-orange-500 animate-pulse" />
            <h3 className="font-serif font-bold text-base uppercase tracking-wider">REST Shortcuts</h3>
          </div>
          <p className="text-xs font-serif opacity-75 mb-4">
            Select an endpoint preset shortcut to quickly load coordinate fields inside the right Console.
          </p>

          <div className="flex flex-col gap-2">
            <button 
              onClick={() => loadQuickAction('GET', '/api/posts')}
              className={`flex items-center justify-between text-left p-3 border transition-colors group cursor-pointer ${
                theme === 'dark' ? 'bg-neutral-950/20 border-neutral-800 hover:bg-neutral-800/40' : 'bg-neutral-50/50 border-neutral-100 hover:bg-orange-50/20 shadow-sm'
              }`}
            >
              <div className="flex items-center gap-2">
                <span className="bg-orange-500 text-white text-[9px] font-mono px-1.5 py-0.5 rounded font-bold">GET</span>
                <span className="text-xs font-serif">সব পোস্ট তালিকা</span>
              </div>
              <ExternalLink size={12} className="opacity-40 group-hover:opacity-100 group-hover:text-orange-500 transition-colors" />
            </button>

            <button 
              onClick={() => loadQuickAction('GET', '/api/categories')}
              className={`flex items-center justify-between text-left p-3 border transition-colors group cursor-pointer ${
                theme === 'dark' ? 'bg-neutral-950/20 border-neutral-800 hover:bg-neutral-800/40' : 'bg-neutral-50/50 border-neutral-100 hover:bg-orange-50/20 shadow-sm'
              }`}
            >
              <div className="flex items-center gap-2">
                <span className="bg-orange-500 text-white text-[9px] font-mono px-1.5 py-0.5 rounded font-bold">GET</span>
                <span className="text-xs font-serif">ক্যাটাগরি তালিকা</span>
              </div>
              <ExternalLink size={12} className="opacity-40 group-hover:opacity-100 group-hover:text-orange-500 transition-colors" />
            </button>

            <button 
              onClick={() => loadQuickAction('POST', '/api/posts')}
              className={`flex items-center justify-between text-left p-3 border transition-colors group cursor-pointer ${
                theme === 'dark' ? 'bg-neutral-950/20 border-neutral-800 hover:bg-neutral-800/40' : 'bg-neutral-50/50 border-neutral-100 hover:bg-orange-50/20 shadow-sm'
              }`}
            >
              <div className="flex items-center gap-2">
                <span className="bg-neutral-800 text-neutral-200 text-[9px] font-mono px-1.5 py-0.5 rounded font-bold border border-neutral-700">POST</span>
                <span className="text-xs font-serif">নতুন পোস্ট পাবলিশ</span>
              </div>
              <ExternalLink size={12} className="opacity-40 group-hover:opacity-100 group-hover:text-orange-500 transition-colors" />
            </button>
          </div>
        </div>

        {/* Quick details status */}
        <div className={`p-4 border rounded-lg text-xs font-serif space-y-2.5 ${
          theme === 'dark' ? 'bg-neutral-900 border-neutral-800 text-stone-400' : 'bg-neutral-50 border-neutral-150 text-neutral-600'
        }`}>
          <div className="flex justify-between items-center border-b pb-1.5 border-neutral-700/10 text-[10px] tracking-wider uppercase font-bold font-mono">
            <span>Core Parameters</span>
            <span className="text-emerald-500">online</span>
          </div>
          <div className="flex justify-between items-center text-xs">
            <span>Database Mode:</span>
            <span className="font-mono text-orange-500 font-bold">{dbMode}</span>
          </div>
          <div className="flex justify-between items-center text-xs">
            <span>JWT Header:</span>
            <span className="font-mono text-emerald-500 font-bold">{token ? 'Attached / ACTIVE' : 'NONE / Public'}</span>
          </div>
        </div>
      </div>

      {/* Right column: Main Console Sheets */}
      <div className={`lg:col-span-8 border rounded-lg p-5 sm:p-6 flex flex-col gap-6 ${
        theme === 'dark' ? 'bg-neutral-900 border-neutral-800' : 'bg-white border-neutral-150 shadow-sm'
      }`}>
        
        {/* Toggle Headings */}
        <div className="flex justify-between items-center border-b pb-1.5 border-neutral-700/15">
          <div className="flex gap-4">
            <button 
              onClick={() => setActiveTab('docs')}
              className={`flex items-center gap-1.5 px-3 py-2 text-xs uppercase tracking-wider font-bold border-b-2 -mb-[10px] transition-colors cursor-pointer ${
                activeTab === 'docs' 
                  ? 'border-orange-600 text-orange-600' 
                  : 'border-transparent text-neutral-500 hover:text-orange-500'
              }`}
            >
              <BookOpen size={14} />
              API Registry Docs
            </button>
            
            <button 
              onClick={() => setActiveTab('playground')}
              className={`flex items-center gap-1.5 px-3 py-2 text-xs uppercase tracking-wider font-bold border-b-2 -mb-[10px] transition-colors cursor-pointer ${
                activeTab === 'playground' 
                  ? 'border-orange-600 text-orange-600' 
                  : 'border-transparent text-neutral-500 hover:text-orange-500'
              }`}
            >
              <Terminal size={14} />
              Interactive Console
            </button>
          </div>
        </div>

        {/* DOCS INDEX VIEW */}
        {activeTab === 'docs' && (
          <div className="space-y-4 animate-fade-in">
            <div className="space-y-1.5">
              <h3 className="text-[#1a1a1a] font-serif font-black text-xl dynamic-color capitalize">Core Swagger Endpoint documentation</h3>
              <p className="text-neutral-500 text-xs font-serif leading-relaxed">
                Execute client queries directly inside the interactive playground. Post publishing operations require JWT token headers signed inside the Admin workspace.
              </p>
            </div>

            {/* Micro layout specs */}
            <div className="space-y-3 pt-2">
              
              <div className="p-4 border rounded hover:border-orange-500/35 transition-all text-xs font-serif bg-neutral-500/5 col-span-1 border-neutral-100 dark:border-neutral-800">
                <div className="flex items-center gap-2 border-b pb-1.5 mb-2 border-neutral-600/10">
                  <span className="bg-orange-600 text-white font-mono text-[9px] px-1.5 py-0.5 rounded font-bold">GET</span>
                  <code className="text-[11px] font-mono leading-none tracking-tight font-bold">/api/posts</code>
                </div>
                Loads general articles from the engine. Supports filtering by category slugs and searching title keyword regexes.
              </div>

              <div className="p-4 border rounded hover:border-orange-500/35 transition-all text-xs font-serif bg-neutral-500/5 col-span-1 border-neutral-100 dark:border-neutral-800">
                <div className="flex items-center gap-2 border-b pb-1.5 mb-2 border-neutral-600/10">
                  <span className="bg-orange-600 text-white font-mono text-[9px] px-1.5 py-0.5 rounded font-bold">GET</span>
                  <code className="text-[11px] font-mono leading-none tracking-tight font-bold">/api/posts/:slug</code>
                </div>
                Queries specific blog article details with slug strings. Increments view metrics.
              </div>

              <div className="p-4 border rounded hover:border-orange-500/35 transition-all text-xs font-serif bg-neutral-500/5 col-span-1 border-neutral-100 dark:border-neutral-800">
                <div className="flex items-center gap-2 border-b pb-1.5 mb-2 border-neutral-600/10">
                  <span className="bg-[#1a1a1a] border border-neutral-700 text-neutral-200 font-mono text-[9px] px-1.5 py-0.5 rounded font-bold">POST</span>
                  <code className="text-[11px] font-mono leading-none tracking-tight font-bold">/api/posts</code>
                </div>
                Publishes a post. Private protected router requiring signed admin tokens in bearer formats.
              </div>

            </div>
          </div>
        )}

        {/* INTERACTIVE PLAYGROUND VIEW */}
        {activeTab === 'playground' && (
          <div className="space-y-4 animate-fade-in font-serif">
            
            {/* Options configuration */}
            <div className="grid grid-cols-1 md:grid-cols-12 gap-3 items-end">
              <div className="md:col-span-3">
                <label className="block text-[10px] font-mono uppercase opacity-75 mb-1 tracking-wider">Method</label>
                <select 
                  value={selectedMethod}
                  onChange={(e) => setSelectedMethod(e.target.value as any)}
                  className={`w-full px-3 py-1.5 text-xs font-mono font-bold border rounded focus:outline-none focus:ring-1 focus:ring-orange-500 cursor-pointer ${
                    theme === 'dark' ? 'bg-neutral-800 border-neutral-700 text-white' : 'bg-neutral-50 border-neutral-200 text-neutral-900'
                  }`}
                >
                  <option value="GET">GET</option>
                  <option value="POST">POST</option>
                  <option value="PUT">PUT</option>
                  <option value="DELETE">DELETE</option>
                </select>
              </div>

              <div className="md:col-span-9">
                <label className="block text-[10px] font-mono uppercase opacity-75 mb-1 tracking-wider">API Target URL path</label>
                <input 
                  type="text" 
                  value={endpoint}
                  onChange={(e) => setEndpoint(e.target.value)}
                  placeholder="/api/posts"
                  className={`w-full px-3 py-1.5 text-xs font-mono border rounded focus:outline-none focus:ring-1 focus:ring-orange-500 ${
                    theme === 'dark' ? 'bg-neutral-800 border-neutral-700 text-white' : 'bg-neutral-50 border-neutral-200 text-neutral-900'
                  }`}
                />
              </div>
            </div>

            {/* Request parameters JSON */}
            {(selectedMethod === 'POST' || selectedMethod === 'PUT') && (
              <div className="space-y-1">
                <label className="block text-[10px] font-mono uppercase opacity-75 tracking-wider">JSON payload dictionary body</label>
                <textarea 
                  rows={4}
                  value={requestBody}
                  onChange={(e) => setRequestBody(e.target.value)}
                  className={`w-full p-3 font-mono text-xs border rounded focus:outline-none focus:ring-1 focus:ring-orange-500 leading-normal ${
                    theme === 'dark' ? 'bg-neutral-850 border-neutral-700 text-neutral-200' : 'bg-neutral-50 border-neutral-250 text-neutral-900'
                  }`}
                />
              </div>
            )}

            {/* Fire Action button */}
            <div className="flex justify-end">
              <button
                onClick={handleExecute}
                disabled={isLoading}
                className="px-5 py-2.5 bg-orange-600 hover:bg-orange-700 text-white font-mono text-xs font-bold tracking-wider rounded transition-all inline-flex items-center gap-1.5 cursor-pointer shadow disabled:bg-stone-300"
              >
                <Send size={12} />
                {isLoading ? 'EXECUTING APIDOC CALL...' : 'EXECUTE TARGET QUERY'}
              </button>
            </div>

            {/* Output terminal */}
            <div className={`border rounded overflow-hidden space-y-1.5 ${
              theme === 'dark' ? 'bg-neutral-950 border-neutral-800' : 'bg-neutral-900 border-neutral-850'
            }`}>
              <div className="bg-black/35 px-4 py-2 flex justify-between items-center border-b border-white/5 flex-wrap gap-2">
                <span className="text-[10px] font-mono text-neutral-500 tracking-wider">Terminal Output payload logs</span>
                {responseOutput && (
                  <div className="flex gap-4 font-mono text-[9px] text-neutral-400">
                    <span>STATUS: <strong className={errorStatus === 200 || errorStatus === 201 ? 'text-emerald-500' : 'text-rose-500'}>{responseOutput.status}</strong></span>
                    <span>LATENCY: <strong>{responseOutput.latency}</strong></span>
                  </div>
                )}
              </div>

              <div className="p-4 overflow-auto max-h-80 font-mono text-[11px] leading-relaxed relative min-h-[8rem]">
                {!responseOutput && !isLoading ? (
                  <div className="absolute inset-0 flex flex-col justify-center items-center text-stone-500 text-center px-4">
                    <span className="italic">Run a REST endpoint query to compile details.</span>
                  </div>
                ) : null}

                {isLoading ? (
                  <div className="absolute inset-0 flex flex-col items-center justify-center text-orange-500 bg-neutral-950/80 gap-1.5">
                    <span className="w-5 h-5 border border-orange-500 border-t-transparent animate-spin rounded-full"></span>
                    <span className="text-[10px] font-mono animate-pulse uppercase tracking-wider text-neutral-400">Loading system data...</span>
                  </div>
                ) : null}

                {responseOutput && (
                  <pre className="text-stone-300 leading-normal pr-12 whitespace-pre text-left">
                    {JSON.stringify(responseOutput.body || responseOutput, null, 2)}
                  </pre>
                )}

                {responseOutput && (
                  <button 
                    onClick={() => handleCopy(JSON.stringify(responseOutput.body || responseOutput, null, 2), 'console')}
                    className="absolute top-3 right-3 text-white hover:text-orange-500 bg-neutral-800 hover:bg-neutral-700/80 p-1.5 border border-neutral-700 transition-colors cursor-pointer rounded"
                    title="Copy response body"
                  >
                    {copiedText === 'console' ? <Check size={12} className="text-emerald-400" /> : <Copy size={11} />}
                  </button>
                )}
              </div>
            </div>

          </div>
        )}

      </div>

    </div>
  );
}
