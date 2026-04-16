import React, { useState, useMemo, useCallback } from 'react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell, Legend } from 'recharts';
import { Sparkles, Home, List, PieChart as PieChartIcon, TrendingUp, Plus, Search, X, Menu, Trash2, Calendar as CalendarIcon, Coffee, ShoppingBag, Plane, Activity, Film, HomeIcon, Book, Zap, Users, Briefcase, Gift, HelpCircle, Download, UploadCloud, ChevronLeft, ChevronRight, LogOut, Check, MoreHorizontal } from 'lucide-react';

const CATEGORIES = [
  { name: 'Food & Dining', icon: Coffee }, { name: 'Shopping', icon: ShoppingBag },
  { name: 'Travel', icon: Plane }, { name: 'Health & Medical', icon: Activity },
  { name: 'Entertainment', icon: Film }, { name: 'Housing & Rent', icon: HomeIcon },
  { name: 'Education', icon: Book }, { name: 'Utilities & Bills', icon: Zap },
  { name: 'Family & Personal', icon: Users }, { name: 'Business', icon: Briefcase },
  { name: 'Gifts & Donations', icon: Gift }, { name: 'Other', icon: HelpCircle }
];

// Card Palette
const PALETTE = {
  yellow: '#F5E642',
  pink: '#F4A7C3',
  olive: '#C5D45A',
  coral: '#F4927A',
  lavender: '#D4B8E0',
  dark: '#1A1A1A',
  bg: '#FAF9F6'
};

const getCategoryColor = (index) => {
  const colors = [PALETTE.yellow, PALETTE.pink, PALETTE.olive, PALETTE.coral, PALETTE.lavender, '#66C2A5', '#FC8D62', '#8DA0CB', '#E78AC3', '#A6D854', '#FFD92F', '#E5C494'];
  return colors[index % colors.length];
};

const formatINR = (amt) => '₹' + Math.abs(amt).toLocaleString('en-IN', { minimumFractionDigits: 0, maximumFractionDigits: 0 });

const formatDate = (dateStr) => {
  if (!dateStr) return '';
  const d = new Date(dateStr);
  const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  return `${d.getDate()} ${months[d.getMonth()]} ${d.getFullYear()}`;
};

const formatTime = (dateStr) => {
  if (!dateStr) return '';
  const d = new Date(dateStr);
  return `${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`;
};

const SEED_TRANSACTIONS = [
  { id: 1, merchant: 'Swiggy', amount: 450, category: 'Food & Dining', date: new Date().toISOString(), note: 'Dinner', upiId: 'swiggy@upi' },
  { id: 2, merchant: 'Amazon', amount: 1200, category: 'Shopping', date: new Date(Date.now() - 1*864e5).toISOString(), note: 'Books', upiId: 'amazon@upi' },
  { id: 3, merchant: 'Uber', amount: 350, category: 'Travel', date: new Date(Date.now() - 2*864e5).toISOString(), note: 'Office ride', upiId: 'uber@upi' },
  { id: 4, merchant: 'Netflix', amount: 199, category: 'Entertainment', date: new Date(Date.now() - 3*864e5).toISOString(), note: 'Monthly sub', upiId: 'netflix@upi' },
  { id: 5, merchant: 'Jio', amount: 299, category: 'Utilities & Bills', date: new Date(Date.now() - 4*864e5).toISOString(), note: 'Mobile recharge', upiId: 'jio@upi' }
];

