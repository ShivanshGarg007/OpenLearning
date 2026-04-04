import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { getRoadmap } from '@/lib/learningStorage';

export default function Schedule() {
  const navigate = useNavigate();
  const [selectedCourse, setSelectedCourse] = useState('Full Stack Web Development');
  const [unitsPerDay, setUnitsPerDay] = useState(2);
  const [timeSlot, setTimeSlot] = useState('Morning (9:00 AM - 12:00 PM)');
  const [courses, setCourses] = useState(['Full Stack Web Development']);

  useEffect(() => {
    async function loadCourses() {
      try {
        const roadmap = await getRoadmap();
        if (roadmap && roadmap.course_title) {
          setCourses([roadmap.course_title]);
          setSelectedCourse(roadmap.course_title);
        }
      } catch (error) {
        console.error("Failed to load roadmap:", error);
      }
    }
    loadCourses();
  }, []);

  const timeSlots = [
    'Morning (9:00 AM - 12:00 PM)',
    'Afternoon (1:00 PM - 4:00 PM)',
    'Evening (6:00 PM - 9:00 PM)',
    'Night (10:00 PM - 1:00 AM)'
  ];

  const handleAddToCalendar = () => {
    // Generate a simple Google Calendar exact URL
    const text = encodeURIComponent(`Learning: ${selectedCourse}`);
    const details = encodeURIComponent(`Scheduled ${unitsPerDay} units per day for ${selectedCourse}.`);
    const url = `https://calendar.google.com/calendar/render?action=TEMPLATE&text=${text}&details=${details}`;
    window.open(url, '_blank');
  };

  return (
    <div className="min-h-screen bg-[#FDFDF9] p-8 md:p-12 overflow-y-auto w-full">
      <div className="max-w-4xl mx-auto space-y-8">
        <div>
          <h1 className="text-4xl font-bold text-[#1a1a1a] font-['Lexend'] tracking-tight">Your Schedule</h1>
          <p className="mt-2 text-neutral-500">Plan your learning journey and stay consistent.</p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Main Controls */}
          <div className="lg:col-span-2 space-y-6">
            <div className="bg-white rounded-2xl p-6 shadow-sm border border-[#E5E1D6]">
              <h2 className="text-xl font-semibold text-[#1a1a1a] mb-4 flex items-center gap-2">
                <span className="material-symbols-outlined text-[#537D96]">menu_book</span>
                Select Course
              </h2>
              <div className="grid grid-cols-1 gap-4">
                {courses.length === 0 && (
                  <p className="text-neutral-500 text-sm">No active courses found.</p>
                )}
                {courses.map(course => (
                  <button
                    key={course}
                    onClick={() => setSelectedCourse(course)}
                    className={`p-4 rounded-xl border text-left transition-all ${
                      selectedCourse === course 
                        ? 'border-[#537D96] bg-[#537D96]/5 ring-1 ring-[#537D96]' 
                        : 'border-[#E5E1D6] hover:border-[#537D96]/50 hover:bg-neutral-50'
                    }`}
                  >
                    <p className={`font-medium ${selectedCourse === course ? 'text-[#537D96]' : 'text-neutral-700'}`}>
                      {course}
                    </p>
                  </button>
                ))}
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
                <span className="material-symbols-outlined text-[#537D96]">schedule</span>
                Preferred Time Slot
              </h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {timeSlots.map(slot => (
                  <button
                    key={slot}
                    onClick={() => setTimeSlot(slot)}
                    className={`p-3 rounded-xl border text-center transition-all ${
                      timeSlot === slot 
                        ? 'border-[#537D96] bg-[#537D96] text-white shadow-md' 
                        : 'border-[#E5E1D6] text-neutral-600 hover:bg-neutral-50'
                    }`}
                  >
                    {slot}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Overview & Actions */}
          <div className="space-y-6">
            <div className="bg-gradient-to-br from-[#537D96] to-[#3a5869] rounded-2xl p-6 text-white shadow-lg relative overflow-hidden">
              {/* Decorative circle */}
              <div className="absolute top-0 right-0 -mr-8 -mt-8 w-32 h-32 rounded-full bg-white/10 blur-2xl"></div>
              
              <h3 className="text-lg font-medium text-white/90 mb-1">Your Plan</h3>
              <p className="text-3xl font-bold mb-6">Overview</p>
              
              <div className="space-y-4 relative z-10">
                <div className="flex items-start gap-3">
                  <span className="material-symbols-outlined text-white/70 mt-0.5">book</span>
                  <div>
                    <p className="text-sm text-white/70">Course</p>
                    <p className="font-medium">{selectedCourse}</p>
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
                    <p className="font-medium">{timeSlot.split(' ')[0]}</p>
                  </div>
                </div>
              </div>

              <div className="mt-8 pt-6 border-t border-white/20">
                <button
                  onClick={handleAddToCalendar}
                  className="w-full flex items-center justify-center gap-2 bg-white text-[#537D96] py-3 px-4 rounded-xl font-semibold hover:bg-neutral-100 transition-colors shadow-sm"
                >
                  <span className="material-symbols-outlined text-[20px]">calendar_add_on</span>
                  Add to Google Calendar
                </button>
              </div>
            </div>
            
            <div className="bg-[#EAEAE5]/50 border border-[#E5E1D6] rounded-2xl p-5 text-sm text-neutral-600">
              <div className="flex items-center gap-2 mb-2 font-semibold text-[#1a1a1a]">
                <span className="material-symbols-outlined text-[#537D96]">auto_awesome</span>
                Pro Tip
              </div>
              <p>Adding sessions to your calendar increases completion rates by 73%. Your selected time fits best with a structured Pomodoro technique!</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
