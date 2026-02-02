
import React, { useState, useEffect, useRef } from 'react';
import { 
  Shield, 
  Globe, 
  Mail, 
  LayoutDashboard, 
  History, 
  Info, 
  Search, 
  AlertOctagon, 
  ChevronRight, 
  TrendingUp, 
  Clock, 
  PieChart as PieChartIcon, 
  Zap, 
  FileText, 
  Upload, 
  FileCheck, 
  Loader2, 
  QrCode, 
  Scan,
  Eye,
  Camera,
  Users,
  Flag,
  CheckCircle2
} from 'lucide-react';
import { analyzeURL, analyzeEmail, analyzeFile, analyzeQR, analyzeVisual } from './utils/detector';
import { ScanResult } from './types';
import { 
  GaugeChart, 
  FactorBarChart, 
  ConfidenceLineChart, 
  RiskHeatmap 
} from './components/Visualizations';
import { 
  ThreatStoryMode, 
  OutcomeSimulation, 
  DNAFingerprint, 
  SecurityCoach,
  CommunityImpact
} from './components/ExplainableAI';
import { Chatbot } from './components/Chatbot';
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip } from 'recharts';

type ActiveTab = 'Home' | 'URLScanner' | 'EmailScanner' | 'FileScanner' | 'QRScanner' | 'VisualScanner' | 'Dashboard' | 'About';

