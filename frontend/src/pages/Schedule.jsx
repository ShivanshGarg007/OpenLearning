import React, { useState, useEffect } from 'react';
import { getRoadmap } from '@/lib/learningStorage';
import { isSupabaseConfigured, supabase } from '@/lib/supabaseClient';
import { AUTH_API_BASE } from '@/lib/api';

export default function Schedule() {
  const [roadmap, setRoadmap] = useState(null);
  const [selectedCourse, setSelectedCourse] = useState('');
  const [unitsPerDay, setUnitsPerDay] = useState(2);
  const [timeSlot, setTimeSlot] = useState('09:00');
  const [excludedDays, setExcludedDays] = useState([0, 6]); // Default exclude Sun(0) and Sat(6)
  const [generatedSchedule, setGeneratedSchedule] = useState(null);
  const [calendarStatus, setCalendarStatus] = useState('');
  const [isSyncingCalendar, setIsSyncingCalendar] = useState(false);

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

  const buildSchedule = (sourceRoadmap = roadmap) => {
    if (!sourceRoadmap?.modules) return null;

    const allTopics = [];
    sourceRoadmap.modules.forEach(mod => {
      mod.topics?.forEach(topic => {
        allTopics.push({
          moduleTitle: mod.module_title,
          topicTitle: topic.title || topic.topic_title || topic.name
        });
      });
    });

    const schedule = [];
    const currentDate = new Date();
    currentDate.setDate(currentDate.getDate() + 1);
    let topicIndex = 0;

    while (topicIndex < allTopics.length) {
      if (excludedDays.includes(currentDate.getDay())) {
        currentDate.setDate(currentDate.getDate() + 1);
        continue;
      }

      const dayUnits = [];
      for (let i = 0; i < unitsPerDay && topicIndex < allTopics.length; i++) {
        dayUnits.push(allTopics[topicIndex]);
        topicIndex++;
      }

      schedule.push({ date: new Date(currentDate), topics: dayUnits });
      currentDate.setDate(currentDate.getDate() + 1);
    }

    return schedule;
  };

  const handleGenerateSchedule = () => {
    const schedule = buildSchedule();
    if (!schedule) return null;
    setGeneratedSchedule(schedule);
    return schedule;
  };

  const buildCalendarEvents = (schedule) => {
    const [hours, minutes] = timeSlot.split(':').map(Number);
    return schedule.flatMap((dayData, dayIndex) => dayData.topics.map((topic, topicIndex) => {
      const start = new Date(dayData.date);
      start.setHours(hours + topicIndex, minutes, 0, 0);
      const end = new Date(start);
      end.setHours(end.getHours() + 1);
      return {
        summary: topic.topicTitle,
        description: `Course: ${selectedCourse}\nModule: ${topic.moduleTitle}\nStudy session ${dayIndex + 1} of ${schedule.length}.`,
        start: { dateTime: start.toISOString(), timeZone: Intl.DateTimeFormat().resolvedOptions().timeZone },
        end: { dateTime: end.toISOString(), timeZone: Intl.DateTimeFormat().resolvedOptions().timeZone },
      };
    }));
  };

  // Posts to our own backend, which holds a long-lived Google refresh_token server-side.
  // Returns 'not_connected' if the user hasn't granted (or has revoked) calendar access yet.
  const createCalendarEvents = async (schedule, accessToken) => {
    const events = buildCalendarEvents(schedule);
    const response = await fetch(`${AUTH_API_BASE}/api/calendar/events`, {
      method: 'POST',
      headers: { Authorization: `Bearer ${accessToken}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({ events }),
    });
    const data = await response.json().catch(() => ({}));
    if (response.status === 428 || data.error === 'not_connected') return 'not_connected';
    if (!response.ok) throw new Error(data.error || `Calendar event creation failed (${response.status})`);
    return 'synced';
  };

  // Mints a short-lived, one-time ticket server-side instead of putting the real
  // Supabase access token in the redirect URL (browser history / server logs).
  const redirectToGoogleCalendarConsent = async (accessToken) => {
    const ticketRes = await fetch(`${AUTH_API_BASE}/auth/google-calendar/ticket`, {
      method: 'POST',
      headers: { Authorization: `Bearer ${accessToken}` },
    });
    const { ticket } = await ticketRes.json().catch(() => ({}));
    if (!ticket) throw new Error('Could not start Google Calendar connection.');

    const returnTo = `${window.location.origin}/schedule`;
    const connectUrl = `${AUTH_API_BASE}/auth/google-calendar/connect?ticket=${encodeURIComponent(ticket)}&return_to=${encodeURIComponent(returnTo)}`;
    window.location.href = connectUrl;
  };

  const handleAutomaticCalendarImport = async () => {
    const schedule = generatedSchedule || handleGenerateSchedule();
    if (!schedule?.length) return;
    setCalendarStatus('');
    setIsSyncingCalendar(true);

    try {
      if (!isSupabaseConfigured || !supabase) throw new Error('Google Calendar connection is unavailable.');
      const { data: { session } } = await supabase.auth.getSession();
      if (!session?.access_token) throw new Error('Please sign in again to connect Google Calendar.');

      const result = await createCalendarEvents(schedule, session.access_token);
      if (result === 'not_connected') {
        await redirectToGoogleCalendarConsent(session.access_token);
        return;
      }
      setCalendarStatus(`Added ${schedule.reduce((total, day) => total + day.topics.length, 0)} topics to Google Calendar.`);
    } catch (error) {
      setCalendarStatus(error.message || 'Could not sync with Google Calendar.');
    } finally {
      setIsSyncingCalendar(false);
    }
  };

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    if (params.get('calendar_error') === '1') {
      window.history.replaceState({}, document.title, window.location.pathname);
      setCalendarStatus('Google Calendar authorization failed. Please try again.');
      return;
    }
    if (!roadmap || params.get('calendar_import') !== '1') return;
    const syncAfterAuthorization = async () => {
      window.history.replaceState({}, document.title, window.location.pathname);
      const schedule = buildSchedule(roadmap);
      setGeneratedSchedule(schedule);
      if (!supabase) return;
      const { data: { session } } = await supabase.auth.getSession();
      if (!session?.access_token) return;
      setIsSyncingCalendar(true);
      try {
        const result = await createCalendarEvents(schedule, session.access_token);
        setCalendarStatus(result === 'not_connected'
          ? 'Could not confirm Google Calendar access. Please try again.'
          : 'Your full learning plan was added to Google Calendar.');
      } catch (error) {
        setCalendarStatus(error.message || 'Could not sync with Google Calendar.');
      } finally {
        setIsSyncingCalendar(false);
      }
    };
    syncAfterAuthorization();
  // These helpers intentionally use the current schedule settings when OAuth returns.
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [roadmap]);

  const handleDownloadFullPlan = () => {
    if (!generatedSchedule || generatedSchedule.length === 0) return;

    const pad = (value) => String(value).padStart(2, '0');
    const formatLocalDate = (date) => (
      `${date.getFullYear()}${pad(date.getMonth() + 1)}${pad(date.getDate())}`
      + `T${pad(date.getHours())}${pad(date.getMinutes())}00`
    );
    const escapeIcsText = (value) => String(value || '')
      .replace(/\\/g, '\\\\')
      .replace(/;/g, '\\;')
      .replace(/,/g, '\\,')
      .replace(/\r?\n/g, '\\n');

    const events = generatedSchedule.flatMap((dayData, dayIndex) => dayData.topics.map((topic, topicIndex) => {
      const start = new Date(dayData.date);
      const [hours, minutes] = timeSlot.split(':').map(Number);
      start.setHours(hours + topicIndex, minutes, 0, 0);
      const end = new Date(start);
      end.setHours(end.getHours() + 1);

      return [
        'BEGIN:VEVENT',
        `UID:openlearning-${start.getTime()}-${dayIndex}-${topicIndex}@openlearning`,
        `DTSTAMP:${formatLocalDate(new Date())}`,
        `DTSTART:${formatLocalDate(start)}`,
        `DTEND:${formatLocalDate(end)}`,
        `SUMMARY:${escapeIcsText(topic.topicTitle)}`,
        `DESCRIPTION:${escapeIcsText(`Course: ${selectedCourse}\nModule: ${topic.moduleTitle}\nStudy session ${dayIndex + 1} of ${generatedSchedule.length}.\nPace: ${unitsPerDay} topics per day.`)}`,
        'END:VEVENT',
      ].join('\r\n');
    })).join('\r\n');

    const ics = [
      'BEGIN:VCALENDAR',
      'VERSION:2.0',
      'PRODID:-//Open Learning OS//Study Schedule//EN',
      'CALSCALE:GREGORIAN',
      `X-WR-CALNAME:${escapeIcsText(`${selectedCourse} Learning Plan`)}`,
      events,
      'END:VCALENDAR',
    ].join('\r\n');

    const blob = new Blob([ics], { type: 'text/calendar;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `${selectedCourse.replace(/[^a-z0-9]+/gi, '-').toLowerCase()}-learning-plan.ics`;
    document.body.appendChild(link);
    link.click();
    link.remove();
    URL.revokeObjectURL(url);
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
    <div className="redesign-root min-h-screen bg-[var(--color-canvas)] p-8 md:p-12 overflow-y-auto w-full">
      <div className="max-w-4xl mx-auto space-y-8">
        <div>
          <h1 className="text-[28px] font-display font-light text-[var(--color-ink)]">Study Schedule</h1>
          <p className="mt-2 text-[var(--color-body)] font-body">Plan your learning journey directly on the platform.</p>
        </div>

        <div className="bg-[var(--color-surface-card)] rounded-[var(--rounded-xxl)] p-8 shadow-sm border border-[var(--color-hairline)] space-y-8">
          
          <div className="space-y-4">
            <h2 className="text-sm font-semibold uppercase tracking-wider text-[var(--color-muted)] font-body">Course</h2>
            <div className="p-4 rounded-[var(--rounded-lg)] border border-[var(--color-hairline)] bg-[var(--color-canvas-soft)] flex justify-between items-center">
              {roadmap ? (
                <>
                  <span className="font-medium text-[var(--color-ink)] text-lg">{selectedCourse}</span>
                  <span className="text-sm text-[var(--color-body)] bg-[var(--color-surface-strong)] px-3 py-1 rounded-[var(--rounded-pill)]">{totalUnits} units</span>
                </>
              ) : (
                <span className="text-[var(--color-muted)]">No active course found.</span>
              )}
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            <div className="space-y-4">
              <h2 className="text-sm font-semibold uppercase tracking-wider text-[var(--color-muted)] font-body">Pace (Topics per day)</h2>
              <div className="flex items-center gap-4 bg-[var(--color-canvas-soft)] p-4 rounded-[var(--rounded-lg)] border border-[var(--color-hairline)]">
                <input 
                  type="range" 
                  min="1" 
                  max="5" 
                  value={unitsPerDay} 
                  onChange={(e) => setUnitsPerDay(parseInt(e.target.value))}
                  className="w-full h-1 bg-[var(--color-hairline-strong)] rounded-full appearance-none cursor-pointer accent-[var(--color-primary)]"
                  disabled={!roadmap}
                />
                <div className="w-10 h-10 flex items-center justify-center bg-[var(--color-primary)] text-[var(--color-on-primary)] font-medium rounded-[var(--rounded-lg)] shrink-0 shadow-sm">
                  {unitsPerDay}
                </div>
              </div>
            </div>

            <div className="space-y-4">
              <h2 className="text-sm font-semibold uppercase tracking-wider text-[var(--color-muted)] font-body">Study Time</h2>
              <div className="relative bg-[var(--color-canvas-soft)] rounded-[var(--rounded-lg)] border border-[var(--color-hairline)] flex items-center px-4">
                <span className="material-symbols-outlined text-[var(--color-muted)] mr-2">schedule</span>
                <input 
                  type="time" 
                  value={timeSlot} 
                  onChange={(e) => setTimeSlot(e.target.value)} 
                  disabled={!roadmap}
                  className="w-full py-4 bg-transparent text-[var(--color-ink)] font-medium text-lg focus:outline-none disabled:opacity-50"
                  required
                />
              </div>
            </div>
          </div>

          <div className="space-y-4">
            <h2 className="text-sm font-semibold uppercase tracking-wider text-[var(--color-muted)] font-body">Study Days</h2>
            <div className="flex flex-wrap gap-3">
              {weekDays.map(day => {
                const isExcluded = excludedDays.includes(day.value);
                return (
                  <button
                    key={day.value}
                    onClick={() => toggleExcludedDay(day.value)}
                    disabled={!roadmap}
                    className={`px-5 py-2.5 rounded-[var(--rounded-pill)] text-sm font-medium transition-all ${
                      !isExcluded 
                        ? 'bg-[var(--color-primary)] text-[var(--color-on-primary)] shadow-sm' 
                        : 'bg-[var(--color-surface-strong)] text-[var(--color-muted)] hover:bg-[var(--color-hairline)]'
                    }`}
                  >
                    {day.label}
                  </button>
                );
              })}
            </div>
            <p className="text-xs text-[var(--color-muted)] mt-2">Unselected days will be excluded from your schedule.</p>
          </div>
          
          <div className="pt-4 border-t border-[var(--color-hairline)]">
            <button
              onClick={handleGenerateSchedule}
              disabled={!roadmap || totalUnits === 0}
              className="w-full py-4 rounded-[var(--rounded-pill)] bg-[var(--color-primary)] text-[var(--color-on-primary)] font-medium text-lg hover:bg-[var(--color-primary-active)] transition-colors disabled:opacity-50 disabled:cursor-not-allowed shadow-sm flex justify-center items-center gap-2"
            >
              <span className="material-symbols-outlined">auto_fix_high</span>
              Generate Schedule
            </button>
          </div>
        </div>

        {/* Generated Timeline Display */}
        {generatedSchedule && (
          <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500 mt-12">
            <div className="flex items-center justify-between pb-4 border-b border-[var(--color-hairline)]">
              <div>
                <h2 className="text-2xl font-display text-[var(--color-ink)]">Your Learning Plan</h2>
                <p className="text-[var(--color-body)] mt-1 text-sm">Starting tomorrow • {formatTime12Hour(timeSlot)}</p>
              </div>
              <div className="flex flex-wrap justify-end gap-2">
                <button
                  onClick={handleAutomaticCalendarImport}
                  disabled={isSyncingCalendar}
                  className="flex items-center gap-2 bg-[var(--color-primary)] text-white py-2.5 px-4 rounded-[var(--rounded-pill)] font-medium text-sm hover:bg-[var(--color-primary-active)] transition-all shadow-sm disabled:opacity-60"
                >
                  <span className="material-symbols-outlined text-[18px]">{isSyncingCalendar ? 'sync' : 'event_available'}</span>
                  {isSyncingCalendar ? 'Adding to Calendar...' : 'Add automatically'}
                </button>
                <button
                  onClick={handleDownloadFullPlan}
                  className="flex items-center gap-2 bg-[var(--color-surface-card)] text-[var(--color-ink)] py-2.5 px-4 rounded-[var(--rounded-pill)] font-medium text-sm hover:bg-[var(--color-canvas-soft)] border border-[var(--color-hairline)] transition-all shadow-sm"
                >
                  <span className="material-symbols-outlined text-[18px]">download</span>
                  Download backup
                </button>
              </div>
            </div>

            <div className={`flex items-center gap-2 rounded-[var(--rounded-lg)] px-4 py-3 text-xs ${calendarStatus.includes('Could not') || calendarStatus.includes('unavailable') ? 'bg-red-50 text-red-700' : 'bg-[var(--color-primary-soft)] text-[var(--color-body)]'}`}>
              <span className="material-symbols-outlined text-[18px] text-[var(--color-primary)]">info</span>
              {calendarStatus || 'Add automatically connects Google Calendar and creates one event for every topic. The download button is available as a fallback.'}
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {generatedSchedule.map((dayData, index) => (
                <div key={index} className="bg-[var(--color-surface-card)] p-6 rounded-[var(--rounded-xl)] border border-[var(--color-hairline)] hover:shadow-sm transition-shadow shadow-[0_2px_8px_rgba(0,0,0,0.02)] flex flex-col h-full">
                  <div className="flex items-center justify-between mb-4 border-b border-[var(--color-hairline)] pb-4">
                    <div className="flex flex-col">
                      <span className="font-medium text-[var(--color-ink)] text-base">
                        {dayData.date.toLocaleDateString('en-US', { weekday: 'long' })}
                      </span>
                      <span className="text-xs text-[var(--color-muted)]">
                        {dayData.date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}
                      </span>
                    </div>
                    <span className="text-xs font-semibold text-[var(--color-primary)] bg-[var(--color-primary-soft)] px-2.5 py-1 rounded-[var(--rounded-pill)]">
                      Day {index + 1}
                    </span>
                  </div>
                  
                  <ul className="space-y-4 flex-1">
                    {dayData.topics.map((t, idx) => (
                      <li key={idx} className="flex items-start gap-3">
                        <span className="material-symbols-outlined text-[18px] text-[var(--color-accent)] shrink-0 mt-0.5">menu_book</span>
                        <div className="flex flex-col">
                          <span className="text-sm font-medium text-[var(--color-ink)] leading-snug">{t.topicTitle}</span>
                          <span className="text-xs text-[var(--color-muted)] mt-1 line-clamp-1">{t.moduleTitle}</span>
                        </div>
                      </li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}