
import React, { useState, useEffect } from 'react';
import { 
  LayoutDashboard, 
  Database, 
  Settings, 
  PlusCircle, 
  FileText, 
  Package, 
  Download, 
  Trash2, 
  ChevronRight,
  TrendingUp,
  AlertCircle,
  X,
  Menu
} from 'lucide-react';
import { INITIAL_COMPONENTS, DEFAULT_RULES } from './constants';
import { Component, ProjectInput, BOMItem, StarterType, Category, SelectionRule } from './types';
import { generateBOM, calculateFLC } from './services/engine';
import { exportToExcel, exportToPDF } from './services/export';

// --- Sub-components ---

function Modal({ children, title, onClose }: { children?: React.ReactNode, title: string, onClose: () => void }) {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 backdrop-blur-sm p-4">
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-lg overflow-hidden animate-in fade-in zoom-in duration-200 max-h-[90vh] flex flex-col">
        <div className="px-6 py-4 border-b border-slate-100 flex justify-between items-center shrink-0">
          <h3 className="font-bold text-lg">{title}</h3>
          <button onClick={onClose} className="text-slate-400 hover:text-slate-600 p-1"><X size={20} /></button>
        </div>
        <div className="p-6 overflow-y-auto">
          {children}
        </div>
      </div>
    </div>
  );
}

