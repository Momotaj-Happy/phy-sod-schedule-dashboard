import React, { useState, useMemo, useEffect } from 'react';
import data from './data.json';

// --- Utility Constants & Functions ---
const DAY_MAP = { 'Sunday': 0, 'Monday': 1, 'Tuesday': 2, 'Wednesday': 3, 'Thursday': 4, 'Friday': 5, 'Saturday': 6 };
const DAYS = ['Sunday', 'Monday', 'Tuesday', 'Wednesday'];
const TIME_SLOTS = ["8:00 - 9:30", "9:40 - 11:10", "11:20 - 12:50", "13:00 - 14:30", "14:40 - 16:10", "16:20 - 17:50"];

const parseTime = (timeStr) => {
  try {
    const [start, end] = timeStr.split(' - ');
    const [sh, sm] = start.split(':').map(Number);
    const [eh, em] = end.split(':').map(Number);
    return { startMins: sh * 60 + sm, endMins: eh * 60 + em };
  } catch (e) {
    return { startMins: 0, endMins: 0 };
  }
};

export default function App() {
  const [activeTab, setActiveTab] = useState('dashboard');
  const [selectedSod, setSelectedSod] = useState('All');
  
  // PROXY STATE: Maps dutyId -> { originalSodName: proxySodName }
  const [proxyData, setProxyData] = useState({});

  const uniqueSods = useMemo(() => {
    const sods = new Set();
    data.dutySchedule.forEach(item => {
      if (item.sods && item.sods !== "N/A") {
        item.sods.split(',').forEach(s => sods.add(s.trim()));
      }
    });
    return Array.from(sods).sort();
  }, []);

  return (
    <div className="min-h-screen bg-slate-50 text-slate-800 font-sans flex flex-col md:flex-row selection:bg-indigo-100 selection:text-indigo-900">
      
      {/* Navigation (Sticky on Mobile) */}
      <nav className="bg-slate-900 text-white w-full md:w-72 flex-shrink-0 shadow-xl z-30 sticky top-0 md:relative md:min-h-screen flex flex-col transition-all duration-300">
        {/* Header */}
        <div className="p-4 md:p-6 bg-slate-950 flex justify-between items-center md:items-start md:flex-col border-b border-slate-800/50">
          <div>
            <h1 className="text-xl md:text-2xl font-bold tracking-tight text-white flex items-center gap-2">
              <svg className="w-6 h-6 md:w-7 md:h-7 text-indigo-400 drop-shadow-sm" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z"></path></svg>
              DutySync
            </h1>
            <p className="text-indigo-200/70 text-[10px] md:text-xs mt-1.5 uppercase tracking-widest font-bold">IUB Physics Dept.</p>
          </div>
          
          {/* Mobile Identity Selector */}
          <div className="block md:hidden w-36 sm:w-48">
            <select 
              value={selectedSod} 
              onChange={(e) => setSelectedSod(e.target.value)}
              className="w-full bg-slate-800 border border-slate-700 text-white text-xs sm:text-sm rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 p-2 shadow-inner transition-colors"
            >
              <option value="All">Admin View</option>
              {uniqueSods.map(sod => <option key={sod} value={sod}>{sod}</option>)}
            </select>
          </div>
        </div>
        
        {/* Desktop Identity Selector */}
        <div className="hidden md:block px-6 py-5 border-b border-slate-800 bg-slate-900/50">
          <label className="text-[11px] text-slate-400 uppercase font-bold tracking-widest mb-2.5 block">Viewing As</label>
          <select 
            value={selectedSod} 
            onChange={(e) => setSelectedSod(e.target.value)}
            className="w-full bg-slate-800/80 border border-slate-700 text-slate-100 text-sm rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 block p-2.5 shadow-sm transition-all hover:bg-slate-800 cursor-pointer"
          >
            <option value="All">All Personnel (Admin View)</option>
            {uniqueSods.map(sod => <option key={sod} value={sod}>{sod}</option>)}
          </select>
        </div>

        {/* Tab Buttons */}
        <div className="flex flex-row md:flex-col overflow-x-auto md:overflow-visible flex-1 p-2 md:p-4 gap-1.5 hide-scrollbar snap-x snap-mandatory bg-slate-900 border-b border-slate-800 md:border-none">
          <NavButton id="dashboard" icon="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6" label="Duty List View" active={activeTab} set={setActiveTab} />
          <NavButton id="overlay" icon="M9 17V7m0 10a2 2 0 01-2 2H5a2 2 0 01-2-2V7a2 2 0 012-2h2a2 2 0 012 2m0 10a2 2 0 002 2h2a2 2 0 002-2M9 7a2 2 0 012-2h2a2 2 0 012 2m0 10V7m0 10a2 2 0 002 2h2a2 2 0 002-2V7a2 2 0 00-2-2h-2a2 2 0 00-2 2" label="My Timetable" active={activeTab} set={setActiveTab} />
          <NavButton id="grid" icon="M4 6a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2V6zM14 6a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2V6zM4 16a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2v-2zM14 16a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2v-2z" label="Master Grid" active={activeTab} set={setActiveTab} />
          <NavButton id="sods" icon="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197M13 7a4 4 0 11-8 0 4 4 0 018 0z" label="Directory" active={activeTab} set={setActiveTab} />
        </div>
      </nav>

      {/* Main Content Area */}
      <main className="flex-1 p-4 sm:p-6 md:p-8 overflow-y-auto w-full max-w-full relative bg-slate-50">
        <div className="mx-auto animate-fade-in-up">
          {activeTab === 'dashboard' && <SmartDashboard selectedSod={selectedSod} allSods={uniqueSods} proxyData={proxyData} setProxyData={setProxyData} />}
          {activeTab === 'overlay' && <PersonalOverlayGrid selectedSod={selectedSod} proxyData={proxyData} />}
          {activeTab === 'grid' && <FullRoutineGrid />}
          {activeTab === 'sods' && <DirectoryView title="Personnel Directory" data={data.sodDetails || []} />}
        </div>
      </main>

      {/* Helper CSS */}
      <style dangerouslySetInnerHTML={{__html: `
        .hide-scrollbar::-webkit-scrollbar { display: none; }
        .hide-scrollbar { -ms-overflow-style: none; scrollbar-width: none; }
        @keyframes fadeInUp {
          from { opacity: 0; transform: translateY(8px); }
          to { opacity: 1; transform: translateY(0); }
        }
        .animate-fade-in-up {
          animation: fadeInUp 0.3s ease-out forwards;
        }
      `}} />
    </div>
  );
}