export default function App() {
  const [transactions, setTransactions] = useState(SEED_TRANSACTIONS);
  const [activeTab, setActiveTab] = useState('Dashboard');
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [toastMessage, setToastMessage] = useState('');
  const [searchTerm, setSearchTerm] = useState('');
  const [filterCategory, setFilterCategory] = useState('All categories');
  
  // Modals
  const [showAddModal, setShowAddModal] = useState(false);
  const [budget, setBudget] = useState(25000);
  const [isEditingBudget, setIsEditingBudget] = useState(false);
  const [showImportModal, setShowImportModal] = useState(false);
  
  // Import States
  const [importTab, setImportTab] = useState('CSV');
  const [csvFile, setCsvFile] = useState(null);
  const [csvPreview, setCsvPreview] = useState([]);
  const [csvHeaders, setCsvHeaders] = useState([]);
  const [csvMapping, setCsvMapping] = useState({ date: '', merchant: '', amount: '', debit: '' });
  const [importOnlyDebits, setImportOnlyDebits] = useState(false);
  const [isImporting, setIsImporting] = useState(false);
  const [jsonPaste, setJsonPaste] = useState('');

  // Add Transaction State
  const [newTxn, setNewTxn] = useState({ merchant: '', amount: '', category: 'Other', date: new Date().toISOString().split('T')[0], note: '' });

  // AI Insights State
  const [aiApiKey, setAiApiKey] = useState('');
  const [aiInsights, setAiInsights] = useState(null);
  const [isAiLoading, setIsAiLoading] = useState(false);
  const [aiError, setAiError] = useState('');

  // Helpers
  const showToast = (msg) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(''), 3000);
  };

  // -------------------------------------------------------------
  // Data Computation & Mathematical Fixes (Mod 3)
  // -------------------------------------------------------------
  
  // Dashboard
  const now = new Date();
  const currentMonthIdx = now.getMonth();
  const currentYearIdx = now.getFullYear();
  const daysElapsed = Math.max(1, now.getDate());
  
  const thisMonthTxns = transactions.filter(t => {
    const d = new Date(t.date);
    return d.getMonth() === currentMonthIdx && d.getFullYear() === currentYearIdx;
  });

  const totalSpentThisMonth = thisMonthTxns.reduce((sum, t) => sum + (Number(t.amount) || 0), 0);
  const avgDailySpend = totalSpentThisMonth / daysElapsed;

  const categoryTotals = {};
  thisMonthTxns.forEach(t => {
    categoryTotals[t.category] = (categoryTotals[t.category] || 0) + (Number(t.amount) || 0);
  });
  
  const sortedCategories = Object.entries(categoryTotals).sort((a, b) => b[1] - a[1]);
  const topCategoryName = sortedCategories.length > 0 ? sortedCategories[0][0] : 'None';
  const topCategorySpend = sortedCategories.length > 0 ? sortedCategories[0][1] : 0;

  // Pie Data (strip zeros)
  const pieDataRaw = CATEGORIES.map(c => ({ name: c.name, value: categoryTotals[c.name] || 0 })).filter(c => c.value > 0);
  const pieData = pieDataRaw.length > 0 ? pieDataRaw : [{ name: 'No Data', value: 1 }]; // dummy for layout

  // Bar Chart (Last 14 Days)
  const last14Days = [];
  for (let i = 13; i >= 0; i--) {
    const d = new Date(now.getTime() - i * 864e5);
    const sum = transactions
      .filter(t => new Date(t.date).toDateString() === d.toDateString())
      .reduce((acc, t) => acc + (Number(t.amount) || 0), 0);
    last14Days.push({
      date: `${String(d.getDate()).padStart(2, '0')}/${String(d.getMonth() + 1).padStart(2, '0')}`,
      spend: sum
    });
  }

  // Next 7 Days prediction (simple average)
  const predictedNext7Days = Math.max(0, Math.round(avgDailySpend * 7)) || 0;

  // Right Panel Calendar & Timeline
  const currentMonthName = now.toLocaleString('default', { month: 'long', year: 'numeric' });
  const todayTxns = transactions.filter(t => new Date(t.date).toDateString() === now.toDateString()).sort((a,b) => new Date(b.date) - new Date(a.date));

  // -------------------------------------------------------------
  // Data Import System (Mod 2)
  // -------------------------------------------------------------
  
  const handleCsvUpload = (e) => {
    const file = e.target.files[0];
    if (!file) return;
    setCsvFile(file);
    const reader = new FileReader();
    reader.onload = (event) => {
      const text = event.target.result;
      if (window.Papa) {
        window.Papa.parse(text, {
          header: true,
          preview: 3,
          skipEmptyLines: true,
          complete: (results) => {
            setCsvHeaders(results.meta.fields || []);
            setCsvPreview(results.data);
            setCsvMapping({ date: '', merchant: '', amount: '', debit: '' });
          }
        });
      }
    };
    reader.readAsText(file);
  };

  const processCsvImport = () => {
    if (!csvFile || !csvMapping.date || !csvMapping.merchant || !csvMapping.amount) {
      showToast("Please map Date, Merchant, and Amount columns.");
      return;
    }
    
    setIsImporting(true);
    
    const reader = new FileReader();
    reader.onload = async (event) => {
      const text = event.target.result;
      window.Papa.parse(text, {
        header: true,
        skipEmptyLines: true,
        complete: async (results) => {
          let parsedTxns = [];
          results.data.forEach((row, idx) => {
            // Debit check
            if (importOnlyDebits && csvMapping.debit) {
              const val = String(row[csvMapping.debit]).toLowerCase();
              if (val.includes('cr') || val.includes('credit')) return;
            }
            
            const amt = parseFloat(String(row[csvMapping.amount]).replace(/[^0-9.-]+/g,""));
            if (isNaN(amt) || amt <= 0) return;

            // Date parsing attempt
            let d = new Date(row[csvMapping.date]);
            if (isNaN(d.getTime())) d = new Date(); // fallback

            parsedTxns.push({
              id: Date.now() + idx,
              merchant: String(row[csvMapping.merchant]).trim(),
              amount: amt,
              category: 'Other', // default fallback
              date: d.toISOString(),
              note: 'Imported via CSV'
            });
          });

          // Basic Claude Categorization batch
          if (aiApiKey && parsedTxns.length > 0) {
            try {
              const firstBatch = parsedTxns.slice(0, 50); // limit to 50 for rate limits
              const merchantList = firstBatch.map(t => t.merchant).join('|||');
              const prompt = `Categorize these merchants strictly into these categories: ${CATEGORIES.map(c=>c.name).join(', ')}. Return ONLY a perfectly valid JSON array of strings in the exact same order. Merchants: ${merchantList}`;
              
              const res = await fetch("https://api.anthropic.com/v1/messages", {
                method: "POST",
                headers: { "x-api-key": aiApiKey, "anthropic-version": "2023-06-01", "content-type": "application/json", "anthropic-dangerous-direct-browser-access": "true" },
                body: JSON.stringify({ model: "claude-3-haiku-20240307", max_tokens: 500, messages: [{role: "user", content: prompt}] })
              });
              if(res.ok) {
                 const data = await res.json();
                 let arrayData = JSON.parse(data.content[0].text.replace(/```json|```/g, '').trim());
                 if(Array.isArray(arrayData)) {
                    firstBatch.forEach((t, i) => {
                       if(arrayData[i] && CATEGORIES.find(c=>c.name===arrayData[i])) {
                          t.category = arrayData[i];
                       }
                    });
                 }
              }
            } catch (e) {
              console.error("AI Categorization failed", e);
            }
          }

          setTransactions(prev => [...parsedTxns, ...prev].sort((a,b)=> new Date(b.date)-new Date(a.date)));
          showToast(`Imported ${parsedTxns.length} transactions successfully!`);
          setIsImporting(false);
          setShowImportModal(false);
          setActiveTab('Dashboard');
          setAiInsights(null); // invalidate cache
        }
      });
    };
    reader.readAsText(csvFile);
  };

  const handleJsonPaste = () => {
    try {
      const parsed = JSON.parse(jsonPaste);
      if (!Array.isArray(parsed)) throw new Error("Must be an array");
      
      const newTxns = parsed.map((t, i) => ({
        id: Date.now() + i,
        merchant: t.merchant || 'Unknown',
        amount: Number(t.amount) || 0,
        category: t.category || 'Other',
        date: new Date(t.date || Date.now()).toISOString(),
        note: t.note || ''
      }));

      setTransactions(prev => [...newTxns, ...prev]);
      showToast(`Imported ${newTxns.length} transactions from JSON!`);
      setShowImportModal(false);
      setJsonPaste('');
      setActiveTab('Dashboard');
      setAiInsights(null);
    } catch(e) {
      showToast("Invalid JSON format. Please check the expected format.");
    }
  };

  const loadSampleData = () => {
    setTransactions(SEED_TRANSACTIONS);
    showToast("Loaded Sample Data successfully!");
    setShowImportModal(false);
    setActiveTab('Dashboard');
    setAiInsights(null);
  };

  const clearAllData = () => {
    if(window.confirm("Are you sure you want to clear all data?")) {
      setTransactions([]);
      showToast("All data cleared.");
      setAiInsights(null);
    }
  };


  // -------------------------------------------------------------
  // Dashboard Render
  // -------------------------------------------------------------

  const renderDashboard = () => {
    return (
      <div className="space-y-6">
        {/* Metric Cards Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-6">
          {/* Card 1: This Month */}
          <div className="rounded-[24px] p-6 text-[#1A1A1A] relative flex flex-col" style={{backgroundColor: PALETTE.yellow, boxShadow: '4px 4px 0px rgba(0,0,0,0.15)'}}>
            <div className="flex justify-between items-start mb-1">
              <h3 className="text-[12px] font-bold uppercase tracking-widest opacity-80">This Month</h3>
              <button onClick={() => showToast("Options menu coming soon!")} className="p-1 hover:bg-black/10 rounded-full transition-colors"><MoreHorizontal size={16} /></button>
            </div>
            <p className="text-3xl font-extrabold font-serif mb-2">{formatINR(totalSpentThisMonth)}</p>
            
            <div className="w-full h-1.5 bg-black/10 rounded-full overflow-hidden mb-1">
              <div className={`h-full ${totalSpentThisMonth > budget ? 'bg-red-500' : 'bg-black/40'}`} style={{width: `${Math.min(100, (totalSpentThisMonth / Math.max(1, budget)) * 100)}%`}}></div>
            </div>
            <div className="flex items-center justify-between text-xs font-bold opacity-80 mb-2">
              <span>{formatINR(Math.max(0, budget - totalSpentThisMonth))} left</span>
              <span>{((totalSpentThisMonth / Math.max(1, budget)) * 100).toFixed(0)}% used</span>
            </div>

            <div className="flex items-center justify-between mt-auto pt-2 border-t border-black/10">
              <span className="text-sm font-medium opacity-90">{thisMonthTxns.length} Transactions</span>
              <div className="w-8 h-8 rounded-full bg-black/10 flex items-center justify-center">
                <List size={16} />
              </div>
            </div>
            {/* Decal */}
            <div className="absolute top-4 right-12 text-3xl opacity-20 pointer-events-none">💰</div>
          </div>

          {/* Card 2: Top Category */}
          <div className="rounded-[24px] p-6 text-[#1A1A1A] relative" style={{backgroundColor: PALETTE.pink, boxShadow: '4px 4px 0px rgba(0,0,0,0.15)'}}>
            <div className="flex justify-between items-start mb-1">
              <h3 className="text-[12px] font-bold uppercase tracking-widest opacity-80">Top Category</h3>
              <button onClick={() => showToast("Options menu coming soon!")} className="p-1 hover:bg-black/10 rounded-full transition-colors"><MoreHorizontal size={16} /></button>
            </div>
            <p className="text-2xl font-extrabold font-serif truncate mb-1">{topCategoryName}</p>
            <p className="text-lg font-bold opacity-90 mb-4">{formatINR(topCategorySpend)}</p>
            <div className="mt-auto">
              {/* Mini visual bar */}
              <div className="h-1.5 w-full bg-black/10 rounded-full overflow-hidden">
                <div className="h-full bg-black/40" style={{width: `${Math.min(100, (topCategorySpend / Math.max(1, totalSpentThisMonth)) * 100)}%`}}></div>
              </div>
            </div>
            <div className="absolute top-4 right-4 text-3xl opacity-20">🔥</div>
          </div>

          {/* Card 3: By Category */}
          <div className="rounded-[24px] p-6 text-[#1A1A1A] relative" style={{backgroundColor: PALETTE.olive, boxShadow: '4px 4px 0px rgba(0,0,0,0.15)'}}>
            <div className="flex justify-between items-start mb-3">
              <h3 className="text-[12px] font-bold uppercase tracking-widest opacity-80">By Category</h3>
              <button onClick={() => showToast("Options menu coming soon!")} className="p-1 hover:bg-black/10 rounded-full transition-colors"><MoreHorizontal size={16} /></button>
            </div>
            <div className="space-y-2">
              {sortedCategories.slice(0,3).map((cat, i) => (
                <div key={cat[0]} className="flex justify-between items-center text-sm font-bold">
                  <div className="flex items-center gap-2">
                    <span className="w-3 h-3 rounded-full" style={{backgroundColor: getCategoryColor(i)}}></span>
                    <span className="truncate w-20">{cat[0]}</span>
                  </div>
                  <span>{formatINR(cat[1])}</span>
                </div>
              ))}
              {sortedCategories.length === 0 && <span className="text-sm opacity-60">No data</span>}
            </div>
          </div>

          {/* Card 4: Predictions */}
          <div className="rounded-[24px] p-6 text-[#1A1A1A] relative" style={{backgroundColor: PALETTE.coral, boxShadow: '4px 4px 0px rgba(0,0,0,0.15)'}}>
            <div className="flex justify-between items-start mb-1">
              <h3 className="text-[12px] font-bold uppercase tracking-widest opacity-80">Next 7 Days Forecast</h3>
              <button onClick={() => showToast("Options menu coming soon!")} className="p-1 hover:bg-black/10 rounded-full transition-colors"><MoreHorizontal size={16} /></button>
            </div>
            <p className="text-3xl font-extrabold font-serif mb-4">{formatINR(predictedNext7Days)}</p>
            <div className="flex items-center justify-between mt-auto">
              <span className="text-sm font-medium opacity-90 font-serif italic">Watch your spend</span>
              <div className="w-8 h-8 rounded-full bg-black/10 flex items-center justify-center">
                <TrendingUp size={16} />
              </div>
            </div>
            <div className="absolute top-4 right-4 text-3xl opacity-20">🔮</div>
          </div>
        </div>

        {/* Charts Row */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2 bg-white rounded-[24px] p-6 shadow-sm border border-gray-100">
            <h3 className="text-lg font-bold font-serif mb-6">Spending Trend (14 Days)</h3>
            <div className="h-64 w-full">
              {last14Days.length > 0 ? (
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={last14Days}>
                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#E5E7EB" />
                    <XAxis dataKey="date" tickLine={false} axisLine={false} fontSize={12} stroke="#6B7280" />
                    <YAxis tickLine={false} axisLine={false} fontSize={12} stroke="#6B7280" tickFormatter={v => '₹'+v} />
                    <Tooltip cursor={{fill: '#F3F4F6'}} contentStyle={{borderRadius: '16px', border: 'none', boxShadow: '4px 4px 0px rgba(0,0,0,0.1)'}} />
                    <Bar dataKey="spend" fill="#1A1A1A" radius={[6,6,0,0]} />
                  </BarChart>
                </ResponsiveContainer>
              ) : (
                <div className="h-full flex items-center justify-center text-gray-400">No data available</div>
              )}
            </div>
          </div>

          <div className="bg-white rounded-[24px] p-6 shadow-sm border border-gray-100 flex flex-col items-center">
            <h3 className="text-lg font-bold font-serif mb-2 self-start">Breakup</h3>
            <div className="h-64 w-full">
               <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie data={pieData} innerRadius={60} outerRadius={80} paddingAngle={5} dataKey="value" stroke="none">
                      {pieData.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={entry.name === 'No Data' ? '#E5E7EB' : getCategoryColor(CATEGORIES.findIndex(c=>c.name===entry.name))} />
                      ))}
                    </Pie>
                    <Tooltip formatter={(v) => formatINR(v)} contentStyle={{borderRadius: '16px', border: 'none', boxShadow: '4px 4px 0px rgba(0,0,0,0.1)'}}/>
                  </PieChart>
               </ResponsiveContainer>
            </div>
          </div>
        </div>
      </div>
    );
  };

  // -------------------------------------------------------------
  // Transactions Render
  // -------------------------------------------------------------

  const renderTransactions = () => {
    const filtered = transactions.filter(t => {
      const matchSearch = t.merchant.toLowerCase().includes(searchTerm.toLowerCase()) || t.note?.toLowerCase().includes(searchTerm.toLowerCase());
      const matchCat = filterCategory === 'All categories' || t.category === filterCategory;
      return matchSearch && matchCat;
    });

    const handleDelete = (id) => {
      if (window.confirm("Delete this transaction?")) {
        setTransactions(prev => prev.filter(t => t.id !== id));
        showToast("Transaction deleted");
      }
    };

    return (
      <div className="space-y-6">
        <div className="flex flex-col md:flex-row gap-4 bg-white p-4 rounded-[24px] shadow-sm border border-gray-100">
          <div className="flex-1 flex items-center bg-[#FAF9F6] border border-gray-200 rounded-full px-4 py-2 focus-within:border-black transition-colors">
            <Search size={18} className="text-gray-400" />
            <input type="text" placeholder="Search merchant..." className="bg-transparent outline-none w-full ml-2 font-medium" value={searchTerm} onChange={e=>setSearchTerm(e.target.value)} />
          </div>
          <select className="bg-[#FAF9F6] border border-gray-200 rounded-full px-4 py-2 outline-none focus:border-black font-medium appearance-none" value={filterCategory} onChange={e=>setFilterCategory(e.target.value)}>
             <option>All categories</option>
             {CATEGORIES.map(c => <option key={c.name} value={c.name}>{c.name}</option>)}
          </select>
        </div>

        <div className="bg-white rounded-[24px] shadow-sm border border-gray-100 overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-[#FAF9F6] text-gray-500 uppercase tracking-widest text-[11px] font-bold">
                <tr>
                  <th className="px-6 py-4">Merchant</th>
                  <th className="px-6 py-4">Date</th>
                  <th className="px-6 py-4">Category</th>
                  <th className="px-6 py-4 text-right">Amount</th>
                  <th className="px-6 py-4 text-center">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {filtered.length === 0 && <tr><td colSpan="5" className="p-8 text-center text-gray-400 font-medium">No transactions found</td></tr>}
                {filtered.slice(0, 50).map(t => {
                  const catIdx = CATEGORIES.findIndex(c => c.name === t.category);
                  const color = catIdx !== -1 ? getCategoryColor(catIdx) : '#E5E7EB';
                  const CatIcon = CATEGORIES.find(c => c.name === t.category)?.icon || HelpCircle;
                  return (
                    <tr key={t.id} className="hover:bg-gray-50 transition-colors">
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-3">
                          <div className="w-10 h-10 rounded-full flex items-center justify-center flex-shrink-0" style={{backgroundColor: color + '40', color: color}}>
                             <CatIcon size={18} />
                          </div>
                          <span className="font-bold text-base text-gray-900">{t.merchant}</span>
                        </div>
                      </td>
                      <td className="px-6 py-4 font-medium text-gray-500">{formatDate(t.date)}</td>
                      <td className="px-6 py-4">
                        <span className="px-3 py-1 bg-gray-100 rounded-full text-xs font-bold text-gray-700">{t.category}</span>
                      </td>
                      <td className="px-6 py-4 text-right font-bold text-lg">{formatINR(t.amount)}</td>
                      <td className="px-6 py-4 text-center">
                         <button onClick={() => handleDelete(t.id)} className="p-2 bg-red-50 text-red-500 hover:bg-red-100 rounded-full transition-colors"><Trash2 size={16}/></button>
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    );
  };

  // -------------------------------------------------------------
  // Import Modal Render
  // -------------------------------------------------------------

  const renderImportModal = () => {
    return (
      <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4">
        <div className="bg-white rounded-[32px] w-full max-w-2xl overflow-hidden shadow-[8px_8px_0px_rgba(0,0,0,0.15)] flex flex-col max-h-[90vh]">
          <div className="p-6 border-b flex justify-between items-center bg-[#FAF9F6]">
            <h2 className="text-2xl font-bold font-serif">Data Integration</h2>
            <button onClick={() => setShowImportModal(false)} className="p-2 bg-gray-200 rounded-full hover:bg-gray-300 transition-colors"><X size={20}/></button>
          </div>
          
          <div className="flex border-b bg-gray-50 uppercase text-xs font-bold tracking-widest">
             {['CSV', 'JSON', 'Manage'].map(tab => (
                <button key={tab} onClick={()=>setImportTab(tab)} className={`flex-1 py-4 transition-colors ${importTab === tab ? 'bg-white border-b-2 border-black text-black' : 'text-gray-400 hover:text-black'}`}>
                   {tab}
                </button>
             ))}
          </div>

          <div className="p-6 overflow-y-auto">
             {importTab === 'CSV' && (
               <div className="space-y-6">
                 <div className="border-2 border-dashed border-gray-300 rounded-[24px] p-8 text-center relative hover:border-black transition-colors cursor-pointer bg-gray-50">
                    <input type="file" accept=".csv" onChange={handleCsvUpload} className="absolute inset-0 w-full h-full opacity-0 cursor-pointer" />
                    <UploadCloud size={48} className="mx-auto text-gray-400 mb-4" />
                    <p className="font-bold">Drop your UPI transaction CSV here or browse</p>
                    {csvFile && <p className="text-emerald-600 mt-2 text-sm font-bold">Selected: {csvFile.name}</p>}
                 </div>

                 {csvPreview.length > 0 && (
                   <div className="space-y-4 animate-in fade-in">
                     <p className="font-bold font-serif">Column Mapping Configuration</p>
                     <div className="grid grid-cols-1 md:grid-cols-2 gap-4 bg-gray-50 p-4 rounded-2xl border border-gray-200">
                        <div>
                           <label className="block text-xs font-bold uppercase mb-1">Date</label>
                           <select className="w-full p-2 rounded-xl border outline-none bg-white font-medium" value={csvMapping.date} onChange={e=>setCsvMapping(p=>({...p, date: e.target.value}))}>
                              <option value="">Select column...</option>
                              {csvHeaders.map(h => <option key={h} value={h}>{h}</option>)}
                           </select>
                        </div>
                        <div>
                           <label className="block text-xs font-bold uppercase mb-1">Merchant/Description</label>
                           <select className="w-full p-2 rounded-xl border outline-none bg-white font-medium" value={csvMapping.merchant} onChange={e=>setCsvMapping(p=>({...p, merchant: e.target.value}))}>
                              <option value="">Select column...</option>
                              {csvHeaders.map(h => <option key={h} value={h}>{h}</option>)}
                           </select>
                        </div>
                        <div>
                           <label className="block text-xs font-bold uppercase mb-1">Amount</label>
                           <select className="w-full p-2 rounded-xl border outline-none bg-white font-medium" value={csvMapping.amount} onChange={e=>setCsvMapping(p=>({...p, amount: e.target.value}))}>
                              <option value="">Select column...</option>
                              {csvHeaders.map(h => <option key={h} value={h}>{h}</option>)}
                           </select>
                        </div>
                        <div>
                           <label className="block text-xs font-bold uppercase mb-1">Debit/Credit Ind. <span className="opacity-50">(opt)</span></label>
                           <select className="w-full p-2 rounded-xl border outline-none bg-white font-medium mb-2" value={csvMapping.debit} onChange={e=>setCsvMapping(p=>({...p, debit: e.target.value}))}>
                              <option value="">None</option>
                              {csvHeaders.map(h => <option key={h} value={h}>{h}</option>)}
                           </select>
                           <label className="flex items-center gap-2 text-sm font-medium">
                              <input type="checkbox" checked={importOnlyDebits} onChange={e=>setImportOnlyDebits(e.target.checked)} className="rounded" />
                              Import only Debits
                           </label>
                        </div>
                     </div>
                     <button onClick={processCsvImport} disabled={isImporting} className="w-full py-4 rounded-full bg-[#1A1A1A] text-white font-bold disabled:opacity-50 flex items-center justify-center gap-2">
                        {isImporting ? <span className="animate-pulse">Parsing & Running AI Analysis...</span> : 'Import Transactions'}
                     </button>
                   </div>
                 )}
               </div>
             )}

             {importTab === 'JSON' && (
                <div className="space-y-4">
                  <p className="text-sm font-bold">Paste your transaction JSON array here:</p>
                  <pre className="text-xs bg-gray-100 p-3 rounded-xl overflow-x-auto select-all cursor-pointer">
{`[
  {
    "date": "2026-03-15",
    "merchant": "Swiggy",
    "amount": 350,
    "note": "Dinner"
  }
]`}
                  </pre>
                  <textarea className="w-full h-40 p-4 rounded-2xl border bg-gray-50 outline-none font-mono text-sm resize-none" placeholder="Paste JSON here..." value={jsonPaste} onChange={e=>setJsonPaste(e.target.value)}></textarea>
                  <button onClick={handleJsonPaste} className="w-full py-4 rounded-full bg-[#1A1A1A] text-white font-bold">Parse & Import</button>
                </div>
             )}

             {importTab === 'Manage' && (
                <div className="space-y-6 flex flex-col">
                  <button onClick={loadSampleData} className="py-4 px-6 rounded-2xl bg-[#E5E7EB] hover:bg-gray-300 font-bold transition-colors text-left flex justify-between items-center">
                    <span>Load Sample UPI Dataset</span>
                    <Plus size={20} />
                  </button>
                  <button onClick={clearAllData} className="py-4 px-6 rounded-2xl bg-red-100 hover:bg-red-200 text-red-600 font-bold transition-colors text-left flex justify-between items-center">
                    <span>Clear All Working Data</span>
                    <Trash2 size={20} />
                  </button>
                </div>
             )}
          </div>
        </div>
      </div>
    );
  };

  // -------------------------------------------------------------
  // Analytics & Predictions Render
  // -------------------------------------------------------------

  const renderAnalytics = () => {
    // 30 days guard logic
    const last30Days = [];
    for (let i = 29; i >= 0; i--) {
      const d = new Date(now.getTime() - i * 864e5);
      const spend = transactions
        .filter(t => new Date(t.date).toDateString() === d.toDateString())
        .reduce((sum, t) => sum + (Number(t.amount) || 0), 0);
      last30Days.push({ date: `${String(d.getDate()).padStart(2, '0')}/${String(d.getMonth() + 1).padStart(2, '0')}`, spend });
    }
    
    return (
      <div className="space-y-6">
         <div className="bg-white rounded-[24px] p-6 shadow-sm border border-gray-100">
            <h3 className="text-lg font-bold font-serif mb-6">30-Day Spending Trend</h3>
            <div className="h-64 w-full">
               <ResponsiveContainer width="100%" height="100%">
                 <BarChart data={last30Days}>
                   <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#E5E7EB" />
                   <XAxis dataKey="date" tickLine={false} axisLine={false} fontSize={12} stroke="#6B7280" />
                   <YAxis tickLine={false} axisLine={false} fontSize={12} stroke="#6B7280" tickFormatter={v=>'₹'+v} />
                   <Tooltip cursor={{fill: '#F3F4F6'}} formatter={v=>formatINR(v)} contentStyle={{borderRadius:'16px', border:'none', boxShadow:'4px 4px 0px rgba(0,0,0,0.1)'}} />
                   <Bar dataKey="spend" fill={PALETTE.pink} radius={[6,6,0,0]} />
                 </BarChart>
               </ResponsiveContainer>
            </div>
         </div>
      </div>
    );
  };

  const renderPredictions = () => {
     return (
        <div className="bg-white rounded-[24px] p-6 shadow-sm border border-gray-100 relative overflow-hidden" style={{backgroundColor: PALETTE.lavender, boxShadow: '4px 4px 0px rgba(0,0,0,0.15)'}}>
           <h3 className="text-[12px] font-bold uppercase tracking-widest mb-1 opacity-80">Machine Learning Forecasts</h3>
           <p className="text-3xl font-extrabold font-serif mb-4">Under maintenance for upgrade</p>
           <p className="text-sm font-medium">Your models are retraining with the new dataset structure.</p>
           <div className="absolute top-4 right-4 text-3xl opacity-20">🤖</div>
        </div>
     );
  };

  const renderAIInsights = () => {
    return (
      <div className="bg-white rounded-[24px] p-8 shadow-sm border border-gray-100 max-w-3xl mx-auto text-center" style={{boxShadow: '4px 4px 0px rgba(0,0,0,0.15)'}}>
         <Sparkles size={48} className="mx-auto text-indigo-500 mb-4" />
         <h2 className="text-2xl font-bold font-serif mb-2">Claude AI Financial Assistant</h2>
         <p className="text-sm font-bold text-gray-500 mb-6">Enter your API key to generate NLP-powered categorizations and spending habits analysis.</p>
         <input type="password" placeholder="API Key..." className="w-full max-w-sm mx-auto p-4 rounded-xl border outline-none font-mono text-center bg-gray-50 mb-4 block" value={aiApiKey} onChange={e=>setAiApiKey(e.target.value)} />
         <button className="px-8 py-4 bg-[#1A1A1A] text-white rounded-full font-bold">Generate Insights</button>
      </div>
    );
  };

  // -------------------------------------------------------------
  // Add Transaction Modal Render
  // -------------------------------------------------------------

  const handleSaveTransaction = () => {
    if (!newTxn.merchant || !newTxn.amount) {
      showToast("Please fill in Merchant and Amount");
      return;
    }
    const txn = {
      id: Date.now(),
      merchant: newTxn.merchant,
      amount: Number(newTxn.amount),
      category: newTxn.category,
      date: new Date(newTxn.date).toISOString(),
      note: newTxn.note
    };
    setTransactions(prev => [txn, ...prev].sort((a,b)=> new Date(b.date)-new Date(a.date)));
    setShowAddModal(false);
    showToast("Transaction added successfully!");
    setNewTxn({ merchant: '', amount: '', category: 'Other', date: new Date().toISOString().split('T')[0], note: '' });
  };

  const renderAddModal = () => {
    return (
      <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4">
        <div className="bg-white rounded-[32px] w-full max-w-md overflow-hidden shadow-[8px_8px_0px_rgba(0,0,0,0.15)] flex flex-col">
          <div className="p-6 border-b flex justify-between items-center bg-[#FAF9F6]">
            <h2 className="text-2xl font-bold font-serif">New Entry</h2>
            <button onClick={() => setShowAddModal(false)} className="p-2 bg-gray-200 rounded-full hover:bg-gray-300 transition-colors"><X size={20}/></button>
          </div>
          <div className="p-6 space-y-4">
            <div>
              <label className="block text-xs font-bold uppercase mb-1">Merchant</label>
              <input type="text" className="w-full p-3 rounded-full border border-gray-200 outline-none focus:border-black font-medium" value={newTxn.merchant} onChange={e=>setNewTxn({...newTxn, merchant: e.target.value})} placeholder="e.g. Swiggy" />
            </div>
            <div>
              <label className="block text-xs font-bold uppercase mb-1">Amount (₹)</label>
              <input type="number" className="w-full p-3 rounded-full border border-gray-200 outline-none focus:border-black font-medium" value={newTxn.amount} onChange={e=>setNewTxn({...newTxn, amount: e.target.value})} placeholder="0" />
            </div>
            <div>
              <label className="block text-xs font-bold uppercase mb-1">Category</label>
              <select className="w-full p-3 rounded-full border border-gray-200 outline-none focus:border-black font-medium appearance-none" value={newTxn.category} onChange={e=>setNewTxn({...newTxn, category: e.target.value})}>
                {CATEGORIES.map(c => <option key={c.name} value={c.name}>{c.name}</option>)}
              </select>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-bold uppercase mb-1">Date</label>
                <input type="date" className="w-full p-3 rounded-full border border-gray-200 outline-none focus:border-black font-medium" value={newTxn.date} onChange={e=>setNewTxn({...newTxn, date: e.target.value})} />
              </div>
              <div>
                <label className="block text-xs font-bold uppercase mb-1">Note (Opt)</label>
                <input type="text" className="w-full p-3 rounded-full border border-gray-200 outline-none focus:border-black font-medium" value={newTxn.note} onChange={e=>setNewTxn({...newTxn, note: e.target.value})} placeholder="Optional" />
              </div>
            </div>
          </div>
          <div className="p-6 pt-0">
            <button onClick={handleSaveTransaction} className="w-full py-4 rounded-full bg-[#1A1A1A] text-white font-bold hover:translate-y-px transition-all">
              Save Transaction
            </button>
          </div>
        </div>
      </div>
    );
  };

  // -------------------------------------------------------------
  // Main Layout Return
  // -------------------------------------------------------------

  return (
    <div className="flex h-screen w-full overflow-hidden bg-[#FAF9F6] text-[#1A1A1A] font-sans selection:bg-[#F5E642] selection:text-black">
      
      {/* Left Sidebar */}
      <aside className={`w-[220px] bg-[#1A1A1A] text-white flex-shrink-0 flex flex-col h-full transform transition-transform z-40 fixed md:relative ${isMobileMenuOpen ? 'translate-x-0' : '-translate-x-full md:translate-x-0'} [&::-webkit-scrollbar]:hidden [-ms-overflow-style:none] [scrollbar-width:none]`}>
        <div className="p-6 pb-2">
          <div className="bg-[#F5E642] text-black px-4 py-2 rounded-full inline-flex font-bold font-serif items-center gap-2 shadow-[2px_2px_0px_rgba(255,255,255,0.2)]">
            <Sparkles size={16} /> Nexus
          </div>
        </div>
        
        <nav className="flex-1 px-4 py-6 space-y-8 overflow-y-auto [&::-webkit-scrollbar]:hidden">
          <div>
            <p className="px-4 text-[10px] font-bold uppercase tracking-widest text-gray-500 mb-2">General</p>
            <div className="space-y-1">
              {['Dashboard', 'Transactions'].map(tab => (
                <button
                  key={tab}
                  onClick={() => { setActiveTab(tab); setIsMobileMenuOpen(false); }}
                  className={`w-full flex items-center gap-3 px-4 py-3 rounded-full text-sm font-bold transition-all ${activeTab === tab ? 'bg-white text-black shadow-sm' : 'text-gray-400 hover:bg-white/10 hover:text-white'}`}
                >
                  {tab === 'Dashboard' && <Home size={18} />}
                  {tab === 'Transactions' && <List size={18} />}
                  {tab}
                </button>
              ))}
            </div>
          </div>

          <div>
            <p className="px-4 text-[10px] font-bold uppercase tracking-widest text-gray-500 mb-2 mt-8">Tools</p>
            <div className="space-y-1">
              {['Analytics', 'Predictions', 'AI Insights'].map(tab => (
                <button
                  key={tab}
                  onClick={() => { setActiveTab(tab); setIsMobileMenuOpen(false); }}
                  className={`w-full flex items-center gap-3 px-4 py-3 rounded-full text-sm font-bold transition-all ${activeTab === tab ? 'bg-white text-black shadow-sm' : 'text-gray-400 hover:bg-white/10 hover:text-white'}`}
                >
                  {tab === 'Analytics' && <PieChartIcon size={18} />}
                  {tab === 'Predictions' && <TrendingUp size={18} />}
                  {tab === 'AI Insights' && <Sparkles size={18} />}
                  {tab}
                </button>
              ))}
            </div>
          </div>
        </nav>
        
        <div className="p-4">
          <button onClick={() => {
            if(window.confirm("Are you sure you want to log out? Local data will be cleared.")) {
              setTransactions([]);
              showToast("Logged out successfully");
            }
          }} className="w-full flex items-center gap-3 px-4 py-3 rounded-full text-sm font-bold text-gray-400 hover:bg-white/10 hover:text-white transition-all">
            <LogOut size={18} /> Logout
          </button>
        </div>
      </aside>

      {/* Main Hub */}
      <main className="flex-1 h-full overflow-y-auto [&::-webkit-scrollbar]:hidden relative flex flex-col">
        {/* Mobile Header */}
        <header className="md:hidden flex items-center justify-between p-4 bg-[#FAF9F6] border-b border-gray-200">
           <button onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)} className="p-2"><Menu size={24}/></button>
           <div className="font-serif font-bold">Nexus</div>
           <div className="flex items-center">
             <button onClick={() => setShowImportModal(true)} className="p-2"><UploadCloud size={24}/></button>
             <button onClick={() => showToast("More options...")} className="p-2"><MoreHorizontal size={24}/></button>
           </div>
        </header>

        {/* Desktop Header Greeting */}
        <div className="p-6 md:p-8 lg:p-10 pb-0 flex justify-between items-end">
          <div>
            <h1 className="text-4xl md:text-5xl font-bold font-serif mb-2">Good morning, Sakshi</h1>
            <p className="text-gray-500 font-medium text-lg mb-2">You have tracked {transactions.length} transactions totaling {formatINR(totalSpentThisMonth)} this month.</p>
            <div className="flex items-center gap-2">
              <span className="text-sm font-bold text-gray-500 uppercase tracking-widest">Budget:</span>
              {isEditingBudget ? (
                <input type="number" autoFocus onBlur={() => setIsEditingBudget(false)} onChange={(e) => setBudget(Number(e.target.value))} value={budget} className="border-b border-black outline-none font-bold bg-transparent w-24 text-sm" />
              ) : (
                <span onClick={() => setIsEditingBudget(true)} className="px-3 py-1 bg-gray-200 rounded-full text-xs font-bold cursor-pointer hover:bg-gray-300 transition-colors">
                  {formatINR(budget)} ✎
                </span>
              )}
            </div>
          </div>
          <div className="hidden md:flex gap-4">
            <button onClick={() => setShowImportModal(true)} className="w-12 h-12 flex items-center justify-center rounded-full border-2 border-gray-200 hover:border-black transition-colors">
              <UploadCloud size={20} />
            </button>
            <button onClick={() => setShowAddModal(true)} className="px-6 py-3 bg-[#1A1A1A] text-white rounded-full font-bold shadow-[4px_4px_0px_rgba(0,0,0,0.15)] hover:translate-y-px hover:shadow-[2px_2px_0px_rgba(0,0,0,0.15)] transition-all">
              + New Entry
            </button>
          </div>
        </div>

        {/* Dynamic Canvas */}
        <div className="flex-1 p-6 md:p-8 lg:p-10 animate-in fade-in slide-in-from-bottom-4 duration-500">
          {activeTab === 'Dashboard' && renderDashboard()}
          {activeTab === 'Transactions' && renderTransactions()}
          {activeTab === 'Analytics' && renderAnalytics()}
          {activeTab === 'Predictions' && renderPredictions()}
          {activeTab === 'AI Insights' && renderAIInsights()}
        </div>
      </main>

      {/* Right Panel (Hidden on small screens) */}
      <aside className="hidden xl:flex w-[320px] bg-white border-l border-gray-200 flex-shrink-0 flex-col h-full overflow-y-auto [&::-webkit-scrollbar]:hidden">
        {/* Calendar Widget */}
        <div className="p-8 pb-4 border-b border-gray-100">
           <div className="flex justify-between items-center mb-6">
              <h3 className="font-bold font-serif text-lg">{currentMonthName}</h3>
              <div className="flex gap-2">
                 <button className="p-1 hover:bg-gray-100 rounded-full"><ChevronLeft size={16}/></button>
                 <button className="p-1 hover:bg-gray-100 rounded-full"><ChevronRight size={16}/></button>
              </div>
           </div>
           {/* Dummy Calendar Grid matching reference */}
           <div className="grid grid-cols-7 gap-y-4 gap-x-2 text-center text-xs font-bold text-gray-400 mb-2">
              {['S','M','T','W','T','F','S'].map((d,i) => <span key={i}>{d}</span>)}
           </div>
           <div className="grid grid-cols-7 gap-y-4 gap-x-2 text-center text-sm font-bold">
              {/* padding for 1st of month logic (assume Thursday for aesthetic) */}
              <span></span><span></span><span></span><span></span>
              {[...Array(31)].map((_, i) => {
                 const day = i + 1;
                 const isToday = day === now.getDate();
                 return (
                    <div key={day} className={`w-8 h-8 flex items-center justify-center rounded-full mx-auto ${isToday ? 'bg-[#1A1A1A] text-white shadow-md' : 'hover:bg-gray-100 cursor-pointer text-gray-800'}`}>
                       {day}
                    </div>
                 )
              })}
           </div>
        </div>

        {/* Today's Timeline */}
        <div className="p-8 flex-1 flex flex-col">
           <h3 className="font-bold font-serif text-lg mb-6">Today's Timeline</h3>
           <div className="flex-1 space-y-6 relative before:absolute before:inset-0 before:ml-[11px] before:w-0.5 before:-translate-x-px md:before:mx-auto md:before:translate-x-0 before:h-full before:bg-gray-100">
              {todayTxns.length === 0 && <p className="text-gray-400 text-sm font-medium italic z-10 relative">No transactions today.</p>}
              {todayTxns.slice(0, 5).map((t, idx) => {
                 const color = getCategoryColor(CATEGORIES.findIndex(c=>c.name===t.category));
                 return (
                 <div key={t.id} className="relative flex items-center justify-between md:justify-normal md:odd:flex-row-reverse group is-active z-10">
                    <div className="flex items-center justify-center w-6 h-6 rounded-full bg-white border-4 shadow shrink-0 md:order-1 md:group-odd:-translate-x-1/2 md:group-even:translate-x-1/2" style={{borderColor: color}}></div>
                    <div className="w-[calc(100%-48px)] md:w-[calc(50%-24px)] p-3 rounded-2xl bg-white border border-gray-100 shadow-sm flex flex-col">
                       <span className="text-[10px] font-bold text-gray-400 uppercase tracking-wider">{formatTime(t.date)}</span>
                       <span className="font-bold text-sm truncate">{t.merchant}</span>
                       <span className="text-[#1A1A1A] font-black">{formatINR(t.amount)}</span>
                    </div>
                 </div>
              )})}
           </div>
           {todayTxns.length > 5 && (
             <button className="mt-6 w-full py-3 rounded-full bg-gray-100 text-gray-600 font-bold hover:bg-gray-200 transition-colors">
               View all
             </button>
           )}
        </div>
      </aside>

      {/* Modals */}
      {showImportModal && renderImportModal()}
      {showAddModal && renderAddModal()}
      
      {/* Toast */}
      {toastMessage && (
        <div className="fixed bottom-6 left-1/2 -translate-x-1/2 z-50 bg-[#1A1A1A] text-white px-6 py-3 rounded-full shadow-2xl animate-in slide-in-from-bottom-8">
          <div className="flex items-center gap-3 font-bold text-sm">
            <Check size={18} className="text-[#C5D45A]" />
            {toastMessage}
          </div>
        </div>
      )}

    </div>
  );
}
