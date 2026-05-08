import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Plus, 
  Trash2, 
  Download, 
  Upload, 
  Settings, 
  History, 
  ChevronRight, 
  ChevronLeft,
  X,
  PlusCircle,
  FileJson,
  FileSpreadsheet,
  Gift,
  MousePointer2,
  Cat
} from 'lucide-react';
import { LotteryProject, Prize, WinningRecord } from './types';
import { CatPaw, getIcon } from './components/CatIcons';
import { LuckyWheel } from './components/LuckyWheel';
import { ScratchCardView } from './components/ScratchCard';
import { ResultDialog } from './components/ResultDialog';
import { SoundService } from './services/SoundService';

const STORAGE_KEY = 'meow_lottery_data';

/**
 * 喵爪抽箱 - 专业的桌面抽奖软件 (Web版)
 * 已根据用户要求：
 * 1. 禁用了成功音效
 * 2. 删除了剩余总数显示
 * 3. 实现了无限抽取逻辑
 */
export default function App() {
  const [projects, setProjects] = useState<LotteryProject[]>([]);
  const [selectedProjectId, setSelectedProjectId] = useState<string | null>(null);
  const [history, setHistory] = useState<WinningRecord[]>([]);
  const [isSidebarOpen, setIsSidebarOpen] = useState(true);
  const [isHistoryDrawerOpen, setIsHistoryDrawerOpen] = useState(false);
  const [gameMode, setGameMode] = useState<'wheel' | 'scratch'>('wheel');
  const [isDrawing, setIsDrawing] = useState(false);
  const [winningPrize, setWinningPrize] = useState<Prize | null>(null);
  const [showPrizeEditor, setShowPrizeEditor] = useState(false);
  const [bulkInput, setBulkInput] = useState('');

  const selectedProject = projects.find(p => p.id === selectedProjectId);

  const clearHistory = () => {
    if (window.confirm('确认清空所有中奖记录吗喵？')) {
      setHistory([]);
    }
  };

  const handleBulkImport = () => {
    if (!selectedProjectId || !bulkInput.trim()) return;
    const names = bulkInput.split('\n').map(n => n.trim()).filter(n => n !== '');
    if (names.length === 0) return;

    const newPrizes: Prize[] = names.map((name, i) => ({
      id: `bulk-${Date.now()}-${i}`,
      name,
      count: 1,
      weight: 10,
      iconType: (['fish', 'bell', 'mint', 'can', 'mouse', 'yarn'][i % 6] as any)
    }));

    handleUpdatePrizes([...(selectedProject?.prizes || []), ...newPrizes]);
    setBulkInput('');
    alert(`成功导入 ${names.length} 个奖品喵！`);
  };

  // Initialize Data
  useEffect(() => {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved) {
      try {
        const { projects: savedProjects, history: savedHistory } = JSON.parse(saved);
        setProjects(savedProjects);
        setHistory(savedHistory);
        if (savedProjects.length > 0) setSelectedProjectId(savedProjects[0].id);
      } catch (err) {
        console.error('Failed to load data', err);
      }
    }
  }, []);

  // Save Data
  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify({ projects, history }));
  }, [projects, history]);

  const handleCreateProject = () => {
    const newProject: LotteryProject = {
      id: Date.now().toString(),
      name: `新项目 ${projects.length + 1}`,
      prizes: [
        { id: '1', name: '大鱼干', count: 10, weight: 10, iconType: 'fish' },
        { id: '2', name: '猫铃铛', count: 5, weight: 20, iconType: 'bell' },
        { id: '3', name: '猫薄荷', count: 2, weight: 5, iconType: 'mint' },
      ],
      createdAt: Date.now(),
      lastUsedAt: Date.now(),
    };
    setProjects([newProject, ...projects]);
    setSelectedProjectId(newProject.id);
  };

  const handleDeleteProject = (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    if (window.confirm('确认删除这个项目吗喵？')) {
      const newProjects = projects.filter(p => p.id !== id);
      setProjects(newProjects);
      if (selectedProjectId === id) {
        setSelectedProjectId(newProjects.length > 0 ? newProjects[0].id : null);
      }
    }
  };

  const handleUpdatePrizes = (updatedPrizes: Prize[]) => {
    if (!selectedProjectId) return;
    setProjects(prev => prev.map(p => 
      p.id === selectedProjectId ? { ...p, prizes: updatedPrizes } : p
    ));
  };

  const handleAverageWeights = () => {
    if (!selectedProject) return;
    const count = selectedProject.prizes.length;
    if (count === 0) return;
    const updatedPrizes = selectedProject.prizes.map(p => ({ ...p, weight: 10 }));
    handleUpdatePrizes(updatedPrizes);
    alert('已平摊所有奖项权重喵~');
  };

  const handleDrawComplete = (prize: Prize) => {
    setWinningPrize(prize);
    
    // Update Record
    const record: WinningRecord = {
      id: Date.now().toString(),
      projectId: selectedProjectId!,
      prizeName: prize.name,
      prizeIcon: prize.iconType,
      timestamp: Date.now()
    };
    setHistory([record, ...history]);
  };

  const exportProject = () => {
    if (!selectedProject) return;
    const blob = new Blob([JSON.stringify(selectedProject, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${selectedProject.name}.meow`;
    a.click();
  };

  const importProject = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (event) => {
      try {
        const imported = JSON.parse(event.target?.result as string);
        if (imported.name && Array.isArray(imported.prizes)) {
          const newId = Date.now().toString();
          setProjects([{ ...imported, id: newId }, ...projects]);
          setSelectedProjectId(newId);
        }
      } catch (err) {
        alert('导入失败喵~ 文件格式不对。');
      }
    };
    reader.readAsText(file);
  };

  return (
    <div className="flex h-screen w-full font-sans overflow-hidden bg-brand-cream">
      {/* Sidebar - Projects Panel */}
      <motion.aside 
        initial={false}
        animate={{ width: isSidebarOpen ? 320 : 0 }}
        className="relative h-full bg-white border-r border-brand-light/30 shadow-xl z-30 flex flex-col overflow-hidden"
      >
        <div className="p-6 border-b border-brand-light/30 flex items-center justify-between shrink-0">
          <div className="flex items-center gap-2 text-brand-orange">
            <CatPaw className="w-8 h-8" />
            <h1 className="text-xl font-black">喵爪抽箱</h1>
          </div>
          <button 
            onClick={() => setIsSidebarOpen(false)}
            className="p-2 hover:bg-brand-cream rounded-full text-brand-orange"
          >
            <ChevronLeft />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-4 space-y-3 custom-scrollbar">
          {projects.map(project => (
            <motion.div
              layout
              key={project.id}
              onClick={() => setSelectedProjectId(project.id)}
              className={`group p-4 rounded-2xl cursor-pointer transition-all border-2 flex items-center justify-between ${
                selectedProjectId === project.id 
                  ? 'bg-brand-orange border-brand-orange text-white shadow-lg' 
                  : 'bg-white border-transparent hover:border-brand-light shadow-sm text-slate-700'
              }`}
            >
              <div className="flex items-center gap-3">
                <div className={`w-10 h-10 rounded-full flex items-center justify-center ${selectedProjectId === project.id ? 'bg-white/20' : 'bg-brand-cream'}`}>
                  <Cat className={`w-6 h-6 ${selectedProjectId === project.id ? 'text-white' : 'text-brand-orange'}`} />
                </div>
                <div>
                  <h3 className="font-bold truncate max-w-[140px]">{project.name}</h3>
                  <p className={`text-xs opacity-70`}>{project.prizes.length} 个奖项</p>
                </div>
              </div>
              <button 
                onClick={(e) => {
                  e.stopPropagation(); // Explicitly stop propagation here too
                  handleDeleteProject(project.id, e);
                }}
                className={`relative z-20 ml-2 p-2 rounded-xl transition-all ${
                  selectedProjectId === project.id 
                    ? 'text-white/70 hover:text-white hover:bg-white/20' 
                    : 'text-slate-300 hover:text-red-500 hover:bg-red-50'
                }`}
                title="删除项目"
              >
                <Trash2 className="w-4 h-4" />
              </button>
            </motion.div>
          ))}

          <button 
            onClick={handleCreateProject}
            className="w-full p-4 rounded-2xl border-2 border-dashed border-brand-light text-brand-orange hover:bg-brand-orange/5 transition-colors flex items-center justify-center gap-2 font-bold"
          >
            <PlusCircle className="w-5 h-5" />
            🐱 新建项目
          </button>
        </div>

        <div className="p-4 border-t border-brand-light/30 bg-brand-cream/50 shrink-0">
          <input 
            type="file" 
            id="import" 
            className="hidden" 
            accept=".json,.meow" 
            onChange={importProject} 
          />
          <div className="grid grid-cols-2 gap-2">
            <label htmlFor="import" className="cat-btn py-2 text-[10px] cursor-pointer">
              <Upload className="w-3 h-3" /> 导入
            </label>
            <button onClick={exportProject} className="cat-btn py-2 text-[10px]">
              <Download className="w-3 h-3" /> 另存为
            </button>
          </div>
        </div>
      </motion.aside>

      {/* Main Workspace */}
      <main className="flex-1 relative flex flex-col min-w-0">
        {/* Toggle Sidebar Button (Floating when closed) */}
        {!isSidebarOpen && (
          <button 
            onClick={() => setIsSidebarOpen(true)} 
            className="absolute left-0 top-1/2 -translate-y-1/2 p-3 bg-brand-orange text-white rounded-r-3xl shadow-2xl hover:pl-6 transition-all flex items-center justify-center z-50 group border-y-2 border-r-2 border-white/20"
          >
            <ChevronRight className="w-6 h-6 group-hover:scale-125 transition-transform" />
          </button>
        )}

        {/* Top Header */}
        <header className="h-16 bg-white/70 backdrop-blur-md px-6 flex items-center justify-between z-20 shrink-0">
          <div className="flex items-center gap-4">
            <div className="flex items-center gap-2">
              <Cat className="w-5 h-5 text-brand-orange" />
              <span className="font-black text-slate-800">
                {selectedProject?.name || '请选择项目喵~'}
              </span>
            </div>
            {selectedProject && (
              <button 
                onClick={() => setShowPrizeEditor(!showPrizeEditor)}
                className="px-3 py-1 bg-brand-cream rounded-full text-xs font-bold text-brand-orange hover:bg-brand-light/20 transition-colors border border-brand-orange/10"
              >
                🐱 设置奖池
              </button>
            )}
          </div>
          
          <div className="flex bg-brand-cream p-1 rounded-full border border-brand-light/20">
            <button 
              onClick={() => setGameMode('wheel')}
              className={`px-4 py-1.5 rounded-full text-xs font-bold transition-all flex items-center gap-1 ${gameMode === 'wheel' ? 'bg-brand-orange text-white shadow-md' : 'text-brand-orange'}`}
            >
              🎡 转盘
            </button>
            <button 
              onClick={() => setGameMode('scratch')}
              className={`px-4 py-1.5 rounded-full text-xs font-bold transition-all flex items-center gap-1 ${gameMode === 'scratch' ? 'bg-brand-orange text-white shadow-md' : 'text-brand-orange'}`}
            >
              🐾 刮刮卡
            </button>
          </div>

          <button 
            onClick={() => setIsHistoryDrawerOpen(true)}
            className="p-2 text-brand-orange hover:bg-brand-cream rounded-full relative"
          >
            <History className="w-6 h-6" />
            {history.length > 0 && (
              <span className="absolute top-0 right-0 w-4 h-4 bg-red-400 text-white text-[10px] flex items-center justify-center rounded-full">
                {history.filter(h => h.projectId === selectedProjectId).length}
              </span>
            )}
          </button>
        </header>

        {/* Content Area */}
        <div className="flex-1 relative overflow-auto p-8 flex flex-col items-center justify-center card-pattern">
          {selectedProject ? (
            <div className="max-w-4xl w-full flex flex-col items-center gap-8">
              {gameMode === 'wheel' ? (
                <LuckyWheel 
                  prizes={selectedProject.prizes} 
                  onDrawComplete={handleDrawComplete} 
                  isDrawing={isDrawing}
                  setIsDrawing={setIsDrawing}
                />
              ) : (
                <div className="flex flex-col items-center gap-4">
                  <ScratchCardView prizes={selectedProject.prizes} onWin={handleDrawComplete} />
                </div>
              )}

              {/* Tips Area removed */}
            </div>
          ) : (
            <div className="text-center space-y-4">
              <p className="text-xl font-bold text-slate-400">请先在左侧新建抽奖项目喵~</p>
            </div>
          )}
        </div>

        {/* Footer Status Bar */}
        <footer className="h-8 bg-white/50 backdrop-blur-md px-4 flex items-center justify-between text-[10px] font-bold text-slate-400 shrink-0">
          <div className="flex items-center gap-2">
            <span className="w-1.5 h-1.5 bg-green-400 rounded-full animate-pulse" />
            小猫愉快地玩耍中...
          </div>
          <div>Meow v1.0</div>
        </footer>

        {/* Prize Editor Drawer */}
        <AnimatePresence>
          {showPrizeEditor && selectedProject && (
            <motion.div 
              initial={{ x: '100%' }}
              animate={{ x: 0 }}
              exit={{ x: '100%' }}
              className="absolute inset-y-0 right-0 w-80 lg:w-96 bg-white shadow-2xl z-40 border-l border-brand-light/30 flex flex-col"
            >
              <div className="p-6 border-b border-brand-light/30 flex items-center justify-between">
                <h2 className="font-black text-brand-orange text-lg">奖池编辑</h2>
                <button onClick={() => setShowPrizeEditor(false)} className="p-1 hover:bg-brand-cream rounded-full"><X /></button>
              </div>
              <div className="flex-1 overflow-y-auto p-4 space-y-4">
                <div className="space-y-1">
                  <label className="text-[10px] font-bold text-slate-400 uppercase">项目名称</label>
                  <input 
                    value={selectedProject.name}
                    onChange={(e) => {
                      const newProjects = projects.map(p => p.id === selectedProjectId ? { ...p, name: e.target.value } : p);
                      setProjects(newProjects);
                    }}
                    className="w-full bg-brand-cream/50 p-3 rounded-xl border-2 border-transparent focus:border-brand-orange outline-none transition-all font-bold"
                  />
                </div>

                <div className="space-y-3">
                  <div className="flex items-center justify-between px-2">
                    <label className="text-[10px] font-bold text-slate-400 uppercase">奖项</label>
                    <div className="flex gap-2">
                      <button 
                        onClick={handleAverageWeights}
                        className="text-[10px] text-brand-orange bg-brand-orange/10 px-2 py-1 rounded-full font-bold hover:bg-brand-orange/20"
                      >
                        ⚖️ 平摊权重
                      </button>
                      <button 
                        onClick={() => {
                          const newPrize: Prize = {
                            id: Date.now().toString(),
                            name: '新奖品',
                            count: 1,
                            weight: 10,
                            iconType: 'fish'
                          };
                          handleUpdatePrizes([...selectedProject.prizes, newPrize]);
                        }}
                        className="text-xs text-brand-orange font-bold flex items-center gap-1"
                      >
                        <Plus className="w-3 h-3" /> 添加
                      </button>
                    </div>
                  </div>
                  
                  {selectedProject.prizes.map((prize, idx) => (
                    <div key={prize.id} className="p-3 bg-brand-cream/30 rounded-2xl space-y-2 border border-brand-light/10">
                      <div className="flex items-center gap-2">
                        <select 
                          value={prize.iconType}
                          onChange={(e) => {
                            const newPrizes = [...selectedProject.prizes];
                            newPrizes[idx].iconType = e.target.value as any;
                            handleUpdatePrizes(newPrizes);
                          }}
                          className="bg-white rounded p-1 text-xs"
                        >
                          {['fish', 'bell', 'mint', 'can', 'mouse', 'yarn'].map(t => (
                            <option key={t} value={t}>{t}</option>
                          ))}
                        </select>
                        <input 
                          value={prize.name}
                          onChange={(e) => {
                            const newPrizes = [...selectedProject.prizes];
                            newPrizes[idx].name = e.target.value;
                            handleUpdatePrizes(newPrizes);
                          }}
                          className="flex-1 bg-white p-1.5 rounded text-xs font-bold outline-none"
                        />
                        <button onClick={() => handleUpdatePrizes(selectedProject.prizes.filter(p => p.id !== prize.id))} className="text-red-400 p-1 hover:bg-white rounded transition-colors"><Trash2 className="w-4 h-4" /></button>
                      </div>
                      <div className="grid grid-cols-2 gap-2">
                        <div className="flex flex-col">
                          <span className="text-[8px] font-bold opacity-40">数量</span>
                          <input 
                            type="number" 
                            value={prize.count}
                            onChange={(e) => {
                              const newPrizes = [...selectedProject.prizes];
                              newPrizes[idx].count = parseInt(e.target.value) || 0;
                              handleUpdatePrizes(newPrizes);
                            }}
                            className="bg-white p-1.5 rounded text-xs" 
                          />
                        </div>
                        <div className="flex flex-col">
                          <span className="text-[8px] font-bold opacity-40">权重</span>
                          <input 
                            type="number" 
                            value={prize.weight}
                            onChange={(e) => {
                              const newPrizes = [...selectedProject.prizes];
                              newPrizes[idx].weight = parseInt(e.target.value) || 0;
                              handleUpdatePrizes(newPrizes);
                            }}
                            className="bg-white p-1.5 rounded text-xs" 
                          />
                        </div>
                      </div>
                    </div>
                  ))}

                  <div className="pt-4 border-t border-brand-light/20 mt-4">
                    <label className="text-[10px] font-bold text-slate-400 uppercase">⚡ 批量导入奖品 (每行一个)</label>
                    <textarea 
                      value={bulkInput}
                      onChange={(e) => setBulkInput(e.target.value)}
                      placeholder="大鱼干&#10;猫罐头&#10;毛线球..."
                      className="w-full h-32 bg-brand-cream/50 p-3 rounded-xl border-2 border-transparent focus:border-brand-orange outline-none transition-all font-bold text-xs mt-2 resize-none"
                    />
                    <button 
                      onClick={handleBulkImport}
                      className="w-full mt-2 bg-brand-orange text-white py-2 rounded-xl font-bold text-xs hover:bg-brand-accent transition-colors shadow-sm"
                    >
                      确定并导入喵~
                    </button>
                  </div>

                  <div className="pt-6 border-t border-brand-light/20 mt-6 bg-brand-cream/20 p-4 rounded-2xl">
                    <h3 className="text-xs font-black text-brand-orange mb-2 flex items-center gap-1">
                      <Settings className="w-3 h-3" /> 如何生成 Windows EXE？
                    </h3>
                    <ul className="text-[10px] space-y-1 text-slate-500 font-bold leading-relaxed">
                      <li>1. 点击顶部菜单的 <span className="text-brand-orange">Export</span> 下载 ZIP 代码包</li>
                      <li>2. 解压并在文件夹内打开终端/命令行</li>
                      <li>3. 运行 <span className="text-brand-orange">npm install</span> 安装环境</li>
                      <li>4. 运行 <span className="text-brand-orange">npm run dist</span> 即可在 <span className="text-brand-orange">release</span> 文件夹生成 EXE</li>
                      <li>5. 注意：本地电脑需要安装 <span className="text-brand-orange">Node.js</span> 环境喵~</li>
                    </ul>
                  </div>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* History Window */}
        <AnimatePresence>
          {isHistoryDrawerOpen && (
            <motion.div 
              initial={{ x: '100%' }}
              animate={{ x: 0 }}
              exit={{ x: '100%' }}
              className="absolute inset-y-0 right-0 w-80 lg:w-96 bg-white shadow-2xl z-40 border-l border-brand-light/30 flex flex-col"
            >
              <div className="p-6 border-b border-brand-light/30 flex items-center justify-between">
                <h2 className="font-black text-brand-orange text-lg">中奖历史喵~</h2>
                <div className="flex items-center gap-2">
                  <button 
                    onClick={clearHistory}
                    className="p-2 text-slate-400 hover:text-red-500 transition-colors"
                    title="清空记录"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                  <button onClick={() => setIsHistoryDrawerOpen(false)} className="p-2 hover:bg-brand-cream rounded-full"><X /></button>
                </div>
              </div>
              <div className="flex-1 overflow-y-auto p-4 space-y-2">
                {history
                  .filter(h => h.projectId === selectedProjectId)
                  .map(record => (
                  <div key={record.id} className="p-3 bg-brand-cream/30 rounded-xl border-l-4 border-brand-orange flex items-center justify-between">
                    <span className="font-bold text-sm">{record.prizeName}</span>
                    <span className="text-[10px] text-slate-400">{new Date(record.timestamp).toLocaleTimeString()}</span>
                  </div>
                ))}
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        <ResultDialog prize={winningPrize} onClose={() => setWinningPrize(null)} />
      </main>
    </div>
  );
}