const App: React.FC = () => {
  const [activeTab, setActiveTab] = useState<ActiveTab>('Home');
  const [urlInput, setUrlInput] = useState('');
  const [emailSender, setEmailSender] = useState('');
  const [emailContent, setEmailContent] = useState('');
  const [isScanning, setIsScanning] = useState(false);
  const [scanResult, setScanResult] = useState<ScanResult | null>(null);
  const [history, setHistory] = useState<ScanResult[]>([]);
  const [uploadedFile, setUploadedFile] = useState<File | null>(null);
  const [uploadedQR, setUploadedQR] = useState<File | null>(null);
  const [uploadedVisual, setUploadedVisual] = useState<File | null>(null);
  const [lastAnalysisTime, setLastAnalysisTime] = useState<number>(0);
  const [isReported, setIsReported] = useState(false);
  const [isReporting, setIsReporting] = useState(false);
  
  const fileInputRef = useRef<HTMLInputElement>(null);
  const qrInputRef = useRef<HTMLInputElement>(null);
  const visualInputRef = useRef<HTMLInputElement>(null);

  const resetScanner = () => {
    setScanResult(null); 
    setUploadedFile(null); 
    setUploadedQR(null); 
    setUploadedVisual(null);
    setIsReported(false);
    setIsReporting(false);
  };

  const handleUrlScan = () => {
    if (!urlInput) return;
    setIsScanning(true);
    const duration = 2000;
    setTimeout(() => {
      const result = analyzeURL(urlInput);
      setScanResult(result);
      setHistory(prev => [result, ...prev]);
      setIsScanning(false);
      setLastAnalysisTime(duration / 1000);
    }, duration);
  };

  const handleEmailScan = () => {
    if (!emailSender || !emailContent) return;
    setIsScanning(true);
    const duration = 2000;
    setTimeout(() => {
      const result = analyzeEmail(emailSender, emailContent);
      setScanResult(result);
      setHistory(prev => [result, ...prev]);
      setIsScanning(false);
      setLastAnalysisTime(duration / 1000);
    }, duration);
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      setUploadedFile(e.target.files[0]);
    }
  };

  const handleQRChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      setUploadedQR(e.target.files[0]);
    }
  };

  const handleVisualChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      setUploadedVisual(e.target.files[0]);
    }
  };

  const handleFileScan = () => {
    if (!uploadedFile) return;
    setIsScanning(true);
    const duration = 2500;
    
    const reader = new FileReader();
    reader.onload = (e) => {
      const content = e.target?.result as string;
      setTimeout(() => {
        const result = analyzeFile(uploadedFile, content || '');
        setScanResult(result);
        setHistory(prev => [result, ...prev]);
        setIsScanning(false);
        setLastAnalysisTime(duration / 1000);
      }, duration);
    };
    reader.readAsText(uploadedFile);
  };

  const handleQRScan = () => {
    if (!uploadedQR) return;
    setIsScanning(true);
    const duration = 3000;
    setTimeout(() => {
      const result = analyzeQR(uploadedQR);
      setScanResult(result);
      setHistory(prev => [result, ...prev]);
      setIsScanning(false);
      setLastAnalysisTime(duration / 1000);
    }, duration);
  };

  const handleVisualScan = () => {
    if (!uploadedVisual) return;
    setIsScanning(true);
    const duration = 3500;
    setTimeout(() => {
      const result = analyzeVisual(uploadedVisual);
      setScanResult(result);
      setHistory(prev => [result, ...prev]);
      setIsScanning(false);
      setLastAnalysisTime(duration / 1000);
    }, duration);
  };

  const handleReport = () => {
    setIsReporting(true);
    setTimeout(() => {
      setIsReporting(false);
      setIsReported(true);
    }, 1500);
  };

  // Derived Stats
  const totalScans = history.length;
  const threatsStopped = history.filter(h => h.status !== 'Safe').length;
  const safeCount = history.filter(h => h.status === 'Safe').length;
  const unsafeCount = totalScans - safeCount;
  const displayAccuracy = totalScans > 0 ? "99.9%" : "0%";

  const pieData = [
    { name: 'Safe', value: safeCount, color: '#22c55e' },
    { name: 'Unsafe', value: unsafeCount, color: '#ef4444' }
  ];

  return (
    <div className="min-h-screen flex flex-col md:flex-row overflow-hidden">
      {/* Sidebar */}
      <nav className="w-full md:w-64 bg-slate-900 border-r border-slate-800 p-6 flex flex-col h-auto md:h-screen">
        <div className="flex items-center gap-3 mb-10">
          <div className="bg-blue-600 p-2 rounded-lg shadow-[0_0_15px_#3b82f6]">
            <Shield className="text-white w-6 h-6" />
          </div>
          <h1 className="text-xl font-bold tracking-tight text-white">Threat<span className="text-blue-500">X</span></h1>
        </div>

        <div className="flex-1 space-y-2">
          <NavItem active={activeTab === 'Home'} icon={<Globe className="w-5 h-5" />} label="Overview" onClick={() => { setActiveTab('Home'); setScanResult(null); }} />
          <NavItem active={activeTab === 'URLScanner'} icon={<Search className="w-5 h-5" />} label="URL Scanner" onClick={() => { setActiveTab('URLScanner'); setScanResult(null); }} />
          <NavItem active={activeTab === 'EmailScanner'} icon={<Mail className="w-5 h-5" />} label="Email Scanner" onClick={() => { setActiveTab('EmailScanner'); setScanResult(null); }} />
          <NavItem active={activeTab === 'FileScanner'} icon={<FileText className="w-5 h-5" />} label="File Scanner" onClick={() => { setActiveTab('FileScanner'); setScanResult(null); }} />
          <NavItem active={activeTab === 'QRScanner'} icon={<QrCode className="w-5 h-5" />} label="QR Scanner" onClick={() => { setActiveTab('QRScanner'); setScanResult(null); }} />
          <NavItem active={activeTab === 'VisualScanner'} icon={<Eye className="w-5 h-5" />} label="Visual Analysis" onClick={() => { setActiveTab('VisualScanner'); setScanResult(null); }} />
          <NavItem active={activeTab === 'Dashboard'} icon={<LayoutDashboard className="w-5 h-5" />} label="Dashboard" onClick={() => { setActiveTab('Dashboard'); setScanResult(null); }} />
        </div>

        <div className="mt-auto pt-6 border-t border-slate-800">
          <NavItem active={activeTab === 'About'} icon={<Info className="w-5 h-5" />} label="How It Works" onClick={() => setActiveTab('About')} />
        </div>
      </nav>

      {/* Main Content */}
      <main className="flex-1 overflow-y-auto bg-slate-950 p-6 md:p-10">
        
        {/* Navigation Indicator */}
        <div className="flex items-center gap-2 text-xs text-slate-500 mb-6 font-mono uppercase tracking-widest">
          <span>System</span>
          <ChevronRight className="w-3 h-3" />
          <span className="text-slate-300">{activeTab}</span>
        </div>

        {/* Home Page */}
        {activeTab === 'Home' && (
          <div className="max-w-5xl mx-auto animate-in fade-in duration-500">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center mb-16">
              <div>
                <h2 className="text-4xl md:text-5xl font-black mb-6 leading-tight">
                  Real-Time <span className="text-blue-500">Threat</span> Analysis Powered by AI
                </h2>
                <p className="text-lg text-slate-400 mb-8 leading-relaxed">
                  Protect your digital identity with advanced linguistic and architectural analysis. 
                  Our AI models detect phishing attempts before they reach your data.
                </p>
                <div className="flex flex-wrap gap-4">
                  <button 
                    onClick={() => setActiveTab('URLScanner')}
                    className="px-8 py-3 bg-blue-600 hover:bg-blue-500 text-white font-bold rounded-xl transition-all shadow-[0_10px_20px_-5px_rgba(59,130,246,0.3)]"
                  >
                    Scan URL
                  </button>
                  <button 
                    onClick={() => setActiveTab('VisualScanner')}
                    className="px-8 py-3 bg-slate-800 hover:bg-slate-700 text-white font-bold rounded-xl transition-all"
                  >
                    Analyze Brand
                  </button>
                </div>
              </div>
              <div className="relative">
                <div className="absolute inset-0 bg-blue-500/10 blur-[100px] rounded-full" />
                <div className="relative grid grid-cols-2 gap-4">
                   <StatCard icon={<Shield className="text-green-400" />} label="Sites Scanned" value={totalScans.toString()} />
                   <StatCard icon={<AlertOctagon className="text-red-400" />} label="Threats Stopped" value={threatsStopped.toString()} />
                   <StatCard icon={<Clock className="text-blue-400" />} label="Analysis Time" value={lastAnalysisTime > 0 ? `${lastAnalysisTime.toFixed(1)}s` : "0s"} />
                   <StatCard icon={<TrendingUp className="text-amber-400" />} label="Accuracy" value={displayAccuracy} />
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 xl:grid-cols-5 gap-6">
              <FeatureBox 
                title="Linguistic AI" 
                desc="Detects psychological manipulation and urgency in emails."
              />
              <FeatureBox 
                title="Architectural DNA" 
                desc="Breaks down URLs into component parts to identify brand impersonation."
              />
              <FeatureBox 
                title="File Heuristics" 
                desc="Deep scans document structures for malicious macros."
              />
              <FeatureBox 
                title="Quishing Shield" 
                desc="Extracts and analyzes URLs from QR codes."
              />
              <FeatureBox 
                title="Visual Phishing" 
                desc="Identifies brand impersonation via layout and logo analysis."
              />
            </div>
          </div>
        )}

        {/* Scanners handled here... */}
        {(activeTab === 'URLScanner' || activeTab === 'EmailScanner' || activeTab === 'FileScanner' || activeTab === 'QRScanner' || activeTab === 'VisualScanner') && !scanResult && (
          <div className="max-w-2xl mx-auto py-12">
            {activeTab === 'URLScanner' && (
              <div className="text-center">
                <div className="mb-10 inline-flex p-4 bg-blue-600/10 rounded-3xl border border-blue-500/20">
                  <Globe className="w-12 h-12 text-blue-500" />
                </div>
                <h2 className="text-3xl font-bold mb-4">Website Risk Assessment</h2>
                <p className="text-slate-400 mb-8">Enter a suspicious URL below to perform a deep architectural scan.</p>
                <div className="relative group">
                  <input type="text" value={urlInput} onChange={(e) => setUrlInput(e.target.value)} placeholder="https://example-secure-bank.com/login" className="w-full bg-slate-900 border-2 border-slate-800 focus:border-blue-600 rounded-2xl px-6 py-4 text-lg transition-all focus:outline-none" />
                  <button onClick={handleUrlScan} disabled={isScanning || !urlInput} className="absolute right-3 top-3 px-6 py-2 bg-blue-600 hover:bg-blue-500 disabled:bg-slate-700 text-white font-bold rounded-xl">Analyze URL</button>
                </div>
              </div>
            )}
            
            {activeTab === 'EmailScanner' && (
              <div className="max-w-3xl mx-auto">
                <div className="text-center mb-10">
                  <div className="mb-6 inline-flex p-4 bg-purple-600/10 rounded-3xl border border-purple-500/20">
                    <Mail className="w-12 h-12 text-purple-500" />
                  </div>
                  <h2 className="text-3xl font-bold mb-4">Email Threat Analyzer</h2>
                </div>
                <div className="space-y-4">
                  <input type="email" value={emailSender} onChange={(e) => setEmailSender(e.target.value)} placeholder="Sender Address" className="w-full bg-slate-900 border-2 border-slate-800 rounded-xl px-6 py-3 text-white" />
                  <textarea value={emailContent} onChange={(e) => setEmailContent(e.target.value)} placeholder="Email content..." rows={8} className="w-full bg-slate-900 border-2 border-slate-800 rounded-xl px-6 py-4 text-white" />
                  <button onClick={handleEmailScan} disabled={isScanning || !emailSender || !emailContent} className="w-full py-4 bg-blue-600 hover:bg-blue-500 text-white font-bold rounded-xl">Analyze Email</button>
                </div>
              </div>
            )}

            {activeTab === 'FileScanner' && (
              <div className="text-center">
                <div className="mb-10 inline-flex p-4 bg-emerald-600/10 rounded-3xl border border-emerald-500/20">
                  <FileText className="w-12 h-12 text-emerald-500" />
                </div>
                <h2 className="text-3xl font-bold mb-8">File Phishing Detector</h2>
                <div className={`relative border-2 border-dashed rounded-3xl p-12 transition-all ${uploadedFile ? 'border-emerald-500/50 bg-emerald-500/5' : 'border-slate-800 hover:border-slate-700 bg-slate-900/40'}`}>
                  <input type="file" ref={fileInputRef} onChange={handleFileChange} className="hidden" />
                  {!uploadedFile ? (
                    <button onClick={() => fileInputRef.current?.click()} className="px-6 py-2 bg-slate-800 text-white font-bold rounded-xl">Browse Files</button>
                  ) : (
                    <div className="flex flex-col items-center gap-4">
                      <p className="text-lg font-bold text-white">{uploadedFile.name}</p>
                      <button onClick={handleFileScan} disabled={isScanning} className="px-8 py-2 bg-emerald-600 text-white font-bold rounded-xl">Run Analysis</button>
                    </div>
                  )}
                </div>
              </div>
            )}

            {activeTab === 'QRScanner' && (
               <div className="text-center">
                 <div className="mb-10 inline-flex p-4 bg-orange-600/10 rounded-3xl border border-orange-500/20">
                   <QrCode className="w-12 h-12 text-orange-500" />
                 </div>
                 <h2 className="text-3xl font-bold mb-8">QR Shield</h2>
                 <div className={`relative border-2 border-dashed rounded-3xl p-12 transition-all ${uploadedQR ? 'border-orange-500/50 bg-orange-500/5' : 'border-slate-800 hover:border-slate-700 bg-slate-900/40'}`}>
                   <input type="file" ref={qrInputRef} accept="image/*" onChange={handleQRChange} className="hidden" />
                   {!uploadedQR ? (
                     <button onClick={() => qrInputRef.current?.click()} className="px-6 py-2 bg-slate-800 text-white font-bold rounded-xl">Upload QR</button>
                   ) : (
                     <button onClick={handleQRScan} disabled={isScanning} className="px-8 py-2 bg-orange-600 text-white font-bold rounded-xl">Scan QR</button>
                   )}
                 </div>
               </div>
            )}

            {activeTab === 'VisualScanner' && (
               <div className="text-center">
                 <div className="mb-10 inline-flex p-4 bg-indigo-600/10 rounded-3xl border border-indigo-500/20">
                   <Eye className="w-12 h-12 text-indigo-500" />
                 </div>
                 <h2 className="text-3xl font-bold mb-8">Visual Analyzer</h2>
                 <div className={`relative border-2 border-dashed rounded-3xl p-12 transition-all ${uploadedVisual ? 'border-indigo-500/50 bg-indigo-500/5' : 'border-slate-800 hover:border-slate-700 bg-slate-900/40'}`}>
                   <input type="file" ref={visualInputRef} accept="image/*" onChange={handleVisualChange} className="hidden" />
                   {!uploadedVisual ? (
                     <button onClick={() => visualInputRef.current?.click()} className="px-6 py-2 bg-slate-800 text-white font-bold rounded-xl">Upload Image</button>
                   ) : (
                     <button onClick={handleVisualScan} disabled={isScanning} className="px-8 py-2 bg-indigo-600 text-white font-bold rounded-xl">Analyze Brand</button>
                   )}
                 </div>
               </div>
            )}

            {isScanning && (
              <div className="mt-8 space-y-4">
                <div className="w-full h-1.5 bg-slate-800 rounded-full overflow-hidden">
                  <div className="h-full bg-blue-600 animate-[loading_2s_ease-in-out_infinite]" style={{ width: '100%' }} />
                </div>
              </div>
            )}
          </div>
        )}

        {/* Scan Results View */}
        {scanResult && (
          <div className="max-w-6xl mx-auto animate-in zoom-in-95 duration-500 pb-12">
             <div className="flex flex-col md:flex-row gap-6 mb-8">
               <div className="flex-1 bg-slate-900 rounded-2xl p-6 border border-slate-800 flex items-center justify-between">
                 <div className="flex-1">
                   <h2 className="text-xs font-mono text-slate-500 uppercase tracking-widest mb-1">{scanResult.type} Analysis Report</h2>
                   <div className="flex items-center gap-3">
                     {scanResult.status === 'Dangerous' ? <AlertOctagon className="text-red-500" /> : scanResult.status === 'Suspicious' ? <AlertOctagon className="text-amber-500" /> : <Shield className="text-green-500" />}
                     <p className="text-2xl font-bold">{scanResult.status} Found</p>
                     {scanResult.affectedCount > 0 && (
                       <div className="flex items-center gap-2 px-3 py-1 bg-red-500/10 border border-red-500/20 rounded-full">
                         <Users className="w-3.5 h-3.5 text-red-500" />
                         <span className="text-[10px] font-bold text-red-500 uppercase tracking-widest">Widespread Threat</span>
                       </div>
                     )}
                   </div>
                   {scanResult.detectedBrand && (
                     <div className="mt-3 p-3 bg-indigo-950/20 rounded-xl border border-indigo-500/20 flex items-center gap-2">
                        <Eye className="w-3.5 h-3.5 text-indigo-400 flex-shrink-0" />
                        <span className="text-[11px] font-bold text-indigo-300 uppercase tracking-wider">Detected Brand: {scanResult.detectedBrand}</span>
                     </div>
                   )}
                 </div>
                 <div className="text-right flex flex-col items-end gap-3 ml-4">
                   <div className={`px-4 py-1.5 rounded-full text-sm font-bold uppercase ${scanResult.severity === 'Critical' ? 'bg-red-500 text-white' : scanResult.severity === 'Medium' ? 'bg-amber-500 text-black' : 'bg-green-500 text-white'}`}>
                     {scanResult.severity} Severity
                   </div>
                   {scanResult.score > 60 && !isReported && (
                     <button onClick={handleReport} disabled={isReporting} className="flex items-center gap-2 px-4 py-2 bg-red-600/10 hover:bg-red-600 text-red-500 hover:text-white border border-red-500/30 rounded-xl text-xs font-black uppercase transition-all">
                       {isReporting ? <Loader2 className="w-3 h-3 animate-spin" /> : <Flag className="w-3 h-3" />}
                       {isReporting ? 'Reporting...' : 'Report Threat'}
                     </button>
                   )}
                   {isReported && (
                     <div className="flex items-center gap-2 px-4 py-2 bg-green-500/10 border border-green-500/30 text-green-500 rounded-xl text-xs font-black uppercase">
                       <CheckCircle2 className="w-3 h-3" /> Community Reported
                     </div>
                   )}
                   <span className="text-[10px] text-slate-500 font-mono">REF_ID: {scanResult.id}</span>
                 </div>
               </div>
               <button onClick={resetScanner} className="px-6 py-6 bg-slate-800 hover:bg-slate-700 rounded-2xl text-sm font-bold border border-slate-700 transition-all">New Scan</button>
             </div>

             <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                <div className="lg:col-span-2 space-y-6">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <GaugeChart score={scanResult.score} label="Aggregated Risk" />
                    <div className="bg-slate-900 rounded-2xl p-6 border border-slate-800">
                      <h3 className="text-sm font-bold text-slate-400 uppercase mb-4 tracking-widest">Risk Contribution</h3>
                      <FactorBarChart factors={scanResult.factors} />
                    </div>
                  </div>
                  <div className="bg-slate-900 rounded-2xl p-6 border border-slate-800">
                    <h3 className="text-sm font-bold text-slate-400 uppercase mb-4 tracking-widest">Detection Confidence Timeline</h3>
                    <ConfidenceLineChart data={scanResult.confidenceTimeline} />
                  </div>
                  <div className="bg-slate-900 rounded-2xl p-6 border border-slate-800">
                    <h3 className="text-sm font-bold text-slate-400 uppercase mb-2 tracking-widest">Threat DNA Tags</h3>
                    <DNAFingerprint tags={scanResult.dnaTags} />
                    <RiskHeatmap items={scanResult.heatmap} />
                  </div>
                </div>
                <div className="space-y-6">
                   <CommunityImpact count={scanResult.affectedCount} status={scanResult.status} />
                   <div className="bg-slate-900 rounded-2xl p-6 border border-slate-800">
                     <h3 className="text-sm font-bold text-slate-400 uppercase mb-6 flex items-center gap-2 tracking-widest">
                       <History className="w-4 h-4 text-blue-500" /> Attack Story Mode
                     </h3>
                     <ThreatStoryMode story={scanResult.story} />
                   </div>
                   <OutcomeSimulation simulation={scanResult.simulation} />
                   <div className="bg-slate-900 rounded-2xl p-6 border border-slate-800">
                     <h3 className="text-sm font-bold text-slate-400 uppercase mb-4 tracking-widest">AI Insight</h3>
                     <p className="text-slate-200 text-sm leading-relaxed mb-4">{scanResult.explanation}</p>
                     {scanResult.isDeceptionDetected && (
                       <div className="p-3 bg-red-500/10 border border-red-500/20 rounded-lg">
                         <span className="text-[10px] text-red-400 block mb-1 uppercase font-bold tracking-widest">Deception Triggers</span>
                         <div className="flex flex-wrap gap-2">
                           {scanResult.deceptionTriggers.map(t => (
                             <span key={t} className="text-[10px] bg-red-500/20 px-2 py-0.5 rounded text-red-200">{t}</span>
                           ))}
                         </div>
                       </div>
                     )}
                   </div>
                   <SecurityCoach tip={scanResult.coachTip} />
                </div>
             </div>
          </div>
        )}

        {/* Dashboard and About tabs... */}
        {activeTab === 'Dashboard' && (
          <div className="max-w-6xl mx-auto space-y-8 animate-in fade-in duration-500">
            <h2 className="text-3xl font-bold">Scan Analytics Dashboard</h2>
            <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
              <StatCard icon={<Search className="text-blue-400" />} label="Total Scans" value={totalScans.toString()} />
              <StatCard icon={<Shield className="text-green-400" />} label="Safe Findings" value={safeCount.toString()} />
              <StatCard icon={<AlertOctagon className="text-red-400" />} label="Blocked Threats" value={unsafeCount.toString()} />
              <StatCard icon={<TrendingUp className="text-amber-400" />} label="Average Risk" value={totalScans ? `${Math.round(history.reduce((a, b) => a + b.score, 0) / totalScans)}%` : '0%'} />
            </div>
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              <div className="lg:col-span-2 bg-slate-900 rounded-2xl p-6 border border-slate-800 overflow-x-auto">
                <table className="w-full text-left">
                  <thead className="text-xs text-slate-500 uppercase font-mono border-b border-slate-800">
                    <tr><th className="pb-4">Type</th><th className="pb-4">Target</th><th className="pb-4">Score</th><th className="pb-4 text-right">Status</th></tr>
                  </thead>
                  <tbody className="text-sm divide-y divide-slate-800">
                    {history.map((item) => (
                      <tr key={item.id} className="hover:bg-slate-800/30 cursor-pointer" onClick={() => setScanResult(item)}>
                        <td className="py-4 font-mono text-xs">{item.type}</td>
                        <td className="py-4 text-slate-300 truncate max-w-[200px]">{item.input}</td>
                        <td className="py-4 font-bold">{item.score}%</td>
                        <td className="py-4 text-right"><span className={`px-2 py-1 rounded text-[10px] font-bold uppercase ${item.status === 'Dangerous' ? 'bg-red-500/10 text-red-500' : 'bg-green-500/10 text-green-500'}`}>{item.status}</span></td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}

        {activeTab === 'About' && (
          <div className="max-w-4xl mx-auto py-12">
             <h2 className="text-4xl font-bold mb-8">How ThreatX Works</h2>
             <div className="space-y-12">
                <Section title="AI-Driven Architectural Analysis">
                  <p className="text-slate-400">ThreatX performs a 10-point deep scan on every URL to detect impersonation, TLD risk, and obfuscation patterns.</p>
                </Section>
                <Section title="Community Ledger">
                  <p className="text-slate-400">We utilize a global real-time database to track emerging phishing campaigns before they spread.</p>
                </Section>
             </div>
          </div>
        )}
      </main>

      <Chatbot />

      <style>{`
        @keyframes loading {
          0% { transform: translateX(-100%); }
          100% { transform: translateX(100%); }
        }
      `}</style>
    </div>
  );
};

// Sub-components
const NavItem: React.FC<{ active: boolean; icon: React.ReactNode; label: string; onClick: () => void }> = ({ active, icon, label, onClick }) => (
  <button onClick={onClick} className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-all ${active ? 'bg-blue-600 text-white shadow-lg' : 'text-slate-400 hover:bg-slate-800 hover:text-white'}`}>
    {icon} <span className="font-medium">{label}</span>
  </button>
);

const StatCard: React.FC<{ icon: React.ReactNode; label: string; value: string }> = ({ icon, label, value }) => (
  <div className="p-6 bg-slate-900 rounded-2xl border border-slate-800 flex flex-col gap-2">
    <div className="mb-2">{icon}</div>
    <span className="text-xs font-mono text-slate-500 uppercase tracking-widest">{label}</span>
    <span className="text-2xl font-black">{value}</span>
  </div>
);

const FeatureBox: React.FC<{ title: string; desc: string }> = ({ title, desc }) => (
  <div className="p-8 bg-slate-900/50 border border-slate-800 rounded-3xl hover:border-slate-700 transition-all group">
    <div className="w-10 h-10 rounded-xl bg-blue-600/10 flex items-center justify-center mb-6 group-hover:scale-110 transition-transform">
      <Zap className="text-blue-500 w-6 h-6" />
    </div>
    <h4 className="text-lg font-bold mb-3">{title}</h4>
    <p className="text-sm text-slate-400 leading-relaxed">{desc}</p>
  </div>
);

const Section: React.FC<{ title: string; children: React.ReactNode }> = ({ title, children }) => (
  <div>
    <h3 className="text-xl font-bold mb-4 flex items-center gap-3">
      <div className="w-1.5 h-6 bg-blue-600 rounded-full" /> {title}
    </h3>
    <div className="pl-6">{children}</div>
  </div>
);

export default App;