function NavButton({ id, icon, label, active, set }) {
  const isActive = active === id;
  return (
    <button
      onClick={() => set(id)}
      className={`snap-center flex items-center justify-center md:justify-start gap-2.5 px-4 py-2.5 md:py-3.5 rounded-lg text-sm font-medium transition-all duration-200 active:scale-[0.98] whitespace-nowrap flex-shrink-0 md:w-full md:text-left outline-none focus-visible:ring-2 focus-visible:ring-indigo-400 focus-visible:ring-offset-2 focus-visible:ring-offset-slate-900 ${
        isActive 
          ? 'bg-indigo-600 text-white shadow-lg shadow-indigo-900/20' 
          : 'text-slate-400 hover:bg-slate-800 hover:text-slate-100'
      }`}
    >
      <svg className={`w-4 h-4 md:w-5 md:h-5 transition-colors duration-200 ${isActive ? 'text-indigo-100' : 'text-slate-500 group-hover:text-slate-300'}`} fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d={icon}></path>
      </svg>
      {label}
    </button>
  );
}

// --- 1. Personal Overlay Grid ---
function PersonalOverlayGrid({ selectedSod, proxyData }) {
  if (selectedSod === 'All') {
    return (
      <div className="flex flex-col items-center justify-center h-[60vh] bg-white rounded-2xl shadow-sm border border-slate-200 p-8 text-center max-w-2xl mx-auto">
        <div className="bg-slate-50 p-6 rounded-full mb-6">
          <svg className="w-16 h-16 text-indigo-300" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z"></path><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z"></path></svg>
        </div>
        <h2 className="text-2xl font-bold text-slate-800 mb-2">Select a Profile</h2>
        <p className="text-slate-500 max-w-sm leading-relaxed">To view your personalized schedule overlay, please select your name from the dropdown in the sidebar.</p>
      </div>
    );
  }

  const myDuties = data.dutySchedule.filter(item => {
    const dutyId = `${item.day}-${item.time}-${item.room}`;
    const originalSodsList = item.sods !== "N/A" ? item.sods.split(',').map(s => s.trim()) : [];
    const itemProxies = proxyData[dutyId] || {};
    const activeSodsList = originalSodsList.map(s => itemProxies[s] ? itemProxies[s] : s);
    return activeSodsList.includes(selectedSod);
  });

  const myClasses = (data.sodClasses || []).filter(c => c.sodName === selectedSod);

  return (
    <div className="max-w-7xl mx-auto space-y-4 md:space-y-6">
      <div className="bg-white p-5 md:p-6 rounded-2xl shadow-sm border border-slate-200">
        <h2 className="text-xl md:text-2xl font-bold text-slate-800 tracking-tight">{selectedSod}'s Timetable Overlay</h2>
        <p className="text-slate-500 text-sm mt-1.5">A consolidated view of your own academic classes and your assigned department duties.</p>
        
        <div className="flex flex-wrap gap-5 mt-6 pt-5 border-t border-slate-100">
          <div className="flex items-center gap-2.5"><div className="w-3 h-3 rounded-full bg-orange-400 shadow-[0_0_0_4px_#ffedd5]"></div><span className="text-sm text-slate-700 font-medium">My Classes</span></div>
          <div className="flex items-center gap-2.5"><div className="w-3 h-3 rounded-full bg-indigo-500 shadow-[0_0_0_4px_#e0e7ff]"></div><span className="text-sm text-slate-700 font-medium">Assigned Duty</span></div>
          <div className="flex items-center gap-2.5"><div className="w-3 h-3 rounded-full bg-red-500 shadow-[0_0_0_4px_#fee2e2]"></div><span className="text-sm text-slate-700 font-medium">Conflict</span></div>
        </div>
      </div>

      <div className="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden relative z-0">
        <div className="overflow-x-auto hide-scrollbar">
          <table className="min-w-max divide-y divide-slate-200 text-sm w-full">
            <thead className="bg-slate-50">
              <tr>
                <th className="px-4 py-3.5 text-left font-bold text-slate-600 border-r border-slate-200 w-24 sticky left-0 z-20 bg-slate-50 uppercase tracking-wider text-[11px] shadow-[1px_0_0_0_#e2e8f0]">Day</th>
                {TIME_SLOTS.map(time => (
                  <th key={time} className="px-4 py-3.5 text-center font-bold text-slate-600 w-[200px] border-r border-slate-200 text-[11px] tracking-wide">
                    {time}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200">
              {DAYS.map(day => (
                <tr key={day} className="group hover:bg-slate-50/50 transition-colors duration-150">
                  <td className="px-4 py-4 font-bold text-slate-800 bg-white border-r border-slate-200 align-top sticky left-0 z-10 shadow-[1px_0_0_0_#e2e8f0] group-hover:bg-slate-50/90 transition-colors">
                    {day}
                  </td>
                  {TIME_SLOTS.map(time => {
                    const dutiesThisSlot = myDuties.filter(d => d.day === day && (d.time.includes(time.split(' - ')[0]) || time.includes(d.time.split(' - ')[0])));
                    const classesThisSlot = myClasses.filter(c => c.day === day && (c.time.includes(time.split(' - ')[0]) || time.includes(c.time.split(' - ')[0])));
                    
                    const hasDuty = dutiesThisSlot.length > 0;
                    const hasClass = classesThisSlot.length > 0;
                    const isConflict = hasDuty && hasClass;

                    return (
                      <td key={time} className={`px-2.5 py-2.5 border-r border-slate-200 align-top min-w-[200px] transition-colors duration-200 ${isConflict ? 'bg-red-50/40' : 'bg-transparent'}`}>
                        <div className="space-y-2.5">
                          {hasClass && classesThisSlot.map((c, idx) => (
                            <div key={`class-${idx}`} className={`p-3 rounded-xl shadow-sm border transition-all hover:-translate-y-0.5 hover:shadow-md ${isConflict ? 'bg-white border-red-300 ring-1 ring-red-100' : 'bg-white border-orange-200 ring-1 ring-orange-50'}`}>
                              <div className="flex justify-between items-start mb-1.5">
                                <span className={`text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-md ${isConflict ? 'bg-red-100 text-red-700' : 'bg-orange-100 text-orange-700'}`}>My Class</span>
                              </div>
                              <div className={`font-bold text-sm ${isConflict ? 'text-red-900' : 'text-slate-800'}`}>{c.course} <span className="font-normal text-slate-500 text-xs">({c.section})</span></div>
                              <div className={`text-[11px] mt-1.5 font-medium flex items-center gap-1 ${isConflict ? 'text-red-600' : 'text-slate-500'}`}>
                                <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z"></path><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 11a3 3 0 11-6 0 3 3 0 016 0z"></path></svg>
                                {c.room}
                              </div>
                            </div>
                          ))}

                          {hasDuty && dutiesThisSlot.map((d, idx) => (
                            <div key={`duty-${idx}`} className={`p-3 rounded-xl shadow-sm border transition-all hover:-translate-y-0.5 hover:shadow-md ${isConflict ? 'bg-white border-red-300 ring-1 ring-red-100' : 'bg-white border-indigo-200 ring-1 ring-indigo-50'}`}>
                              <div className="flex justify-between items-start mb-1.5">
                                <span className={`text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-md ${isConflict ? 'bg-red-100 text-red-700' : 'bg-indigo-100 text-indigo-700'}`}>Duty</span>
                              </div>
                              <div className={`font-bold text-sm ${isConflict ? 'text-red-900' : 'text-slate-800'}`}>{d.course} <span className="font-normal text-slate-500 text-xs">({d.section})</span></div>
                              <div className={`text-[11px] mt-1.5 font-medium flex items-center gap-1 ${isConflict ? 'text-red-600' : 'text-slate-500'}`}>
                                 <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4"></path></svg>
                                {d.room}
                              </div>
                            </div>
                          ))}

                          {(!hasDuty && !hasClass) && (
                            <div className="h-full w-full min-h-[80px] flex items-center justify-center text-slate-300/70 text-[11px] font-medium tracking-wide">Free</div>
                          )}
                        </div>
                      </td>
                    );
                  })}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

// --- 2. Smart Dashboard ---
function SmartDashboard({ selectedSod, allSods, proxyData, setProxyData }) {
  const [viewMode, setViewMode] = useState('daily');
  const [selectedDay, setSelectedDay] = useState(() => {
    const today = new Date().getDay();
    const dayName = Object.keys(DAY_MAP).find(key => DAY_MAP[key] === today);
    return DAYS.includes(dayName) ? dayName : 'Sunday';
  });
  const [currentTime, setCurrentTime] = useState(new Date());
  const [activeProxyEdit, setActiveProxyEdit] = useState(null); 

  useEffect(() => {
    const timer = setInterval(() => setCurrentTime(new Date()), 60000);
    return () => clearInterval(timer);
  }, []);

  const handleAssignProxy = (dutyId, originalSod, proxySod) => {
    setProxyData(prev => {
      const updated = { ...prev };
      if (!updated[dutyId]) updated[dutyId] = {};
      if (proxySod === "") delete updated[dutyId][originalSod];
      else updated[dutyId][originalSod] = proxySod;
      return updated;
    });
    setActiveProxyEdit(null);
  };

  const processedSchedule = useMemo(() => {
    return data.dutySchedule.map(item => {
      const dutyId = `${item.day}-${item.time}-${item.room}`;
      const originalSodsList = item.sods !== "N/A" ? item.sods.split(',').map(s => s.trim()) : [];
      const itemProxies = proxyData[dutyId] || {};

      const activeSodsList = originalSodsList.map(s => {
        if (itemProxies[s]) return { original: s, active: itemProxies[s], isProxy: true };
        return { original: s, active: s, isProxy: false };
      });

      let isRelevantToMe = false;
      if (selectedSod === 'All') {
        isRelevantToMe = true;
      } else {
        const originallyAssignedNotProxied = originalSodsList.includes(selectedSod) && itemProxies[selectedSod] === undefined;
        const actingAsProxy = Object.values(itemProxies).includes(selectedSod);
        isRelevantToMe = originallyAssignedNotProxied || actingAsProxy || originalSodsList.includes(selectedSod);
      }

      return { ...item, dutyId, activeSodsList, originalSodsList, itemProxies, isRelevantToMe };
    }).filter(item => item.isRelevantToMe);
  }, [selectedSod, proxyData, data.dutySchedule]);

  const displaySchedule = useMemo(() => {
    if (viewMode === 'daily') {
      return processedSchedule.filter(item => item.day === selectedDay).sort((a, b) => parseTime(a.time).startMins - parseTime(b.time).startMins);
    }
    return processedSchedule.sort((a, b) => {
      if (DAY_MAP[a.day] !== DAY_MAP[b.day]) return DAY_MAP[a.day] - DAY_MAP[b.day];
      return parseTime(a.time).startMins - parseTime(b.time).startMins;
    });
  }, [processedSchedule, viewMode, selectedDay]);

  return (
    <div className="max-w-5xl mx-auto space-y-4 md:space-y-6">
      <div className="flex flex-col mb-2 md:mb-4">
        <h2 className="text-2xl md:text-3xl font-bold text-slate-800 tracking-tight">
          {selectedSod === 'All' ? 'Department Duty List' : `${selectedSod}'s Tasks`}
        </h2>
      </div>

      <div className="bg-white rounded-2xl shadow-sm border border-slate-200 p-4 md:p-6">
        <div className="flex flex-col lg:flex-row justify-between items-start lg:items-center mb-6 gap-4 border-b border-slate-100 pb-5">
          
          {/* Segmented Control */}
          <div className="bg-slate-100/80 p-1 rounded-xl inline-flex w-full lg:w-auto shadow-inner border border-slate-200/60">
            <button onClick={() => setViewMode('daily')} className={`flex-1 px-5 py-2 rounded-lg text-xs md:text-sm font-semibold transition-all duration-200 ${viewMode === 'daily' ? 'bg-white shadow text-indigo-700' : 'text-slate-500 hover:text-slate-700 hover:bg-slate-200/50'}`}>Daily</button>
            <button onClick={() => setViewMode('weekly')} className={`flex-1 px-5 py-2 rounded-lg text-xs md:text-sm font-semibold transition-all duration-200 ${viewMode === 'weekly' ? 'bg-white shadow text-indigo-700' : 'text-slate-500 hover:text-slate-700 hover:bg-slate-200/50'}`}>Weekly</button>
          </div>

          {viewMode === 'daily' && (
            <div className="flex space-x-2 overflow-x-auto w-full lg:w-auto hide-scrollbar pb-1 snap-x">
              {DAYS.map(day => (
                <button
                  key={day}
                  onClick={() => setSelectedDay(day)}
                  className={`snap-center flex-1 lg:flex-none px-4 py-2 rounded-full text-xs sm:text-sm font-medium whitespace-nowrap transition-all duration-200 text-center border ${selectedDay === day ? 'bg-slate-800 text-white border-slate-800 shadow-md' : 'bg-white border-slate-200 text-slate-600 hover:bg-slate-50 hover:border-slate-300'}`}
                >
                  {day}
                </button>
              ))}
            </div>
          )}
        </div>

        {displaySchedule.length === 0 ? (
          <div className="text-center py-16 flex flex-col items-center justify-center">
            <svg className="w-12 h-12 text-slate-200 mb-3" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2"></path></svg>
            <p className="text-slate-500 text-sm font-medium">Clear Schedule. No duties assigned for this view.</p>
          </div>
        ) : (
          <div className="space-y-4">
            {displaySchedule.map((item, idx) => {
              const showDayHeader = viewMode === 'weekly' && (idx === 0 || displaySchedule[idx - 1].day !== item.day);
              const hasProxiedOut = selectedSod !== 'All' && item.itemProxies[selectedSod];
              const isCovering = selectedSod !== 'All' && Object.values(item.itemProxies).includes(selectedSod);

              return (
                <React.Fragment key={item.dutyId}>
                  {showDayHeader && (
                    <div className="mt-8 mb-3 first:mt-0 flex items-center">
                      <h3 className="text-sm font-bold text-slate-800 uppercase tracking-widest">{item.day}</h3>
                      <div className="h-px bg-slate-200 flex-1 ml-4"></div>
                    </div>
                  )}
                  
                  <div className={`flex flex-col sm:flex-row gap-0 group relative rounded-xl transition-all duration-200 border overflow-hidden ${hasProxiedOut ? 'bg-slate-50/50 border-slate-200 opacity-60' : isCovering ? 'bg-indigo-50 border-indigo-200 shadow-sm' : 'bg-white border-slate-200 hover:border-indigo-300 hover:shadow-md'}`}>
                    {/* Time & Room Badge Section */}
                    <div className="sm:w-40 flex flex-row sm:flex-col items-center sm:items-start justify-between sm:justify-center p-4 border-b sm:border-b-0 sm:border-r border-slate-100 bg-slate-50/80">
                      <span className="text-sm md:text-base font-bold text-slate-800">{item.time}</span>
                      <span className="text-[11px] mt-0 sm:mt-2 px-2.5 py-1 rounded-md font-semibold bg-white border border-slate-200 text-slate-600 flex items-center gap-1 shadow-sm">
                        <svg className="w-3 h-3 text-slate-400" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z"></path><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 11a3 3 0 11-6 0 3 3 0 016 0z"></path></svg>
                        {item.room}
                      </span>
                    </div>

                    {/* Details Section */}
                    <div className="flex-1 p-4 md:p-5">
                      <div className="flex flex-col sm:flex-row sm:justify-between sm:items-start gap-3">
                        <div>
                          <h4 className="text-base md:text-lg font-bold text-slate-900 leading-tight">{item.course} <span className="text-xs md:text-sm font-medium text-slate-500 ml-1.5 bg-slate-100 px-1.5 py-0.5 rounded">Sec {item.section}</span></h4>
                          <p className="text-sm text-slate-600 mt-1.5 flex items-center gap-1.5">
                            <svg className="w-4 h-4 text-slate-400" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z"></path></svg>
                            {item.faculty}
                          </p>
                        </div>
                        
                        {/* Proxy Action */}
                        {selectedSod !== 'All' && item.originalSodsList.includes(selectedSod) && (
                          <div className="w-full sm:w-auto shrink-0 mt-2 sm:mt-0">
                            {activeProxyEdit === item.dutyId ? (
                               <select 
                                 onChange={(e) => handleAssignProxy(item.dutyId, selectedSod, e.target.value)}
                                 defaultValue={item.itemProxies[selectedSod] || ""}
                                 className="w-full sm:w-auto text-xs border border-indigo-300 bg-white rounded-md p-2 shadow-sm focus:ring-2 focus:ring-indigo-500 outline-none transition-shadow"
                               >
                                 <option value="">(No Proxy - I will attend)</option>
                                 {allSods.filter(s => s !== selectedSod).map(s => (
                                   <option key={s} value={s}>Proxy to: {s}</option>
                                 ))}
                               </select>
                            ) : (
                               <button 
                                 onClick={() => setActiveProxyEdit(item.dutyId)}
                                 className={`w-full sm:w-auto text-xs px-3.5 py-2 rounded-md font-semibold transition-all duration-200 border active:scale-95 ${hasProxiedOut ? 'bg-orange-50 text-orange-700 border-orange-200 hover:bg-orange-100' : 'bg-white text-slate-600 border-slate-200 hover:bg-slate-50 hover:border-slate-300 shadow-sm'}`}
                               >
                                 {hasProxiedOut ? 'Edit Proxy' : 'Assign Proxy'}
                               </button>
                            )}
                          </div>
                        )}
                      </div>
                      
                      <div className="mt-4 pt-3.5 border-t border-slate-100 flex flex-wrap gap-2 items-center">
                        <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mr-1">Assigned:</span>
                        {item.activeSodsList.map((sodObj, i) => {
                          const isMeActive = sodObj.active === selectedSod;
                          const isMeOriginal = sodObj.original === selectedSod;

                          if (sodObj.isProxy) {
                            return (
                              <span key={i} className={`text-[11px] px-2.5 py-1 rounded-full font-semibold flex items-center gap-1.5 transition-colors ${isMeActive ? 'bg-indigo-100 text-indigo-800 ring-1 ring-indigo-300' : isMeOriginal ? 'bg-slate-100 text-slate-400 line-through' : 'bg-orange-50 border border-orange-200 text-orange-800'}`}>
                                <svg className="w-3 h-3 opacity-70" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M8 7h12m0 0l-4-4m4 4l-4 4m0 6H4m0 0l4 4m-4-4l4-4"></path></svg>
                                {sodObj.active} <span className="font-normal opacity-70">(for {sodObj.original})</span>
                              </span>
                            );
                          }

                          return (
                            <span key={i} className={`text-[11px] px-2.5 py-1 rounded-full font-semibold transition-colors ${isMeActive ? 'bg-indigo-100 text-indigo-800 ring-1 ring-indigo-300 shadow-sm' : 'bg-slate-100 text-slate-600 border border-slate-200/60'}`}>
                              {sodObj.active}
                            </span>
                          );
                        })}
                      </div>
                    </div>
                  </div>
                </React.Fragment>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}

// --- 3. Master Routine Grid ---
function FullRoutineGrid() {
  return (
    <div className="max-w-7xl mx-auto space-y-4 md:space-y-6">
      <div className="bg-white p-5 md:p-6 rounded-2xl shadow-sm border border-slate-200">
        <h2 className="text-xl md:text-2xl font-bold text-slate-800 tracking-tight">Department Master Grid</h2>
        <p className="text-slate-500 text-sm mt-1.5 flex items-center gap-2">
           <svg className="w-4 h-4 text-slate-400" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M8 7h12m0 0l-4-4m4 4l-4 4m0 6H4m0 0l4 4m-4-4l4-4"></path></svg>
           Horizontal scroll to view all time slots.
        </p>
      </div>

      <div className="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden relative z-0">
        <div className="overflow-x-auto hide-scrollbar">
          <table className="min-w-max divide-y divide-slate-200 text-sm w-full">
            <thead className="bg-slate-50">
              <tr>
                <th className="px-4 py-3.5 text-left font-bold text-slate-600 border-r border-slate-200 w-24 sticky left-0 z-20 bg-slate-50 uppercase tracking-wider text-[11px] shadow-[1px_0_0_0_#e2e8f0]">Day</th>
                {TIME_SLOTS.map(time => (
                  <th key={time} className="px-4 py-3.5 text-center font-bold text-slate-600 w-[200px] border-r border-slate-200 text-[11px] tracking-wide">
                    {time}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200">
              {DAYS.map(day => (
                <tr key={day} className="group hover:bg-slate-50/50 transition-colors duration-150">
                  <td className="px-4 py-4 font-bold text-slate-800 bg-white border-r border-slate-200 align-top sticky left-0 z-10 shadow-[1px_0_0_0_#e2e8f0] group-hover:bg-slate-50/90 transition-colors">
                    {day}
                  </td>
                  {TIME_SLOTS.map(time => {
                    const classes = data.dutySchedule.filter(d => d.day === day && (d.time.includes(time.split(' - ')[0]) || time.includes(d.time.split(' - ')[0])));
                    return (
                      <td key={time} className="px-2.5 py-2.5 border-r border-slate-200 align-top bg-transparent min-w-[200px]">
                        {classes.length > 0 ? (
                          <div className="space-y-2.5">
                            {classes.map((c, idx) => (
                              <div key={idx} className="bg-white border border-indigo-100 rounded-xl p-3 shadow-sm hover:shadow-md hover:-translate-y-0.5 transition-all duration-200">
                                <div className="font-bold text-indigo-900 text-sm mb-1">{c.course} <span className="text-[11px] text-slate-500 font-normal ml-1">({c.section})</span></div>
                                <div className="flex justify-between items-center mb-2">
                                  <span className="text-[10px] font-bold bg-slate-100 text-slate-600 px-2 py-0.5 rounded-md border border-slate-200">{c.room}</span>
                                </div>
                                <div className="text-slate-500 text-xs leading-tight mb-2.5 truncate" title={c.faculty}>{c.faculty}</div>
                                <div className="text-[11px] font-medium text-slate-700 bg-slate-50 border border-slate-100 p-2 rounded-lg leading-tight">
                                  <span className="text-indigo-600 font-bold mr-1 block mb-0.5">Assigned:</span> {c.sods}
                                </div>
                              </div>
                            ))}
                          </div>
                        ) : (
                          <div className="h-full w-full min-h-[80px] flex items-center justify-center text-slate-300/70 text-[11px] font-medium tracking-wide">Free</div>
                        )}
                      </td>
                    );
                  })}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

// --- 4. Directory View ---
function DirectoryView({ title, data }) {
  const [search, setSearch] = useState('');
  
  const filtered = data.filter(item => 
    (item.name && item.name.toLowerCase().includes(search.toLowerCase())) ||
    (item.id && item.id.includes(search))
  );

  return (
    <div className="max-w-5xl mx-auto bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden">
      <div className="p-5 md:p-6 border-b border-slate-200 bg-slate-50/50 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
           <h3 className="text-xl md:text-2xl font-bold text-slate-800 tracking-tight">{title}</h3>
           <p className="text-xs text-slate-500 mt-1">Quickly find contact information for your peers.</p>
        </div>
        <div className="relative w-full sm:w-80">
          <input 
            type="text" 
            placeholder="Search by name or ID..." 
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full pl-10 pr-4 py-2.5 bg-white border border-slate-300 rounded-xl text-sm focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 shadow-sm transition-shadow outline-none"
          />
          <svg className="w-5 h-5 text-slate-400 absolute left-3.5 top-2.5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"></path></svg>
        </div>
      </div>
      <div className="overflow-x-auto hide-scrollbar">
        <table className="min-w-full divide-y divide-slate-200">
          <thead className="bg-slate-50">
            <tr>
              <th className="px-5 md:px-6 py-4 text-left text-[11px] font-bold text-slate-500 uppercase tracking-widest w-1/2">Personnel Info</th>
              <th className="px-5 md:px-6 py-4 text-left text-[11px] font-bold text-slate-500 uppercase tracking-widest w-1/2">Contact Details</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 bg-white">
            {filtered.length === 0 ? (
               <tr>
                 <td colSpan="2" className="px-6 py-12 text-center text-slate-500 text-sm font-medium">No personnel found matching "{search}".</td>
               </tr>
            ) : (
               filtered.map((person, index) => (
                <tr key={index} className="hover:bg-slate-50/80 transition-colors duration-150">
                  <td className="px-5 md:px-6 py-4 whitespace-nowrap">
                    <div className="font-bold text-slate-800 text-sm md:text-base">{person.name}</div>
                    {person.id && <div className="text-[11px] font-medium text-slate-500 mt-1.5 bg-slate-100 border border-slate-200 inline-block px-2 py-0.5 rounded-md tracking-wide">ID: {person.id}</div>}
                  </td>
                  <td className="px-5 md:px-6 py-4 whitespace-nowrap text-xs md:text-sm text-slate-600">
                    <div className="space-y-2.5">
                      {person.phone && (
                        <div className="flex items-center gap-2.5 group">
                          <div className="bg-indigo-50 p-1.5 rounded-lg text-indigo-600 group-hover:bg-indigo-100 transition-colors"><svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z" /></svg></div>
                          <a href={`tel:${person.phone}`} className="hover:text-indigo-600 font-medium transition-colors">{person.phone}</a>
                        </div>
                      )}
                      {person.email && (
                        <div className="flex items-center gap-2.5 group">
                          <div className="bg-orange-50 p-1.5 rounded-lg text-orange-600 group-hover:bg-orange-100 transition-colors"><svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" /></svg></div>
                          <a href={`mailto:${person.email}`} className="hover:text-orange-600 font-medium transition-colors">{person.email}</a>
                        </div>
                      )}
                      {(!person.phone && !person.email) && (
                         <span className="text-slate-400 italic text-xs">No contact details provided</span>
                      )}
                    </div>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}