import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import JSZip from 'jszip';
import {
  Smartphone,
  Code2,
  RefreshCw,
  Layout,
  Phone,
  Search,
  Share2,
  RotateCcw,
  Home,
  LayoutGrid,
  Bell,
  User,
  ShoppingCart,
  HelpCircle,
  CheckCircle2,
  Copy,
  Terminal,
  FileCode,
  FileJson,
  FileText,
  Download,
  FolderArchive,
  Package,
  Check,
  FileDown,
  Info,
  Cloud,
  AlertCircle,
} from 'lucide-react';
import { ANDROID_PROJECT_FILES, type AndroidProjectFile } from './androidProject';

// --- Components ---

const HelpTooltip = ({ text, active }: { text: string; active: boolean }) => (
  <AnimatePresence>
    {active && (
      <motion.div
        initial={{ opacity: 0, y: 10, scale: 0.95 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        exit={{ opacity: 0, scale: 0.95 }}
        className="absolute -bottom-10 left-1/2 -translate-x-1/2 bg-[#2D6A4F] text-white text-[10px] py-1 px-2 rounded shadow-lg z-[100] whitespace-nowrap font-medium"
      >
        <div className="absolute -top-1 left-1/2 -translate-x-1/2 w-2 h-2 bg-[#2D6A4F] rotate-45" />
        {text}
      </motion.div>
    )}
  </AnimatePresence>
);

const Header = ({
  title,
  onSearch,
  onAbout,
  onShare,
}: {
  title: string;
  onSearch: (q: string) => void;
  onAbout: () => void;
  onShare: () => void;
}) => {
  const [query, setQuery] = useState('');
  const [activeTooltip, setActiveTooltip] = useState<string | null>(null);

  const containerVariants = {
    hidden: { opacity: 0, y: -20 },
    visible: {
      opacity: 1,
      y: 0,
      transition: {
        type: 'spring' as const,
        stiffness: 100,
        damping: 15,
        staggerChildren: 0.1,
        delayChildren: 0.2,
      },
    },
  };

  const itemVariants = {
    hidden: { opacity: 0, scale: 0.9 },
    visible: { opacity: 1, scale: 1 },
  };

  return (
    <motion.header
      variants={containerVariants}
      initial="hidden"
      animate="visible"
      className="bg-[#1B4332] text-white p-2 flex flex-col shadow-[0_4px_25px_-5px_rgba(0,0,0,0.4)] sticky top-0 z-50 border-b border-[#2D6A4F]/40"
    >
      <div className="flex items-center justify-between h-[50px] px-2">
        <div className="flex items-center gap-3">
          <motion.div
            variants={itemVariants}
            whileHover={{ scale: 1.1, rotate: 5 }}
            whileTap={{ scale: 0.95 }}
            className="w-9 h-9 border border-yellow-500/30 p-0.5 rounded-sm shadow-inner bg-white/5"
          >
            <div className="w-full h-full bg-[#2D6A4F] flex items-center justify-center font-black text-[10px] text-yellow-100 italic tracking-tighter">
              NJ
            </div>
          </motion.div>
          <motion.h1 variants={itemVariants} className="font-bold text-xs uppercase tracking-widest text-white/90">
            {title}
          </motion.h1>
        </div>
        <div className="flex items-center gap-1.5 relative">
          <div className="relative">
            <motion.button
              variants={itemVariants}
              whileTap={{ scale: 0.8 }}
              onClick={onShare}
              onMouseEnter={() => setActiveTooltip('share')}
              onMouseLeave={() => setActiveTooltip(null)}
              className="p-2 hover:bg-white/10 rounded-full transition-colors text-white/80 hover:text-white"
              title="Share"
            >
              <Share2 size={16} />
            </motion.button>
            <HelpTooltip text="Share Website" active={activeTooltip === 'share'} />
          </div>

          <div className="relative">
            <motion.button
              variants={itemVariants}
              whileTap={{ scale: 0.8 }}
              onClick={onAbout}
              onMouseEnter={() => setActiveTooltip('about')}
              onMouseLeave={() => setActiveTooltip(null)}
              className="p-2 hover:bg-white/10 rounded-full transition-colors text-white/80 hover:text-white"
              title="About Us"
            >
              <Layout size={16} />
            </motion.button>
            <HelpTooltip text="App Info" active={activeTooltip === 'about'} />
          </div>
          <motion.a
            variants={itemVariants}
            whileTap={{ scale: 0.9 }}
            whileHover={{ y: -1, backgroundColor: 'rgba(255,255,255,0.15)' }}
            href="tel:+917209836553"
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-md bg-white/10 transition-all text-[9px] font-black tracking-widest shadow-sm border border-white/10 active:bg-white/30 text-white"
          >
            <Phone size={12} className="fill-white/20" />
            CONTACT
          </motion.a>
        </div>
      </div>

      <motion.div variants={itemVariants} className="px-2 pb-2">
        <div className="flex bg-white rounded-md overflow-hidden h-9 shadow-[inset_0_2px_8px_rgba(0,0,0,0.08)] focus-within:ring-2 focus-within:ring-[#40916c]/40 transition-all">
          <input
            type="text"
            placeholder="Search premium products..."
            className="flex-1 px-3 text-xs text-slate-800 outline-none placeholder:text-slate-400 font-medium"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && onSearch(query)}
          />
          <motion.button
            whileTap={{ scale: 0.9, x: 2 }}
            onClick={() => onSearch(query)}
            className="w-11 bg-[#2D6A4F] flex items-center justify-center hover:bg-[#1B4332] transition-colors border-l border-slate-50"
          >
            <Search size={16} className="text-white drop-shadow-sm" />
          </motion.button>
        </div>
      </motion.div>
    </motion.header>
  );
};

const FeaturedCarousel = () => {
  const [index, setIndex] = useState(0);
  const items = [
    {
      title: 'Premium Meetha Paan',
      desc: 'Authentic Banarasi flavors',
      img: 'https://images.unsplash.com/photo-1626132647523-66f5bf380027?q=80&w=400&h=200&auto=format&fit=crop',
    },
    {
      title: 'Wedding Catering',
      desc: 'Exquisite stalls & counters',
      img: 'https://images.unsplash.com/photo-1519225497282-143374465241?q=80&w=400&h=200&auto=format&fit=crop',
    },
    {
      title: 'Signature Mocktails',
      desc: 'Refreshing event drinks',
      img: 'https://images.unsplash.com/photo-1536935338788-846bb9981813?q=80&w=400&h=200&auto=format&fit=crop',
    },
  ];

  useEffect(() => {
    const timer = setInterval(() => {
      setIndex((prev) => (prev + 1) % items.length);
    }, 5000);
    return () => clearInterval(timer);
  }, [items.length]);

  return (
    <div className="relative w-full h-32 overflow-hidden bg-slate-900">
      <AnimatePresence mode="wait">
        <motion.div
          key={index}
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          exit={{ opacity: 0, x: -20 }}
          className="absolute inset-0"
        >
          <img src={items[index].img} alt={items[index].title} className="w-full h-full object-cover opacity-60" />
          <div className="absolute inset-0 p-4 flex flex-col justify-end bg-gradient-to-t from-black/80 to-transparent">
            <h4 className="text-white font-bold text-xs uppercase tracking-wider">{items[index].title}</h4>
            <p className="text-white/70 text-[10px] font-medium">{items[index].desc}</p>
          </div>
        </motion.div>
      </AnimatePresence>

      <div className="absolute bottom-2 right-4 flex gap-1 z-10">
        {items.map((_, i) => (
          <div
            key={i}
            className={`w-1 h-1 rounded-full transition-all ${i === index ? 'bg-yellow-400 w-3' : 'bg-white/30'}`}
          />
        ))}
      </div>
    </div>
  );
};

const BottomNav = ({ activeTab, onTabChange }: { activeTab: string; onTabChange: (tab: string) => void }) => {
  const tabs = [
    { id: 'home', label: 'Home', icon: Home },
    { id: 'categories', label: 'Categories', icon: LayoutGrid },
    { id: 'notifications', label: 'Alerts', icon: Bell },
    { id: 'account', label: 'Account', icon: User },
    { id: 'cart', label: 'Cart', icon: ShoppingCart },
  ];

  return (
    <div className="h-[65px] bg-white border-t border-slate-100 flex items-center justify-around px-2 relative z-50">
      {tabs.map((tab) => {
        const Icon = tab.icon;
        const isActive = activeTab === tab.id;
        return (
          <button
            key={tab.id}
            onClick={() => onTabChange(tab.id)}
            className="flex flex-col items-center justify-center gap-1 flex-1 transition-all cursor-pointer"
          >
            <motion.div
              animate={{
                scale: isActive ? 1.1 : 1,
                color: isActive ? '#2D6A4F' : '#64748b',
              }}
            >
              <Icon size={isActive ? 22 : 20} strokeWidth={isActive ? 2.5 : 2} />
            </motion.div>
            <span className={`text-[9px] font-bold tracking-tight ${isActive ? 'text-[#2D6A4F]' : 'text-slate-400'}`}>
              {tab.label}
            </span>
            {isActive && (
              <motion.div
                layoutId="activeTab"
                className="absolute bottom-0 w-8 h-0.5 bg-[#2D6A4F] rounded-t-full"
              />
            )}
          </button>
        );
      })}
    </div>
  );
};

const MobileShell = ({
  children,
  onSearch,
  onAbout,
  onShare,
  onTabChange,
  activeTab,
}: {
  children: React.ReactNode;
  onSearch: (q: string) => void;
  onAbout: () => void;
  onShare: () => void;
  onTabChange: (tab: string) => void;
  activeTab: string;
}) => {
  return (
    <div className="relative mx-auto w-full max-w-[400px] h-[780px] bg-white rounded-[3rem] border-[8px] border-[#081c15] overflow-hidden shadow-2xl flex flex-col font-sans">
      <div className="absolute top-0 left-1/2 -translate-x-1/2 w-32 h-6 bg-[#081c15] rounded-b-2xl z-[60]" />

      <Header title="Narayan Jee" onSearch={onSearch} onAbout={onAbout} onShare={onShare} />

      <FeaturedCarousel />

      <div className="flex-1 overflow-hidden relative bg-slate-50">
        <div className="h-full overflow-y-auto" id="app-viewport">
          {children}
        </div>
      </div>

      <BottomNav activeTab={activeTab} onTabChange={onTabChange} />
    </div>
  );
};

const triggerFileDownload = (filename: string, content: string) => {
  const blob = new Blob([content], { type: 'text/plain;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
};

const FileIcon = ({ language }: { language: AndroidProjectFile['language'] }) => {
  if (language === 'java') return <FileCode size={16} className="text-blue-600" />;
  if (language === 'xml') return <Terminal size={16} className="text-orange-600" />;
  if (language === 'gradle') return <FileJson size={16} className="text-emerald-600" />;
  if (language === 'yaml') return <Cloud size={16} className="text-indigo-600" />;
  return <FileText size={16} className="text-slate-600" />;
};

const CodeBlock = ({ file }: { file: AndroidProjectFile }) => {
  const [copied, setCopied] = useState(false);

  const copyToClipboard = () => {
    navigator.clipboard.writeText(file.content);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="rounded-xl overflow-hidden border border-slate-200 bg-white mb-5 shadow-sm">
      <div className="flex items-center justify-between gap-2 px-4 py-3 bg-slate-50 border-b border-slate-200">
        <div className="flex items-center gap-2 min-w-0">
          <FileIcon language={file.language} />
          <span className="text-xs font-mono font-medium text-slate-700 truncate">{file.path}</span>
        </div>
        <div className="flex items-center gap-1.5 flex-shrink-0">
          <button
            onClick={() => triggerFileDownload(file.name.split('/').pop() || file.name, file.content)}
            className="p-1.5 hover:bg-slate-200 rounded-md transition-colors inline-flex items-center gap-1 text-[11px] font-medium text-slate-700 border border-slate-200 bg-white cursor-pointer"
            title="Download file"
          >
            <Download size={13} className="text-[#2D6A4F]" />
            <span>Download</span>
          </button>
          <button
            onClick={copyToClipboard}
            className="p-1.5 hover:bg-slate-200 rounded-md transition-colors inline-flex items-center gap-1 text-[11px] font-medium text-slate-700 border border-slate-200 bg-white cursor-pointer"
          >
            {copied ? <CheckCircle2 size={13} className="text-green-500" /> : <Copy size={13} />}
            <span>{copied ? 'Copied' : 'Copy'}</span>
          </button>
        </div>
      </div>
      <div className="p-4 bg-[#0d1117] overflow-x-auto max-h-[340px]">
        <pre className="text-xs font-mono text-slate-300 leading-relaxed">
          <code>{file.content}</code>
        </pre>
      </div>
    </div>
  );
};

// --- Main App ---

export default function App() {
  const [activeTab, setActiveTab] = useState<'download' | 'preview' | 'code'>('download');
  const [appTab, setAppTab] = useState('home');
  const [refreshKey, setRefreshKey] = useState(0);
  const [searchQuery, setSearchQuery] = useState('');
  const [cartItems, setCartItems] = useState<Array<{ id: number; name: string; price: number; qty: number }>>([]);
  const [showAbout, setShowAbout] = useState(false);
  const [showShareMsg, setShowShareMsg] = useState(false);
  const [showZoomMsg, setShowZoomMsg] = useState(false);
  const [showOnboarding, setShowOnboarding] = useState(false);
  const [isZipping, setIsZipping] = useState(false);
  const [downloadSuccess, setDownloadSuccess] = useState(false);
  const [downloadError, setDownloadError] = useState<string | null>(null);

  const storeProducts = [
    { id: 1, name: 'Banarasi Meetha Paan', desc: 'Gulkand & aromatic mix', price: 40 },
    { id: 2, name: 'Chocolate Paan', desc: 'Chilled sweet crunch', price: 60 },
    { id: 3, name: 'Fire Paan Special', desc: 'Signature party favorite', price: 80 },
    { id: 4, name: 'Wedding Counter', desc: 'Full live event setup', price: 15000 },
  ];

  const handleAddToCart = (product: { id: number; name: string; price: number }) => {
    setCartItems((prev) => {
      const existing = prev.find((i) => i.id === product.id);
      if (existing) {
        return prev.map((i) => (i.id === product.id ? { ...i, qty: i.qty + 1 } : i));
      }
      return [...prev, { ...product, qty: 1 }];
    });
    setAppTab('cart');
  };

  const handleTabChange = (tab: string) => {
    setAppTab(tab);
  };

  useEffect(() => {
    const hasSeenOnboarding = localStorage.getItem('onboarding_seen');
    if (!hasSeenOnboarding) {
      setShowOnboarding(true);
    }
  }, []);

  const finishOnboarding = () => {
    setShowOnboarding(false);
    localStorage.setItem('onboarding_seen', 'true');
  };

  const handleSearch = (query: string) => {
    setSearchQuery(query.trim());
    setAppTab('home');
  };

  const handleShare = () => {
    setShowShareMsg(true);
    setTimeout(() => setShowShareMsg(false), 3000);
  };

  const handleResetZoom = () => {
    setShowZoomMsg(true);
    setRefreshKey((prev) => prev + 1);
    setTimeout(() => setShowZoomMsg(false), 2000);
  };

  const downloadProjectZip = async () => {
    try {
      setIsZipping(true);
      setDownloadError(null);
      const zip = new JSZip();

      for (const file of ANDROID_PROJECT_FILES) {
        zip.file(file.path, file.content);
      }

      const blob = await zip.generateAsync({ type: 'blob' });
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = 'NarayanJeePaanWale-Android-Project.zip';
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      URL.revokeObjectURL(url);

      setDownloadSuccess(true);
      setTimeout(() => setDownloadSuccess(false), 4500);
    } catch (err) {
      console.error('Error creating zip:', err);
      setDownloadError('Could not generate the ZIP file. Please try downloading individual files below.');
    } finally {
      setIsZipping(false);
    }
  };

  const codeTabFiles = ANDROID_PROJECT_FILES.filter((f) => f.showInCodeTab);

  return (
    <div className="min-h-screen bg-[#f5f5f0] text-slate-900 font-sans selection:bg-[#2D6A4F] selection:text-white pb-20">
      {/* Top Banner */}
      <div className="bg-[#1B4332] py-12 px-6 text-center border-b border-[#2D6A4F]">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="max-w-3xl mx-auto"
        >
          <div className="inline-flex items-center gap-2 px-3 py-1 bg-[#2D6A4F]/30 border border-[#2D6A4F]/50 rounded-full text-green-100 text-xs font-medium mb-4">
            <Smartphone size={14} /> Android App Project &amp; Download Hub
          </div>
          <h1 className="text-4xl md:text-5xl font-serif text-white mb-3 italic">
            Narayan Jee Paan Wale
          </h1>
          <p className="text-green-100/80 text-base md:text-lg max-w-xl mx-auto font-light mb-6">
            Download the complete, build-ready Android Studio project ({ANDROID_PROJECT_FILES.length} files including Gradle config, Material theme, launcher icons &amp; cloud APK workflow).
          </p>

          <div className="flex flex-wrap items-center justify-center gap-3">
            <motion.button
              whileHover={{ scale: 1.03 }}
              whileTap={{ scale: 0.97 }}
              onClick={downloadProjectZip}
              disabled={isZipping}
              className="inline-flex items-center gap-2 px-6 py-3 bg-white text-[#1B4332] hover:bg-yellow-50 rounded-xl font-bold text-sm shadow-lg shadow-black/20 transition-all cursor-pointer"
            >
              {isZipping ? (
                <>
                  <RefreshCw className="animate-spin" size={16} />
                  <span>Preparing ZIP...</span>
                </>
              ) : downloadSuccess ? (
                <>
                  <Check size={16} className="text-green-700" />
                  <span>ZIP Downloaded!</span>
                </>
              ) : (
                <>
                  <Download size={16} />
                  <span>Download Android Project (.ZIP)</span>
                </>
              )}
            </motion.button>

            <motion.button
              whileHover={{ scale: 1.03 }}
              whileTap={{ scale: 0.97 }}
              onClick={() => setActiveTab('preview')}
              className="inline-flex items-center gap-2 px-4 py-3 bg-white/10 hover:bg-white/20 text-white rounded-xl font-medium text-sm border border-white/20 transition-all cursor-pointer backdrop-blur-sm"
            >
              <Smartphone size={16} className="text-yellow-300" />
              <span>Live Phone Preview</span>
            </motion.button>
          </div>
        </motion.div>
      </div>

      <main className="max-w-6xl mx-auto px-6 -mt-8 grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
        {/* Main Column */}
        <section className="lg:col-span-8">
          <div className="flex flex-wrap items-center gap-2 mb-6 sticky top-4 z-20 p-2 bg-[#f5f5f0]/90 backdrop-blur-md rounded-2xl border border-slate-200/70 shadow-sm">
            <button
              onClick={() => setActiveTab('download')}
              className={`flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs md:text-sm font-semibold transition-all cursor-pointer ${
                activeTab === 'download'
                  ? 'bg-[#2D6A4F] text-white shadow-md'
                  : 'text-slate-700 hover:bg-slate-200 bg-white border border-slate-200'
              }`}
            >
              <Download size={16} className={activeTab === 'download' ? 'text-white' : 'text-[#2D6A4F]'} />
              <span>Download &amp; APK</span>
            </button>
            <button
              onClick={() => setActiveTab('preview')}
              className={`flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs md:text-sm font-semibold transition-all cursor-pointer ${
                activeTab === 'preview'
                  ? 'bg-[#1B4332] text-white shadow-md'
                  : 'text-slate-600 hover:bg-slate-200 bg-white border border-slate-200'
              }`}
            >
              <Smartphone size={16} /> Preview
            </button>
            <button
              onClick={() => setActiveTab('code')}
              className={`flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs md:text-sm font-semibold transition-all cursor-pointer ${
                activeTab === 'code'
                  ? 'bg-[#1B4332] text-white shadow-md'
                  : 'text-slate-600 hover:bg-slate-200 bg-white border border-slate-200'
              }`}
            >
              <Code2 size={16} /> Source Code
            </button>
          </div>

          <div className="relative">
            {activeTab === 'download' ? (
              <motion.div
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                className="space-y-6"
              >
                {/* Download Hub Card */}
                <div className="bg-gradient-to-br from-[#1B4332] to-[#2D6A4F] text-white p-6 md:p-8 rounded-3xl shadow-xl">
                  <div className="flex items-start gap-4 mb-4">
                    <div className="w-12 h-12 bg-white/10 rounded-2xl flex items-center justify-center border border-white/20 flex-shrink-0">
                      <FolderArchive size={24} className="text-yellow-300" />
                    </div>
                    <div>
                      <h2 className="text-xl md:text-2xl font-bold font-serif">
                        NarayanJeePaanWale-Android-Project.zip
                      </h2>
                      <p className="text-green-100/80 text-xs mt-1">
                        Complete Android Studio project ({ANDROID_PROJECT_FILES.length} files &bull; Java 17 &bull; AGP 8.2.2 &bull; minSdk 26 / targetSdk 34)
                      </p>
                    </div>
                  </div>

                  <p className="text-xs text-green-100/90 leading-relaxed mb-5">
                    Includes complete <b>MainActivity.java</b>, <b>activity_main.xml</b>, <b>AndroidManifest.xml</b>, <b>bottom_nav_menu.xml</b>, <b>themes.xml</b>, <b>strings.xml</b>, <b>colors.xml</b>, adaptive launcher icons, root &amp; app Gradle files, and a GitHub Actions cloud APK workflow.
                  </p>

                  {downloadError && (
                    <div className="mb-4 p-3 rounded-xl bg-red-500/20 border border-red-300/40 text-xs text-red-100 flex items-center gap-2">
                      <AlertCircle size={16} className="flex-shrink-0" />
                      <span>{downloadError}</span>
                    </div>
                  )}

                  <button
                    onClick={downloadProjectZip}
                    disabled={isZipping}
                    className="w-full py-3.5 bg-white text-[#1B4332] hover:bg-yellow-50 rounded-2xl font-bold text-sm shadow-lg flex items-center justify-center gap-2 cursor-pointer transition-all"
                  >
                    {isZipping ? (
                      <>
                        <RefreshCw className="animate-spin" size={18} />
                        <span>Preparing ZIP file...</span>
                      </>
                    ) : downloadSuccess ? (
                      <>
                        <Check size={18} className="text-green-700" />
                        <span>Download Started — Unzip &amp; Open in Android Studio!</span>
                      </>
                    ) : (
                      <>
                        <Download size={18} />
                        <span>Download Full Android Project (.ZIP)</span>
                      </>
                    )}
                  </button>

                  <p className="text-[11px] text-green-100/75 mt-3 text-center">
                    Note: A compiled <code>.apk</code> binary cannot be built inside a web browser. Use Option 1 (Android Studio) or Option 2 (GitHub Actions) below to generate <code>app-debug.apk</code>.
                  </p>
                </div>

                {/* Option 1: Android Studio Build APK */}
                <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm space-y-4">
                  <div className="flex items-center gap-2.5 text-slate-900 font-bold text-base border-b border-slate-100 pb-3">
                    <span className="w-7 h-7 rounded-full bg-[#2D6A4F] text-white flex items-center justify-center text-xs">
                      1
                    </span>
                    <Package size={18} className="text-[#2D6A4F]" />
                    <h3>Build APK in Android Studio (2 Minutes)</h3>
                  </div>

                  <div className="space-y-3 text-xs text-slate-600 leading-relaxed">
                    <div className="flex gap-3 items-start bg-slate-50 p-3 rounded-xl border border-slate-100">
                      <span className="font-bold text-[#2D6A4F] bg-white px-2 py-0.5 rounded border border-slate-200 flex-shrink-0">
                        Step 1
                      </span>
                      <p>
                        Download the ZIP above and extract it. (ऊपर दिए गए बटन से <b>ZIP डाउनलोड करें</b> और Extract करें।)
                      </p>
                    </div>
                    <div className="flex gap-3 items-start bg-slate-50 p-3 rounded-xl border border-slate-100">
                      <span className="font-bold text-[#2D6A4F] bg-white px-2 py-0.5 rounded border border-slate-200 flex-shrink-0">
                        Step 2
                      </span>
                      <p>
                        Open <b>Android Studio</b> &rarr; <b>Open</b> &rarr; select the extracted folder and wait for Gradle Sync to finish.
                      </p>
                    </div>
                    <div className="flex gap-3 items-start bg-slate-50 p-3 rounded-xl border border-slate-100">
                      <span className="font-bold text-[#2D6A4F] bg-white px-2 py-0.5 rounded border border-slate-200 flex-shrink-0">
                        Step 3
                      </span>
                      <p>
                        Click{' '}
                        <code className="bg-white px-1.5 py-0.5 rounded border border-slate-200 text-[#1B4332] font-bold">
                          Build &gt; Build Bundle(s) / APK(s) &gt; Build APK(s)
                        </code>
                        , then click <b>locate</b> to grab <code>app-debug.apk</code> and install it on your phone.
                      </p>
                    </div>
                  </div>
                </div>

                {/* Option 2: Cloud Build via GitHub Actions */}
                <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm space-y-3">
                  <div className="flex items-center gap-2.5 text-slate-900 font-bold text-base border-b border-slate-100 pb-3">
                    <span className="w-7 h-7 rounded-full bg-indigo-600 text-white flex items-center justify-center text-xs">
                      2
                    </span>
                    <Cloud size={18} className="text-indigo-600" />
                    <h3>Build APK in the Cloud (No Android Studio Required)</h3>
                  </div>
                  <p className="text-xs text-slate-600 leading-relaxed">
                    The ZIP already includes <code>.github/workflows/build-apk.yml</code>. Upload the extracted folder to a GitHub repository, open the <b>Actions</b> tab, and download the compiled <b>NarayanJeePaanWale-debug-apk</b> directly on your phone.
                  </p>
                </div>

                {/* Option 3: Standalone Offline Support */}
                <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm space-y-2">
                  <div className="flex items-center gap-2.5 text-slate-900 font-bold text-base border-b border-slate-100 pb-3">
                    <span className="w-7 h-7 rounded-full bg-emerald-600 text-white flex items-center justify-center text-xs">
                      3
                    </span>
                    <CheckCircle2 size={18} className="text-emerald-600" />
                    <h3>Standalone APK (No Domain Required)</h3>
                  </div>
                  <p className="text-xs text-slate-600 leading-relaxed">
                    The app loads its built-in storefront directly from <code>assets/index.html</code>, so it works immediately after installing the APK with no external website or domain needed.
                  </p>
                </div>

                {/* Individual File Quick Download */}
                <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm">
                  <h4 className="font-bold text-slate-800 text-sm mb-3 flex items-center gap-2">
                    <FileDown size={16} className="text-[#2D6A4F]" /> Download Individual Project Files ({ANDROID_PROJECT_FILES.length})
                  </h4>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                    {ANDROID_PROJECT_FILES.map((file) => (
                      <button
                        key={file.path}
                        onClick={() => triggerFileDownload(file.name.split('/').pop() || file.name, file.content)}
                        className="flex items-center justify-between p-2.5 bg-slate-50 hover:bg-slate-100 border border-slate-200 rounded-xl text-xs text-slate-700 transition-colors text-left cursor-pointer"
                        title={file.path}
                      >
                        <div className="min-w-0 pr-2">
                          <div className="font-mono font-medium truncate">{file.name}</div>
                          <div className="text-[10px] text-slate-500 truncate">{file.description}</div>
                        </div>
                        <Download size={14} className="text-[#2D6A4F] flex-shrink-0" />
                      </button>
                    ))}
                  </div>
                </div>
              </motion.div>
            ) : activeTab === 'preview' ? (
              <motion.div
                initial={{ opacity: 0, scale: 0.96 }}
                animate={{ opacity: 1, scale: 1 }}
                className="flex justify-center py-2"
              >
                <MobileShell
                  onSearch={handleSearch}
                  onAbout={() => setShowAbout(true)}
                  onShare={handleShare}
                  onTabChange={handleTabChange}
                  activeTab={appTab}
                >
                  <div className="h-full w-full bg-[#f5f5f0] flex flex-col text-left relative p-3.5 overflow-y-auto" key={refreshKey}>
                    {appTab === 'home' && (
                      <div className="space-y-3 pb-16">
                        <div className="bg-gradient-to-br from-[#1B4332] to-[#2D6A4F] text-white p-4 rounded-2xl shadow-sm">
                          <h3 className="font-bold text-sm">Narayan Jee Paan Wale</h3>
                          <p className="text-[11px] text-green-100 mt-1">
                            Premium Paan, Wedding Catering &amp; Mocktail Counters — Aurangabad, Bihar
                          </p>
                        </div>
                        <div className="flex items-center justify-between">
                          <h4 className="font-bold text-xs text-slate-800">
                            {searchQuery ? `Results for "${searchQuery}"` : 'Popular Items'}
                          </h4>
                          {searchQuery && (
                            <button
                              onClick={() => setSearchQuery('')}
                              className="text-[10px] text-[#2D6A4F] font-semibold cursor-pointer"
                            >
                              Clear
                            </button>
                          )}
                        </div>
                        <div className="grid grid-cols-2 gap-2.5">
                          {storeProducts
                            .filter((p) =>
                              searchQuery
                                ? `${p.name} ${p.desc}`.toLowerCase().includes(searchQuery.toLowerCase())
                                : true
                            )
                            .map((p) => (
                              <div key={p.id} className="bg-white p-3 rounded-xl border border-slate-200 flex flex-col justify-between">
                                <div>
                                  <div className="font-bold text-xs text-slate-900">{p.name}</div>
                                  <div className="text-[10px] text-slate-500 mt-0.5 mb-2">{p.desc}</div>
                                </div>
                                <div className="flex items-center justify-between gap-1">
                                  <span className="font-bold text-xs text-[#2D6A4F]">₹{p.price}</span>
                                  <button
                                    onClick={() => handleAddToCart(p)}
                                    className="px-2 py-1 bg-[#2D6A4F] text-white rounded-md text-[10px] font-bold cursor-pointer"
                                  >
                                    Add
                                  </button>
                                </div>
                              </div>
                            ))}
                        </div>
                      </div>
                    )}

                    {appTab === 'categories' && (
                      <div className="space-y-2.5 pb-16">
                        <h4 className="font-bold text-sm text-slate-900">Categories</h4>
                        {[
                          { t: 'Classic & Meetha Paan', d: 'Banarasi, Kolkata & Chocolate specials' },
                          { t: 'Wedding Paan Counters', d: 'Live stalls for weddings & receptions' },
                          { t: 'Fruit Stalls & Mocktails', d: 'Chilled seasonal drinks & event bars' },
                        ].map((cat) => (
                          <div key={cat.t} className="bg-white p-3.5 rounded-xl border border-slate-200">
                            <div className="font-bold text-xs text-slate-900">{cat.t}</div>
                            <div className="text-[11px] text-slate-500 mt-0.5">{cat.d}</div>
                          </div>
                        ))}
                      </div>
                    )}

                    {appTab === 'notifications' && (
                      <div className="space-y-2.5 pb-16">
                        <h4 className="font-bold text-sm text-slate-900">Alerts &amp; Updates</h4>
                        <div className="bg-white p-3.5 rounded-xl border border-slate-200">
                          <div className="font-bold text-xs text-slate-900">Wedding Season Bookings Open</div>
                          <div className="text-[11px] text-slate-500 mt-0.5">Call or message on WhatsApp to reserve your event date.</div>
                        </div>
                        <div className="bg-white p-3.5 rounded-xl border border-slate-200">
                          <div className="font-bold text-xs text-slate-900">Fresh Banarasi Paan Available</div>
                          <div className="text-[11px] text-slate-500 mt-0.5">Daily handmade batches prepared to order.</div>
                        </div>
                      </div>
                    )}

                    {appTab === 'account' && (
                      <div className="space-y-2.5 pb-16">
                        <h4 className="font-bold text-sm text-slate-900">Contact &amp; Store Info</h4>
                        <div className="bg-white p-4 rounded-xl border border-slate-200 space-y-2">
                          <div className="font-bold text-xs text-slate-900">Narayan Jee Paan Wale</div>
                          <div className="text-[11px] text-slate-500">Location: Aurangabad, Bihar</div>
                          <div className="text-[11px] text-slate-500">Phone: +91 7209836553</div>
                          <div className="flex gap-2 pt-2">
                            <a
                              href="tel:+917209836553"
                              className="px-3 py-1.5 bg-[#2D6A4F] text-white rounded-lg text-[11px] font-bold"
                            >
                              Call Now
                            </a>
                            <a
                              href="https://wa.me/917209836553?text=Namaste%20Narayan%20Jee"
                              target="_blank"
                              rel="noopener noreferrer"
                              className="px-3 py-1.5 bg-[#25D366] text-white rounded-lg text-[11px] font-bold"
                            >
                              WhatsApp
                            </a>
                          </div>
                        </div>
                      </div>
                    )}

                    {appTab === 'cart' && (
                      <div className="space-y-2.5 pb-16">
                        <h4 className="font-bold text-sm text-slate-900">Your Cart</h4>
                        {cartItems.length === 0 ? (
                          <div className="bg-white p-4 rounded-xl border border-slate-200 text-xs text-slate-500">
                            Your cart is empty. Add items from Home.
                          </div>
                        ) : (
                          <>
                            {cartItems.map((item) => (
                              <div key={item.id} className="bg-white p-3 rounded-xl border border-slate-200 flex items-center justify-between">
                                <div>
                                  <div className="font-bold text-xs text-slate-900">{item.name}</div>
                                  <div className="text-[10px] text-slate-500">Qty: {item.qty}</div>
                                </div>
                                <span className="font-bold text-xs text-[#2D6A4F]">₹{item.price * item.qty}</span>
                              </div>
                            ))}
                            <div className="bg-white p-3.5 rounded-xl border border-slate-200 space-y-2">
                              <div className="flex justify-between text-xs font-bold text-slate-900">
                                <span>Total</span>
                                <span className="text-[#2D6A4F]">
                                  ₹{cartItems.reduce((sum, i) => sum + i.price * i.qty, 0)}
                                </span>
                              </div>
                              <a
                                href={`https://wa.me/917209836553?text=${encodeURIComponent(
                                  'Order: ' +
                                    cartItems.map((i) => `${i.name} x${i.qty}`).join(', ') +
                                    ' (Total ₹' +
                                    cartItems.reduce((sum, i) => sum + i.price * i.qty, 0) +
                                    ')'
                                )}`}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="block w-full text-center py-2 bg-[#25D366] text-white rounded-lg text-xs font-bold"
                              >
                                Send Order on WhatsApp
                              </a>
                            </div>
                          </>
                        )}
                      </div>
                    )}

                    <AnimatePresence>
                      {showShareMsg && (
                        <motion.div
                          initial={{ opacity: 0, scale: 0.8, y: 20 }}
                          animate={{ opacity: 1, scale: 1, y: 0 }}
                          exit={{ opacity: 0, scale: 0.8, y: 20 }}
                          className="absolute bottom-10 inset-x-8 bg-black/85 text-white py-3 px-4 rounded-xl text-center text-xs font-medium z-50 shadow-2xl backdrop-blur-sm"
                        >
                          Android Share Intent Triggered:
                          <span className="block mt-1 font-bold text-green-400">
                            Narayan Jee Paan Wale — +91 7209836553
                          </span>
                        </motion.div>
                      )}
                    </AnimatePresence>

                    <AnimatePresence>
                      {showZoomMsg && (
                        <motion.div
                          initial={{ opacity: 0, scale: 0.8 }}
                          animate={{ opacity: 1, scale: 1 }}
                          exit={{ opacity: 0, scale: 0.8 }}
                          className="absolute bottom-24 right-4 bg-slate-800 text-white py-2 px-3 rounded-lg text-[10px] font-bold z-50 shadow-xl"
                        >
                          Zoom Reset to 100%
                        </motion.div>
                      )}
                    </AnimatePresence>

                    <div className="absolute bottom-4 right-4 flex flex-col gap-3 z-40">
                      <motion.a
                        whileHover={{ scale: 1.1 }}
                        whileTap={{ scale: 0.9 }}
                        href="https://wa.me/917209836553?text=Namaste%20Narayan%20Jee,%20I%20would%20like%20to%20inquire%20about..."
                        target="_blank"
                        rel="noopener noreferrer"
                        className="w-12 h-12 bg-[#25D366] text-white rounded-full shadow-lg flex items-center justify-center border border-white/20"
                        title="Chat on WhatsApp"
                      >
                        <Phone size={20} />
                      </motion.a>

                      <motion.button
                        whileHover={{ scale: 1.1 }}
                        whileTap={{ scale: 0.9 }}
                        onClick={handleResetZoom}
                        className="w-10 h-10 bg-[#2D6A4F] text-white rounded-full shadow-lg flex items-center justify-center border border-white/20 cursor-pointer"
                        title="Reset zoom"
                      >
                        <RotateCcw size={18} />
                      </motion.button>
                    </div>

                    <AnimatePresence>
                      {showOnboarding && (
                        <motion.div
                          initial={{ opacity: 0 }}
                          animate={{ opacity: 1 }}
                          exit={{ opacity: 0 }}
                          className="absolute inset-0 bg-black/60 backdrop-blur-sm z-[100] flex items-center justify-center p-6"
                        >
                          <motion.div
                            initial={{ scale: 0.9, y: 20 }}
                            animate={{ scale: 1, y: 0 }}
                            className="bg-white rounded-2xl p-6 shadow-2xl max-w-xs w-full text-center"
                          >
                            <div className="w-12 h-12 bg-[#2D6A4F] rounded-xl flex items-center justify-center mx-auto mb-4">
                              <HelpCircle size={24} className="text-white" />
                            </div>
                            <h3 className="font-bold text-slate-900 mb-2">Welcome to Narayan Jee!</h3>
                            <p className="text-slate-500 text-xs mb-6 leading-relaxed">
                              Swipe down to refresh pages, use the search bar to find flavors, and tap &ldquo;Contact&rdquo; to reach us directly.
                            </p>
                            <button
                              onClick={finishOnboarding}
                              className="w-full py-3 bg-[#2D6A4F] text-white rounded-xl font-bold text-xs shadow-lg shadow-green-900/20 cursor-pointer"
                            >
                              GET STARTED
                            </button>
                          </motion.div>
                        </motion.div>
                      )}
                    </AnimatePresence>

                    <AnimatePresence>
                      {showAbout && (
                        <motion.div
                          initial={{ opacity: 0, y: 20 }}
                          animate={{ opacity: 1, y: 0 }}
                          exit={{ opacity: 0, y: 20 }}
                          className="absolute inset-x-6 top-20 bg-white p-6 rounded-2xl shadow-2xl border border-slate-100 z-50 text-left"
                        >
                          <h3 className="text-lg font-bold text-slate-800 mb-3">About Narayan Jee</h3>
                          <p className="text-sm text-slate-600 mb-4 leading-relaxed">
                            Premium Online Paan Store and Wedding Service Booking. We specialize in event catering with premium paan, fruit stalls, and mocktail counters.
                          </p>
                          <div className="space-y-2 text-xs text-slate-500 font-medium">
                            <div className="flex items-center gap-2">
                              <CheckCircle2 size={14} className="text-green-600" />
                              Premium Counter Setup
                            </div>
                            <div className="flex items-center gap-2">
                              <CheckCircle2 size={14} className="text-green-600" />
                              Online Product Delivery
                            </div>
                          </div>
                          <button
                            onClick={() => setShowAbout(false)}
                            className="w-full mt-5 py-2 bg-[#1B4332] text-white rounded-lg font-bold text-sm cursor-pointer"
                          >
                            Close
                          </button>
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </div>
                </MobileShell>
              </motion.div>
            ) : (
              <motion.div
                initial={{ opacity: 0, x: 16 }}
                animate={{ opacity: 1, x: 0 }}
              >
                <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm mb-6">
                  <div className="flex items-center justify-between flex-wrap gap-4 mb-3">
                    <h3 className="text-lg font-serif font-bold text-slate-900 flex items-center gap-2">
                      <Layout size={20} className="text-[#2D6A4F]" /> Android Studio Source Files
                    </h3>
                    <button
                      onClick={downloadProjectZip}
                      disabled={isZipping}
                      className="px-3.5 py-1.5 bg-[#2D6A4F] text-white text-xs font-bold rounded-lg inline-flex items-center gap-1.5 hover:bg-[#23533e] transition-colors cursor-pointer"
                    >
                      <Download size={14} /> Download All ({ANDROID_PROJECT_FILES.length} files)
                    </button>
                  </div>
                  <div className="flex items-center gap-2 p-3 bg-blue-50 text-blue-900 rounded-xl border border-blue-100 text-xs">
                    <Info size={16} className="text-blue-600 flex-shrink-0" />
                    <span>
                      Key source files are shown below. Download the full ZIP to get all resources, colors, strings, adaptive icons, and Gradle configuration.
                    </span>
                  </div>
                </div>

                {codeTabFiles.map((file) => (
                  <div key={file.path}>
                    <CodeBlock file={file} />
                  </div>
                ))}
              </motion.div>
            )}
          </div>
        </section>

        {/* Right Col: Business Context */}
        <aside className="lg:col-span-4 space-y-6 lg:pt-20">
          <section className="bg-white p-7 rounded-3xl border border-slate-200 shadow-sm relative overflow-hidden">
            <div className="absolute top-0 right-0 p-4">
              <Layout className="text-[#2D6A4F]/10 w-20 h-20" />
            </div>

            <h2 className="text-2xl font-serif mb-6 relative z-10 font-bold text-slate-900">App Specifications</h2>

            <div className="space-y-5 relative z-10">
              <FeatureItem
                icon={<LayoutGrid size={20} />}
                title="Flipkart-Style Bottom Navigation"
                desc="5 native tabs: Home, Categories, Alerts, Account, and Cart."
              />
              <FeatureItem
                icon={<RefreshCw size={20} />}
                title="Pull-to-Refresh & Offline Page"
                desc="Swipe down to refresh with built-in offline handling."
              />
              <FeatureItem
                icon={<RotateCcw size={20} />}
                title="Pinch-to-Zoom & Reset"
                desc="Zoom support with a floating reset button above the bottom bar."
              />
              <FeatureItem
                icon={<Phone size={20} />}
                title="WhatsApp & Call Linking"
                desc="Automatically launches WhatsApp, Phone dialer, and Email apps."
              />
            </div>
          </section>

          <section className="bg-white p-7 rounded-3xl border border-slate-200 shadow-sm">
            <h3 className="text-xl font-serif mb-3 italic font-bold text-slate-900">
              About Narayan Jee Paan Wale
            </h3>
            <p className="text-sm text-slate-500 leading-relaxed mb-5">
              Premium online paan store, wedding catering, and event booking platform serving customers from Aurangabad, Bihar.
            </p>
            <a
              href="tel:+917209836553"
              className="inline-flex items-center gap-2 text-[#2D6A4F] font-bold text-sm hover:underline"
            >
              <Phone size={14} /> +91 7209836553
            </a>
          </section>
        </aside>
      </main>

      <footer className="mt-16 text-center text-slate-400 text-[10px] uppercase tracking-widest px-6">
        Narayan Jee Paan Wale &bull; {new Date().getFullYear()}
      </footer>
    </div>
  );
}

const FeatureItem = ({ icon, title, desc }: { icon: React.ReactNode; title: string; desc: string }) => (
  <div className="flex gap-3.5">
    <div className="flex-shrink-0 w-10 h-10 rounded-xl bg-slate-50 flex items-center justify-center text-[#2D6A4F] border border-slate-100">
      {icon}
    </div>
    <div>
      <h4 className="font-bold text-slate-800 text-sm mb-0.5">{title}</h4>
      <p className="text-xs text-slate-500 leading-relaxed">{desc}</p>
    </div>
  </div>
);