function SidebarItem({ icon, label, active, onClick }: { icon: React.ReactNode, label: string, active?: boolean, onClick: () => void }) {
  return (
    <button 
      onClick={onClick}
      className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg transition-all ${
        active 
          ? 'bg-blue-600 text-white shadow-lg shadow-blue-500/30 translate-x-1' 
          : 'text-slate-400 hover:bg-slate-800 hover:text-white'
      }`}
    >
      {icon}
      <span className="font-medium text-sm">{label}</span>
    </button>
  );
}

function StatCard({ title, value, sub, icon }: { title: string, value: string | number, sub: string, icon: React.ReactNode }) {
  return (
    <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm flex items-start justify-between">
      <div className="min-w-0">
        <p className="text-sm text-slate-500 font-medium mb-1 truncate">{title}</p>
        <p className="text-xl sm:text-2xl font-bold mb-1 truncate">{value}</p>
        <p className="text-xs text-slate-400 truncate">{sub}</p>
      </div>
      <div className="p-2 sm:p-3 bg-slate-50 rounded-lg shrink-0">
        {icon}
      </div>
    </div>
  );
}

function ProjectForm({ onSubmit }: { onSubmit: (data: ProjectInput) => void }) {
  const [formData, setFormData] = useState<ProjectInput>({
    name: 'Standard Panel',
    motorKW: 5.5,
    voltage: 415,
    phase: 3,
    starterType: StarterType.DOL,
    quantity: 1,
    controlVoltage: 230,
    panelType: 'Wall Mounted'
  });

  return (
    <form className="space-y-4" onSubmit={(e) => { e.preventDefault(); onSubmit(formData); }}>
      <div>
        <label className="block text-xs font-bold text-slate-500 uppercase mb-1">Project/Feeder Name</label>
        <input 
          type="text" 
          required
          value={formData.name}
          onChange={e => setFormData({...formData, name: e.target.value})}
          className="w-full p-2.5 border border-slate-200 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none text-sm" 
        />
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div>
          <label className="block text-xs font-bold text-slate-500 uppercase mb-1">Motor (kW)</label>
          <input 
            type="number" 
            required
            step="0.1"
            value={formData.motorKW}
            onChange={e => setFormData({...formData, motorKW: parseFloat(e.target.value) || 0})}
            className="w-full p-2.5 border border-slate-200 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none text-sm" 
          />
        </div>
        <div>
          <label className="block text-xs font-bold text-slate-500 uppercase mb-1">Voltage (V)</label>
          <select 
            value={formData.voltage}
            onChange={e => setFormData({...formData, voltage: parseInt(e.target.value)})}
            className="w-full p-2.5 border border-slate-200 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none bg-white text-sm"
          >
            <option value={415}>415V</option>
            <option value={230}>230V</option>
          </select>
        </div>
      </div>

      <div>
        <label className="block text-xs font-bold text-slate-500 uppercase mb-1">Starter Type</label>
        <select 
          value={formData.starterType}
          onChange={e => setFormData({...formData, starterType: e.target.value as StarterType})}
          className="w-full p-2.5 border border-slate-200 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none bg-white text-sm"
        >
          <option value={StarterType.DOL}>DOL (Direct Online)</option>
          <option value={StarterType.STAR_DELTA}>Star-Delta</option>
          <option value={StarterType.VFD}>VFD (Variable Freq)</option>
        </select>
      </div>

      <div>
        <label className="block text-xs font-bold text-slate-500 uppercase mb-1">Quantity</label>
        <input 
          type="number" 
          required
          min="1"
          value={formData.quantity}
          onChange={e => setFormData({...formData, quantity: parseInt(e.target.value) || 1})}
          className="w-full p-2.5 border border-slate-200 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none text-sm" 
        />
      </div>

      <button 
        type="submit"
        className="w-full bg-blue-600 hover:bg-blue-700 text-white font-bold py-3.5 rounded-xl transition-all active:scale-[0.98] shadow-lg shadow-blue-500/20 mt-4 text-sm"
      >
        Generate BOM
      </button>
    </form>
  );
}

function ComponentForm({ onCancel, onSubmit }: { onCancel: () => void, onSubmit: (data: Omit<Component, 'id'>) => void }) {
  const [data, setData] = useState<Omit<Component, 'id'>>({
    make: '',
    category: Category.CONTACTOR,
    model: '',
    rating: 0,
    rangeMin: 0,
    rangeMax: 0,
    poles: 3,
    ka: 0,
    price: 0,
    type: 'Power',
    remarks: ''
  });

  return (
    <form className="space-y-4" onSubmit={(e) => { e.preventDefault(); onSubmit(data); }}>
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div>
          <label className="block text-xs font-bold text-slate-500 uppercase mb-1">Category</label>
          <select 
            value={data.category}
            onChange={e => setData({...data, category: e.target.value as Category})}
            className="w-full p-2 border border-slate-200 rounded bg-white text-sm"
          >
            {Object.values(Category).map(cat => <option key={cat} value={cat}>{cat}</option>)}
          </select>
        </div>
        <div>
          <label className="block text-xs font-bold text-slate-500 uppercase mb-1">Make</label>
          <input 
            type="text" required
            value={data.make}
            onChange={e => setData({...data, make: e.target.value})}
            className="w-full p-2 border border-slate-200 rounded text-sm" 
          />
        </div>
      </div>
      <div>
        <label className="block text-xs font-bold text-slate-500 uppercase mb-1">Model Name / SKU</label>
        <input 
          type="text" required
          value={data.model}
          onChange={e => setData({...data, model: e.target.value})}
          className="w-full p-2 border border-slate-200 rounded text-sm" 
        />
      </div>
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div>
          <label className="block text-xs font-bold text-slate-500 uppercase mb-1">Rating (A)</label>
          <input 
            type="number"
            value={data.rating}
            onChange={e => setData({...data, rating: parseFloat(e.target.value) || 0})}
            className="w-full p-2 border border-slate-200 rounded text-sm" 
          />
        </div>
        {data.category === Category.OLR && (
          <>
            <div>
              <label className="block text-xs font-bold text-slate-500 uppercase mb-1">Min (A)</label>
              <input 
                type="number" step="0.1"
                value={data.rangeMin}
                onChange={e => setData({...data, rangeMin: parseFloat(e.target.value) || 0})}
                className="w-full p-2 border border-slate-200 rounded text-sm" 
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-500 uppercase mb-1">Max (A)</label>
              <input 
                type="number" step="0.1"
                value={data.rangeMax}
                onChange={e => setData({...data, rangeMax: parseFloat(e.target.value) || 0})}
                className="w-full p-2 border border-slate-200 rounded text-sm" 
              />
            </div>
          </>
        )}
      </div>
      <div className="grid grid-cols-2 gap-4">
        <div>
          <label className="block text-xs font-bold text-slate-500 uppercase mb-1">Price (₹)</label>
          <input 
            type="number" required
            value={data.price}
            onChange={e => setData({...data, price: parseFloat(e.target.value) || 0})}
            className="w-full p-2 border border-slate-200 rounded text-sm" 
          />
        </div>
        <div>
          <label className="block text-xs font-bold text-slate-500 uppercase mb-1">kA Rating</label>
          <input 
            type="number"
            value={data.ka}
            onChange={e => setData({...data, ka: parseFloat(e.target.value) || 0})}
            className="w-full p-2 border border-slate-200 rounded text-sm" 
          />
        </div>
      </div>
      <div className="flex flex-col sm:flex-row gap-3 pt-2">
        <button type="button" onClick={onCancel} className="flex-1 px-4 py-2.5 border border-slate-200 rounded-lg hover:bg-slate-50 font-medium text-sm">Cancel</button>
        <button type="submit" className="flex-1 px-4 py-2.5 bg-blue-600 text-white rounded-lg hover:bg-blue-700 font-bold text-sm shadow-md">Save Part</button>
      </div>
    </form>
  );
}

function RuleForm({ onCancel, onSubmit }: { onCancel: () => void, onSubmit: (data: Omit<SelectionRule, 'id'>) => void }) {
  const [data, setData] = useState<Omit<SelectionRule, 'id'>>({
    input: 'FLC',
    output: Category.CONTACTOR,
    operator: 'GE',
    multiplier: 1.0,
    description: ''
  });

  return (
    <form className="space-y-4" onSubmit={(e) => { e.preventDefault(); onSubmit(data); }}>
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div>
          <label className="block text-xs font-bold text-slate-500 uppercase mb-1">Input Trigger</label>
          <select 
            value={data.input}
            onChange={e => setData({...data, input: e.target.value})}
            className="w-full p-2 border border-slate-200 rounded bg-white text-sm"
          >
            <option value="FLC">Motor FLC</option>
            <option value="kW">Motor kW</option>
          </select>
        </div>
        <div>
          <label className="block text-xs font-bold text-slate-500 uppercase mb-1">Target Category</label>
          <select 
            value={data.output}
            onChange={e => setData({...data, output: e.target.value as Category})}
            className="w-full p-2 border border-slate-200 rounded bg-white text-sm"
          >
            {Object.values(Category).map(cat => <option key={cat} value={cat}>{cat}</option>)}
          </select>
        </div>
      </div>
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div>
          <label className="block text-xs font-bold text-slate-500 uppercase mb-1">Logic Operator</label>
          <select 
            value={data.operator}
            onChange={e => setData({...data, operator: e.target.value as any})}
            className="w-full p-2 border border-slate-200 rounded bg-white text-sm"
          >
            <option value="GE">Greater Than or Equal (>=)</option>
            <option value="RANGE">Within Range (for OLR)</option>
          </select>
        </div>
        <div>
          <label className="block text-xs font-bold text-slate-500 uppercase mb-1">Multiplier</label>
          <input 
            type="number" step="0.05"
            value={data.multiplier}
            onChange={e => setData({...data, multiplier: parseFloat(e.target.value) || 1})}
            className="w-full p-2 border border-slate-200 rounded text-sm" 
          />
        </div>
      </div>
      <div>
        <label className="block text-xs font-bold text-slate-500 uppercase mb-1">Description</label>
        <textarea 
          required
          rows={2}
          value={data.description}
          onChange={e => setData({...data, description: e.target.value})}
          className="w-full p-2 border border-slate-200 rounded text-sm"
          placeholder="e.g., Contactor selection based on FLC"
        />
      </div>
      <div className="flex flex-col sm:flex-row gap-3 pt-2">
        <button type="button" onClick={onCancel} className="flex-1 px-4 py-2.5 border border-slate-200 rounded-lg hover:bg-slate-50 font-medium text-sm">Cancel</button>
        <button type="submit" className="flex-1 px-4 py-2.5 bg-blue-600 text-white rounded-lg hover:bg-blue-700 font-bold text-sm shadow-md">Create Rule</button>
      </div>
    </form>
  );
}

// --- Main App Component ---

export default function App() {
  const [activeTab, setActiveTab] = useState<'dashboard' | 'admin' | 'project' | 'rules'>('dashboard');
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [components, setComponents] = useState<Component[]>(INITIAL_COMPONENTS);
  const [rules, setRules] = useState<SelectionRule[]>(DEFAULT_RULES);
  const [activeBOM, setActiveBOM] = useState<BOMItem[]>([]);
  const [currentProject, setCurrentProject] = useState<ProjectInput | null>(null);
  
  const [isPartModalOpen, setIsPartModalOpen] = useState(false);
  const [isRuleModalOpen, setIsRuleModalOpen] = useState(false);

  const totalValue = activeBOM.reduce((acc, item) => acc + item.total, 0);
  const componentCount = components.length;

  const handleCreateBOM = (project: ProjectInput) => {
    const bom = generateBOM(project, components, rules);
    setActiveBOM(bom);
    setCurrentProject(project);
    setActiveTab('project');
    if (window.innerWidth < 1024) setIsSidebarOpen(false);
  };

  const deleteComponent = (id: string) => {
    if (window.confirm('Delete this part from master database?')) {
      setComponents(prev => prev.filter(c => c.id !== id));
    }
  };

  const addComponent = (newComp: Omit<Component, 'id'>) => {
    const comp: Component = { ...newComp, id: crypto.randomUUID() };
    setComponents(prev => [comp, ...prev]);
    setIsPartModalOpen(false);
  };

  const addRule = (newRule: Omit<SelectionRule, 'id'>) => {
    const rule: SelectionRule = { ...newRule, id: crypto.randomUUID() };
    setRules(prev => [...prev, rule]);
    setIsRuleModalOpen(false);
  };

  const deleteRule = (id: string) => {
    if (window.confirm('Delete this logic rule?')) {
      setRules(prev => prev.filter(r => r.id !== id));
    }
  };

  // Close mobile sidebar on navigation
  const navigate = (tab: typeof activeTab) => {
    setActiveTab(tab);
    setIsSidebarOpen(false);
  };

  return (
    <div className="flex h-screen bg-slate-50 overflow-hidden relative">
      {/* Mobile Sidebar Overlay */}
      {isSidebarOpen && (
        <div 
          className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm z-40 lg:hidden"
          onClick={() => setIsSidebarOpen(false)}
        />
      )}

      {/* Sidebar - Desktop Always, Mobile Slide-out */}
      <aside className={`
        fixed lg:relative inset-y-0 left-0 w-64 bg-slate-900 text-white flex flex-col z-50 transition-transform duration-300 transform
        ${isSidebarOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'}
      `}>
        <div className="p-6 flex justify-between items-center shrink-0">
          <h1 className="text-xl font-bold flex items-center gap-2">
            <Package className="text-blue-400" />
            AutoBOM <span className="text-[10px] bg-blue-500/20 text-blue-400 px-1.5 py-0.5 rounded ml-1 font-mono">2.0</span>
          </h1>
          <button className="lg:hidden p-1 hover:bg-slate-800 rounded" onClick={() => setIsSidebarOpen(false)}>
            <X size={20} />
          </button>
        </div>

        <nav className="flex-1 px-4 py-4 space-y-2 overflow-y-auto">
          <SidebarItem 
            icon={<LayoutDashboard size={20} />} 
            label="Dashboard" 
            active={activeTab === 'dashboard'} 
            onClick={() => navigate('dashboard')} 
          />
          <SidebarItem 
            icon={<PlusCircle size={20} />} 
            label="Generate BOM" 
            active={activeTab === 'project'} 
            onClick={() => navigate('project')} 
          />
          <div className="pt-6 pb-2 px-4 text-[10px] font-bold text-slate-500 uppercase tracking-widest">Master Control</div>
          <SidebarItem 
            icon={<Database size={20} />} 
            label="Component Master" 
            active={activeTab === 'admin'} 
            onClick={() => navigate('admin')} 
          />
          <SidebarItem 
            icon={<Settings size={20} />} 
            label="Rule Engine" 
            active={activeTab === 'rules'} 
            onClick={() => navigate('rules')} 
          />
        </nav>

        <div className="p-5 border-t border-slate-800 text-[11px] text-slate-500 flex flex-col gap-1">
          <p>Engineer: Admin_01</p>
          <p>© 2025 AutoBOM Systems</p>
        </div>
      </aside>

      {/* Main Content Area */}
      <main className="flex-1 flex flex-col min-w-0 overflow-hidden">
        {/* Responsive Header */}
        <header className="bg-white border-b border-slate-200 px-4 sm:px-8 py-4 flex justify-between items-center shrink-0 sticky top-0 z-30">
          <div className="flex items-center gap-3">
            <button 
              onClick={() => setIsSidebarOpen(true)}
              className="p-2 -ml-2 hover:bg-slate-100 rounded-lg lg:hidden transition-colors"
            >
              <Menu size={24} />
            </button>
            <h2 className="text-lg sm:text-xl font-bold capitalize text-slate-800 tracking-tight">
              {activeTab === 'admin' ? 'Component Master' : activeTab.replace('-', ' ')}
            </h2>
          </div>
          <div className="flex gap-2">
             {activeBOM.length > 0 && activeTab === 'project' && (
                <>
                  <button 
                    onClick={() => exportToExcel(activeBOM, currentProject)}
                    className="flex items-center gap-2 bg-emerald-600 hover:bg-emerald-700 text-white px-3 sm:px-4 py-2 rounded-lg transition-all text-xs sm:text-sm font-bold shadow-md shadow-emerald-500/10"
                  >
                    <Download size={16} /> <span className="hidden sm:inline">Excel</span>
                  </button>
                  <button 
                    onClick={() => exportToPDF(activeBOM, currentProject)}
                    className="flex items-center gap-2 bg-blue-600 hover:bg-blue-700 text-white px-3 sm:px-4 py-2 rounded-lg transition-all text-xs sm:text-sm font-bold shadow-md shadow-blue-500/10"
                  >
                    <FileText size={16} /> <span className="hidden sm:inline">PDF</span>
                  </button>
                </>
             )}
          </div>
        </header>

        {/* Dynamic Content Container */}
        <div className="flex-1 overflow-y-auto p-4 sm:p-8">
          {activeTab === 'dashboard' && (
            <div className="max-w-6xl mx-auto space-y-6 sm:space-y-8 animate-in slide-in-from-bottom-2 duration-500">
              {/* Stats Grid */}
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6">
                <StatCard 
                  title="Master Database" 
                  value={componentCount} 
                  sub="Items in price list" 
                  icon={<Database className="text-blue-500" size={20} />} 
                />
                <StatCard 
                  title="Last BOM Value" 
                  value={`₹${totalValue.toLocaleString()}`} 
                  sub={currentProject?.name || "No data"} 
                  icon={<TrendingUp className="text-green-500" size={20} />} 
                />
                <StatCard 
                  title="Rule Sets" 
                  value={rules.length} 
                  sub="Engineering logic" 
                  icon={<Settings className="text-orange-500" size={20} />} 
                />
              </div>

              {/* Action Buttons */}
              <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm">
                <h3 className="text-sm font-bold text-slate-400 uppercase tracking-widest mb-4">Quick Actions</h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <button 
                    onClick={() => setActiveTab('project')}
                    className="group border border-slate-100 bg-slate-50/50 rounded-xl p-6 flex items-center gap-4 hover:bg-blue-50 hover:border-blue-100 transition-all text-left"
                  >
                    <div className="p-3 bg-white rounded-lg group-hover:bg-blue-600 group-hover:text-white transition-colors shadow-sm">
                      <PlusCircle size={32} className="opacity-80" />
                    </div>
                    <div>
                      <p className="font-bold text-slate-800">New Project</p>
                      <p className="text-xs text-slate-500">Auto-select components for a new feeder</p>
                    </div>
                  </button>
                  <button 
                    onClick={() => setActiveTab('admin')}
                    className="group border border-slate-100 bg-slate-50/50 rounded-xl p-6 flex items-center gap-4 hover:bg-indigo-50 hover:border-indigo-100 transition-all text-left"
                  >
                    <div className="p-3 bg-white rounded-lg group-hover:bg-indigo-600 group-hover:text-white transition-colors shadow-sm">
                      <Database size={32} className="opacity-80" />
                    </div>
                    <div>
                      <p className="font-bold text-slate-800">Manage Inventory</p>
                      <p className="text-xs text-slate-500">Add or update component pricing</p>
                    </div>
                  </button>
                </div>
              </div>
            </div>
          )}

          {activeTab === 'project' && (
            <div className="max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-12 gap-6 sm:gap-8">
              {/* Form Side */}
              <div className="lg:col-span-4 bg-white p-6 rounded-2xl border border-slate-200 shadow-sm h-fit sticky lg:top-4 animate-in slide-in-from-left duration-500">
                <h3 className="text-lg font-bold mb-5 flex items-center gap-2">
                  <FileText className="text-blue-600" size={20} />
                  Specifications
                </h3>
                <ProjectForm onSubmit={handleCreateBOM} />
              </div>

              {/* BOM Side */}
              <div className="lg:col-span-8 space-y-4 min-w-0">
                {activeBOM.length > 0 ? (
                  <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden animate-in slide-in-from-right duration-500">
                    <div className="p-4 sm:p-5 bg-slate-50 border-b border-slate-200 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-2">
                      <h3 className="font-bold text-slate-800">Bill of Materials</h3>
                      <div className="bg-blue-100 text-blue-700 px-2 py-1 rounded-md text-[10px] sm:text-xs font-bold whitespace-nowrap">
                        {currentProject?.name} | {currentProject?.motorKW}kW | FLC: {calculateFLC(currentProject!.motorKW, currentProject!.voltage, currentProject!.phase).toFixed(2)}A
                      </div>
                    </div>
                    <div className="overflow-x-auto">
                      <table className="w-full text-left text-sm whitespace-nowrap">
                        <thead className="bg-slate-50 text-slate-500 border-b border-slate-100">
                          <tr>
                            <th className="px-5 py-4 font-bold text-[11px] uppercase tracking-wider">Category</th>
                            <th className="px-5 py-4 font-bold text-[11px] uppercase tracking-wider">Model SKU</th>
                            <th className="px-5 py-4 font-bold text-[11px] uppercase tracking-wider text-center">Qty</th>
                            <th className="px-5 py-4 font-bold text-[11px] uppercase tracking-wider text-right">Price</th>
                            <th className="px-5 py-4 font-bold text-[11px] uppercase tracking-wider text-right">Total</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100">
                          {activeBOM.map(item => (
                            <tr key={item.id} className="hover:bg-slate-50/80 transition-colors">
                              <td className="px-5 py-4">
                                <div className="font-bold text-blue-800">{item.item}</div>
                                <div className="text-[10px] text-slate-400 font-medium uppercase">{item.make}</div>
                              </td>
                              <td className="px-5 py-4 text-slate-600 font-medium">{item.model}</td>
                              <td className="px-5 py-4 text-center font-bold text-slate-700">{item.qty}</td>
                              <td className="px-5 py-4 text-right text-slate-500">₹{item.unitPrice.toLocaleString()}</td>
                              <td className="px-5 py-4 text-right font-bold text-slate-900">₹{item.total.toLocaleString()}</td>
                            </tr>
                          ))}
                        </tbody>
                        <tfoot className="bg-slate-900 text-white">
                          <tr>
                            <td colSpan={4} className="px-5 py-5 text-right font-bold tracking-wide">GRAND TOTAL</td>
                            <td className="px-5 py-5 text-right font-black text-lg">₹{totalValue.toLocaleString()}</td>
                          </tr>
                        </tfoot>
                      </table>
                    </div>
                  </div>
                ) : (
                  <div className="bg-white border-2 border-dashed border-slate-200 rounded-2xl p-12 sm:p-20 flex flex-col items-center text-center text-slate-400 animate-pulse duration-[3000ms]">
                    <FileText size={64} className="mb-4 opacity-10" />
                    <p className="text-lg font-medium text-slate-500">Pending Input</p>
                    <p className="text-sm max-w-xs mt-1">Configure the motor details on the left to automatically calculate the required hardware.</p>
                  </div>
                )}
              </div>
            </div>
          )}

          {activeTab === 'admin' && (
            <div className="max-w-6xl mx-auto space-y-6">
              <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
                <div className="bg-blue-50/50 p-4 rounded-xl border border-blue-100 flex items-center gap-3 w-full sm:w-auto">
                  <div className="bg-white p-1.5 rounded shadow-sm"><AlertCircle className="text-blue-500" size={18} /></div>
                  <p className="text-xs text-blue-800 font-medium">
                    Admin: System identifies parts by Rating & Range for auto-selection.
                  </p>
                </div>
                <button 
                  onClick={() => setIsPartModalOpen(true)}
                  className="w-full sm:w-auto bg-blue-600 hover:bg-blue-700 text-white px-5 py-3 rounded-xl transition-all font-bold flex items-center justify-center gap-2 shadow-lg shadow-blue-500/20 active:scale-[0.98]"
                >
                   <PlusCircle size={18} /> Add Component
                </button>
              </div>

              <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden min-w-0 animate-in fade-in duration-500">
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-sm whitespace-nowrap">
                    <thead className="bg-slate-50 text-slate-500 border-b border-slate-100">
                      <tr>
                        <th className="px-5 py-4 font-bold text-[11px] uppercase tracking-wider">Component</th>
                        <th className="px-5 py-4 font-bold text-[11px] uppercase tracking-wider">Make / Model</th>
                        <th className="px-5 py-4 font-bold text-[11px] uppercase tracking-wider text-center">Rating</th>
                        <th className="px-5 py-4 font-bold text-[11px] uppercase tracking-wider text-right">Base Price</th>
                        <th className="px-5 py-4 font-bold text-[11px] uppercase tracking-wider text-center">Delete</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {components.map(comp => (
                        <tr key={comp.id} className="hover:bg-slate-50/50 group">
                          <td className="px-5 py-4">
                            <span className="bg-slate-100 text-slate-600 px-2 py-0.5 rounded-md text-[9px] font-black uppercase tracking-tighter">
                              {comp.category}
                            </span>
                          </td>
                          <td className="px-5 py-4">
                            <div className="font-bold text-slate-800">{comp.model}</div>
                            <div className="text-[10px] text-slate-400 font-medium uppercase tracking-wide">{comp.make}</div>
                          </td>
                          <td className="px-5 py-4 text-center font-mono text-xs text-slate-600">
                            {comp.category === Category.OLR 
                              ? `${comp.rangeMin}-${comp.rangeMax}A` 
                              : `${comp.rating}A`}
                          </td>
                          <td className="px-5 py-4 text-right font-bold text-slate-900">₹{comp.price.toLocaleString()}</td>
                          <td className="px-5 py-4 text-center">
                            <button 
                              onClick={() => deleteComponent(comp.id)}
                              className="text-slate-300 hover:text-red-500 transition-colors p-2"
                            >
                              <Trash2 size={16} />
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          )}

          {activeTab === 'rules' && (
            <div className="max-w-3xl mx-auto space-y-6">
               <div className="bg-white p-5 sm:p-8 rounded-2xl border border-slate-200 shadow-sm animate-in zoom-in-95 duration-500">
                <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-8">
                  <h3 className="text-lg font-bold text-slate-800 flex items-center gap-2">
                    <Settings className="text-blue-600" size={20} />
                    Rule Selection Engine
                  </h3>
                  <button 
                    onClick={() => setIsRuleModalOpen(true)}
                    className="w-full sm:w-auto bg-slate-900 text-white px-4 py-2 rounded-lg font-bold text-xs hover:bg-slate-800 transition-colors shadow-lg shadow-slate-900/10 active:scale-[0.98]"
                  >
                    New Logic Rule
                  </button>
                </div>
                
                <div className="space-y-4">
                  {rules.map(rule => (
                    <div key={rule.id} className="flex flex-col sm:flex-row items-start sm:items-center gap-4 p-5 bg-slate-50 rounded-xl border border-slate-200 group hover:border-blue-200 hover:bg-white transition-all">
                      <div className="bg-blue-600 p-2 rounded-lg text-white font-black text-[10px] uppercase shadow-md shadow-blue-600/20 w-full sm:w-16 text-center shrink-0">
                        {rule.input}
                      </div>
                      <ChevronRight size={16} className="text-slate-300 hidden sm:block shrink-0" />
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-bold text-slate-800 mb-0.5">{rule.description}</p>
                        <p className="text-[11px] text-slate-500 font-medium">
                          Target: <span className="text-blue-600 font-bold">{rule.output}</span> • 
                          Logic: <span className="text-slate-800 uppercase">{rule.operator}</span> • 
                          Safety Factor: <span className="text-emerald-600 font-bold">x{rule.multiplier}</span>
                        </p>
                      </div>
                      <button 
                        onClick={() => deleteRule(rule.id)}
                        className="text-slate-300 hover:text-red-500 transition-colors p-2 self-end sm:self-center"
                      >
                        <Trash2 size={16} />
                      </button>
                    </div>
                  ))}
                  <button 
                    onClick={() => setIsRuleModalOpen(true)}
                    className="w-full border-2 border-dashed border-slate-200 p-6 rounded-2xl text-slate-400 hover:bg-slate-50/50 transition-all flex flex-col items-center justify-center gap-2 text-sm font-bold"
                  >
                    <PlusCircle size={32} className="opacity-20 mb-1" />
                    Define Engineering Logic
                  </button>
                </div>
               </div>
            </div>
          )}
        </div>
      </main>

      {/* Part Modal */}
      {isPartModalOpen && (
        <Modal title="Add Component" onClose={() => setIsPartModalOpen(false)}>
          <ComponentForm onCancel={() => setIsPartModalOpen(false)} onSubmit={addComponent} />
        </Modal>
      )}

      {/* Rule Modal */}
      {isRuleModalOpen && (
        <Modal title="Add Selection Rule" onClose={() => setIsRuleModalOpen(false)}>
          <RuleForm onCancel={() => setIsRuleModalOpen(false)} onSubmit={addRule} />
        </Modal>
      )}
    </div>
  );
}
