import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { getRoadmap } from '@/lib/learningStorage';

export default function Schedule() {
  const navigate = useNavigate();
  const [roadmap, setRoadmap] = useState(null);
  const [selectedCourse, setSelectedCourse] = useState('');
  const [unitsPerDay, setUnitsPerDay] = useState(2);
  const [timeSlot, setTimeSlot] = useState('09:00');
  const [excludedDays, setExcludedDays] = useState([0, 6]); // Default exclude Sun(0) and Sat(6)
  const [generatedSchedule, setGeneratedSchedule] = useState(null);

  const weekDays = [
    { label: 'Sun', value: 0 },
    { label: 'Mon', value: 1 },
    { label: 'Tue', value: 2 },
    { label: 'Wed', value: 3 },
    { label: 'Thu', value: 4 },
    { label: 'Fri', value: 5 },
    { label: 'Sat', value: 6 }
  ];

  useEffect(() => {
    async function loadData() {
      try {
        const data = await getRoadmap();
        if (data && data.course_title) {
          setRoadmap(data);
          setSelectedCourse(data.course_title);
        }
      } catch (error) {
        console.error("Failed to load roadmap:", error);
      }
    }
    loadData();
  }, []);

  const totalUnits = roadmap 
    ? roadmap.modules?.reduce((acc, mod) => acc + (mod.topics?.length || 0), 0) || 0 
    : 0;

  const toggleExcludedDay = (dayValue) => {
    setExcludedDays(prev => 
      prev.includes(dayValue) 
        ? prev.filter(d => d !== dayValue)
        : [...prev, dayValue]
    );
  };

  const handleGenerateSchedule = () => {
    if (!roadmap || !roadmap.modules) return;

    // Flatten topics to a single array
    const allTopics = [];
    roadmap.modules.forEach(mod => {
      mod.topics?.forEach(topic => {
        allTopics.push({
          moduleTitle: mod.module_title,
          topicTitle: topic.title || topic.topic_title || topic.name
        });
      });
    });

    const schedule = [];
    let currentDate = new Date();
    // Start from tomorrow
    currentDate.setDate(currentDate.getDate() + 1);
    
    let topicIndex = 0;

    while (topicIndex < allTopics.length) {
      // Check if current day is excluded
      if (excludedDays.includes(currentDate.getDay())) {
        currentDate.setDate(currentDate.getDate() + 1);
        continue;
      }

      // Assign units for this day
      const dayUnits = [];
      for (let i = 0; i < unitsPerDay && topicIndex < allTopics.length; i++) {
        dayUnits.push(allTopics[topicIndex]);
        topicIndex++;
      }

      if (dayUnits.length > 0) {
        schedule.push({
          date: new Date(currentDate),
          topics: dayUnits
        });
      }

      // Move to next day
      currentDate.setDate(currentDate.getDate() + 1);
    }

    setGeneratedSchedule(schedule);
  };

  const handleAddToCalendar = () => {
    if (!generatedSchedule || generatedSchedule.length === 0) return;
    
    const [hours, minutes] = timeSlot.split(':');

    const startDate = new Date(generatedSchedule[0].date);
    startDate.setHours(parseInt(hours, 10), parseInt(minutes, 10), 0);

    const endDate = new Date(startDate);
    // Assume 1 unit ~= 1 hour of Google Calendar blocking
    endDate.setHours(startDate.getHours() + unitsPerDay);
    
    const formatDate = (d) => d.toISOString().replace(/-|:|\.\d\d\d/g, '');
    
    const text = encodeURIComponent(`Learning: ${selectedCourse}`);
    const details = encodeURIComponent(`Self-study plan for ${selectedCourse}. Pace: ${unitsPerDay} units/day.`);
    const dates = `${formatDate(startDate)}/${formatDate(endDate)}`;
    
    const lastDayEvent = new Date(generatedSchedule[generatedSchedule.length - 1].date);
    lastDayEvent.setHours(23, 59, 59);

    const dayMap = ['SU', 'MO', 'TU', 'WE', 'TH', 'FR', 'SA'];
    const includedDays = [0, 1, 2, 3, 4, 5, 6].filter(d => !excludedDays.includes(d));
    const byDayStr = includedDays.map(d => dayMap[d]).join(',');

    // FREQ=WEEKLY is required by standard iCalendar properties when combining with BYDAY 
    const recurRule = `RRULE:FREQ=WEEKLY;UNTIL=${formatDate(lastDayEvent)};BYDAY=${byDayStr}`;
    
    const url = `https://calendar.google.com/calendar/render?action=TEMPLATE&text=${text}&details=${details}&dates=${dates}&recur=${recurRule}`;
    window.open(url, '_blank');
  };

  const formatTime12Hour = (time24) => {
    if (!time24) return '';
    const [h, m] = time24.split(':');
    const hh = parseInt(h, 10);
    const suffix = hh >= 12 ? 'PM' : 'AM';
    const hours12 = hh % 12 || 12;
    return `${hours12}:${m} ${suffix}`;
  };

  return (
    <div className="min-h-screen bg-[#FDFDF9] p-8 md:p-12 overflow-y-auto w-full">
      <div className="max-w-5xl mx-auto space-y-8">
        <div>
          <h1 className="text-4xl font-bold text-[#1a1a1a] font-['Lexend'] tracking-tight">Your Schedule</h1>
          <p className="mt-2 text-neutral-500">Plan your learning journey directly on the platform.</p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Main Controls */}
          <div className="lg:col-span-2 space-y-6">
            <div className="bg-white rounded-2xl p-6 shadow-sm border border-[#E5E1D6]">
              <h2 className="text-xl font-semibold text-[#1a1a1a] mb-4 flex items-center gap-2">
                <span className="material-symbols-outlined text-[#537D96]">menu_book</span>
                Course Details
              </h2>
              <div className="p-4 rounded-xl border border-[#537D96] bg-[#537D96]/5 ring-1 ring-[#537D96]">
                {roadmap ? (
                  <>
                    <p className="font-medium text-[#537D96] text-lg">{selectedCourse}</p>
                    <p className="text-sm text-neutral-600 mt-1">Total Learning Units: {totalUnits}</p>
                  </>
                ) : (
                  <p className="text-neutral-500">No active course found. Please generate a roadmap first.</p>
                )}
              </div>
            </div>

            <div className="bg-white rounded-2xl p-6 shadow-sm border border-[#E5E1D6]">
              <h2 className="text-xl font-semibold text-[#1a1a1a] mb-4 flex items-center gap-2">
                <span className="material-symbols-outlined text-[#537D96]">speed</span>
                Learning Pace
              </h2>
              <div className="space-y-4">
                <p className="text-sm text-neutral-500">How many units do you want to complete per day?</p>
                <div className="flex items-center gap-4">
                  <input 
                    type="range" 
                    min="1" 
                    max="5" 
                    value={unitsPerDay} 
                    onChange={(e) => setUnitsPerDay(parseInt(e.target.value))}
                    className="w-full h-2 bg-[#E5E1D6] rounded-lg appearance-none cursor-pointer accent-[#537D96]"
                    disabled={!roadmap}
                  />
                  <div className="w-12 h-12 flex items-center justify-center bg-[#537D96]/10 text-[#537D96] font-bold rounded-lg shrink-0">
                    {unitsPerDay}
                  </div>
                </div>
                <div className="flex justify-between text-xs text-neutral-400 font-medium">
                  <span>Relaxed (1)</span>
                  <span>Intense (5)</span>
                </div>
              </div>
            </div>

            <div className="bg-white rounded-2xl p-6 shadow-sm border border-[#E5E1D6]">
               <h2 className="text-xl font-semibold text-[#1a1a1a] mb-4 flex items-center gap-2">
                <span className="material-symbols-outlined text-[#537D96]">event_busy</span>
                Days to Exclude
              </h2>
              <p className="text-sm text-neutral-500 mb-3">Select days you completely want to pause learning:</p>
              <div className="flex flex-wrap gap-2">
                {weekDays.map(day => {
                  const isExcluded = excludedDays.includes(day.value);
                  return (
                    <button
                      key={day.value}
                      onClick={() => toggleExcludedDay(day.value)}
                      disabled={!roadmap}
                      className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors border ${
                        isExcluded 
                          ? 'bg-red-50 text-red-600 border-red-200' 
                          : 'bg-white text-neutral-600 border-[#E5E1D6] hover:bg-neutral-50'
                      }`}
                    >
                      {day.label}
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="bg-white rounded-2xl p-6 shadow-sm border border-[#E5E1D6]">
              <h2 className="text-xl font-semibold text-[#1a1a1a] mb-4 flex items-center gap-2">
                <span className="material-symbols-outlined text-[#537D96]">schedule</span>
                Preferred Time Slot
              </h2>
              <div className="space-y-4">
                <p className="text-sm text-neutral-500">Pick a consistent time every day to focus on your learning:</p>
                <div className="relative">
                  <input 
                    type="time" 
                    value={timeSlot} 
                    onChange={(e) => setTimeSlot(e.target.value)} 
                    disabled={!roadmap}
                    className="w-full p-4 pl-12 bg-white border border-[#E5E1D6] rounded-xl text-[#1a1a1a] font-medium text-lg focus:outline-none focus:ring-2 focus:ring-[#537D96] transition-all disabled:opacity-50"
                    required
                  />
                  <span className="material-symbols-outlined absolute left-4 top-1/2 -translate-y-1/2 text-[#537D96]">
                    schedule
                  </span>
                </div>
              </div>
            </div>
            
            <button
              onClick={handleGenerateSchedule}
              disabled={!roadmap || totalUnits === 0}
              className="w-full py-4 rounded-xl bg-[#537D96] text-white font-bold text-lg hover:bg-[#436579] transition-colors disabled:opacity-50 disabled:cursor-not-allowed shadow-md flex justify-center items-center gap-2"
            >
              <span className="material-symbols-outlined">auto_fix_high</span>
              Generate My In-App Schedule
            </button>

          </div>

          {/* Overview & Actions */}
          <div className="space-y-6">
            <div className="bg-gradient-to-br from-[#537D96] to-[#3a5869] rounded-2xl p-6 text-white shadow-lg relative overflow-hidden">
              <div className="absolute top-0 right-0 -mr-8 -mt-8 w-32 h-32 rounded-full bg-white/10 blur-2xl"></div>
              
              <h3 className="text-lg font-medium text-white/90 mb-1">Your Plan</h3>
              <p className="text-3xl font-bold mb-6">Overview</p>
              
              <div className="space-y-4 relative z-10">
                <div className="flex items-start gap-3">
                  <span className="material-symbols-outlined text-white/70 mt-0.5">book</span>
                  <div>
                    <p className="text-sm text-white/70">Course</p>
                    <p className="font-medium line-clamp-1">{selectedCourse || 'None'}</p>
                  </div>
                </div>
                
                <div className="flex items-start gap-3">
                  <span className="material-symbols-outlined text-white/70 mt-0.5">bolt</span>
                  <div>
                    <p className="text-sm text-white/70">Pace</p>
                    <p className="font-medium">{unitsPerDay} units / day</p>
                  </div>
                </div>
                
                <div className="flex items-start gap-3">
                  <span className="material-symbols-outlined text-white/70 mt-0.5">timer</span>
                  <div>
                    <p className="text-sm text-white/70">Timing</p>
                    <p className="font-medium">{formatTime12Hour(timeSlot)}</p>
                  </div>
                </div>
                
                <div className="flex items-start gap-3">
                  <span className="material-symbols-outlined text-white/70 mt-0.5">date_range</span>
                  <div>
                    <p className="text-sm text-white/70">Duration</p>
                    <p className="font-medium">
                      {generatedSchedule ? `${generatedSchedule.length} Study Days` : 'Not generated'}
                    </p>
                  </div>
                </div>
              </div>

              {generatedSchedule && (
                <div className="mt-8 pt-6 border-t border-white/20">
                  <button
                    onClick={handleAddToCalendar}
                    className="w-full flex items-center justify-center gap-2 bg-white text-[#537D96] py-3 px-4 rounded-xl font-semibold hover:bg-neutral-100 transition-colors shadow-sm"
                  >
                    <span className="material-symbols-outlined text-[20px]">calendar_add_on</span>
                    Sync Google Calendar
                  </button>
                </div>
              )}
            </div>
            
            <div className="bg-[#EAEAE5]/50 border border-[#E5E1D6] rounded-2xl p-5 text-sm text-neutral-600">
              <div className="flex items-center gap-2 mb-2 font-semibold text-[#1a1a1a]">
                <span className="material-symbols-outlined text-[#537D96]">lightbulb</span>
                Pro Tip
              </div>
              <p>Sticking to your generated schedule increases completion rates by 73%. Your selected time fits best with a structured learning technique!</p>
            </div>
          </div>
        </div>

        {/* Generated Timeline Display */}
        {generatedSchedule && (
          <div className="mt-12 bg-white rounded-2xl p-6 shadow-sm border border-[#E5E1D6] animate-in fade-in slide-in-from-bottom-4 duration-500">
            <div className="flex items-center justify-between mb-8 pb-4 border-b border-gray-100">
              <div>
                <h2 className="text-2xl font-bold text-[#1a1a1a] font-['Lexend']">Your Learning Timeline</h2>
                <p className="text-neutral-500 mt-1">Starting tomorrow, scheduled for {formatTime12Hour(timeSlot)}</p>
              </div>
              <div className="bg-[#537D96]/10 text-[#537D96] px-4 py-2 rounded-lg font-medium text-sm">
                End Date: {generatedSchedule[generatedSchedule.length - 1].date.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}
              </div>
            </div>

            <div className="space-y-6 relative before:absolute before:inset-0 before:ml-5 before:-translate-x-px md:before:mx-auto md:before:translate-x-0 before:h-full before:w-0.5 before:bg-gradient-to-b before:from-transparent before:via-gray-300 before:to-transparent">
              {generatedSchedule.map((dayData, index) => (
                <div key={index} className="relative flex items-center justify-between md:justify-normal md:odd:flex-row-reverse group is-active">
                  <div className="flex items-center justify-center w-10 h-10 rounded-full border-4 border-white bg-[#537D96] text-white shadow shrink-0 md:order-1 md:group-odd:-translate-x-1/2 md:group-even:translate-x-1/2 z-10">
                    <span className="text-sm font-bold">{index + 1}</span>
                  </div>
                  
                  <div className="w-[calc(100%-4rem)] md:w-[calc(50%-3rem)] p-4 rounded-xl border border-[#E5E1D6] bg-white shadow-sm hover:shadow-md transition-shadow">
                    <div className="flex items-center justify-between mb-3 border-b border-gray-50 pb-2">
                      <span className="font-bold text-[#1a1a1a] text-sm">
                        {dayData.date.toLocaleDateString('en-US', { weekday: 'long', month: 'short', day: 'numeric' })}
                      </span>
                      <span className="text-xs font-medium text-[#537D96] bg-[#537D96]/10 px-2 py-1 rounded-md">
                        Day {index + 1}
                      </span>
                    </div>
                    
                    <ul className="space-y-2">
                      {dayData.topics.map((t, idx) => (
                        <li key={idx} className="flex flex-col text-sm">
                          <span className="font-medium text-neutral-800 line-clamp-1 flex items-start gap-1.5">
                            <span className="text-[#537D96] mt-0.5 text-[14px] material-symbols-outlined">play_circle</span>
                            {t.topicTitle}
                          </span>
                          <span className="text-xs text-neutral-400 pl-5 line-clamp-1">{t.moduleTitle}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}