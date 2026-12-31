import React, { useState } from 'react';
import { Bell, Check, Clock, Infinity, Moon, Play, RotateCcw, Timer, Volume2 } from 'lucide-react';
import { useTranslation } from '../i18n/LanguageContext';
import { TimerSettings } from '../types';

interface TimerModalProps {
  isOpen: boolean;
  onClose: () => void;
  timer: TimerSettings;
  onUpdateTimer: (newSettings: Partial<TimerSettings>) => void;
  onStartTimer: () => void;
  onStopTimer: () => void;
  isDarkTheme: boolean;
}

export const TimerModal: React.FC<TimerModalProps> = ({
  isOpen,
  onClose,
  timer,
  onUpdateTimer,
  onStartTimer,
  onStopTimer,
  isDarkTheme,
}) => {
  const { t } = useTranslation();

  if (!isOpen) return null;

  const quickPresets = [
    { label: '15m', minutes: 15, tag: 'Power Nap' },
    { label: '30m', minutes: 30, tag: 'Decompress' },
    { label: '45m', minutes: 45, tag: 'Focus Sprint' },
    { label: '60m', minutes: 60, tag: 'Deep Work' },
    { label: '90m', minutes: 90, tag: 'Ultradian BRAC' },
    { label: '8h', minutes: 480, tag: 'Full Sleep' },
  ];

  const formatRemaining = (sec: number) => {
    const m = Math.floor(sec / 60);
    const s = sec % 60;
    return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-md p-4">
      <div
        className={`w-full max-w-md rounded-3xl border flex flex-col overflow-hidden animate-in zoom-in-95 duration-200 ${
          isDarkTheme ? 'bg-zinc-950 border-zinc-800 text-white' : 'bg-white border-zinc-200 text-zinc-900 shadow-2xl'
        }`}
      >
        {/* Header */}
        <div className="p-5 border-b border-zinc-200 dark:border-zinc-800/80 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <Timer className="w-5 h-5 text-zinc-900 dark:text-zinc-200" />
            <h3 className="font-bold text-base">{t.timer?.title || 'Timer & Slimme Wekker'}</h3>
          </div>
          <button
            onClick={onClose}
            className="w-8 h-8 rounded-full border border-zinc-300 dark:border-zinc-700 flex items-center justify-center hover:bg-zinc-200 dark:hover:bg-zinc-800 transition"
          >
            ✕
          </button>
        </div>

        {/* Content */}
        <div className="p-5 space-y-4 max-h-[70vh] overflow-y-auto">
          {/* Mode Selector */}
          <div className="grid grid-cols-3 gap-1.5 p-1 rounded-2xl bg-zinc-100 dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800">
            {[
              { id: 'duration', label: t.timer?.sleepTimer || 'Slaaptimer', icon: Moon },
              { id: 'pomodoro', label: t.timer?.pomodoro || 'Pomodoro', icon: RotateCcw },
              { id: 'infinite', label: t.timer?.infinite || 'Oneindig', icon: Infinity },
            ].map((m) => {
              const Icon = m.icon;
              const isSelected = timer.mode === m.id;
              return (
                <button
                  key={m.id}
                  onClick={() => onUpdateTimer({ mode: m.id as TimerSettings['mode'] })}
                  className={`flex items-center justify-center gap-1.5 py-2 rounded-xl text-xs font-medium transition ${
                    isSelected
                      ? 'bg-zinc-100 dark:bg-zinc-900 dark:bg-white text-white dark:text-zinc-950 shadow-sm'
                      : 'text-zinc-600 dark:text-zinc-400 hover:text-zinc-950 dark:hover:text-white'
                  }`}
                >
                  <Icon className="w-3.5 h-3.5" />
                  <span>{m.label}</span>
                </button>
              );
            })}
          </div>

          {/* Active Countdown Display */}
          {timer.isRunning && (
            <div className="text-center py-4 bg-zinc-50 dark:bg-zinc-900/50 rounded-2xl border border-zinc-200 dark:border-zinc-800">
              <span className="text-[11px] uppercase tracking-widest text-zinc-600 dark:text-zinc-400 block mb-1">
                {timer.mode === 'pomodoro'
                  ? timer.pomodoroState === 'focus'
                    ? `${t.timer?.pomodoro || 'Pomodoro'}: Focus`
                    : `${t.timer?.pomodoro || 'Pomodoro'}: Pause`
                  : t.timer?.remaining || 'Resterend'}
              </span>
              <div className="text-4xl font-mono font-bold tracking-tight text-zinc-950 dark:text-white">
                {formatRemaining(timer.timeRemainingSeconds)}
              </div>
              <div className="flex justify-center gap-2 mt-3">
                <button
                  onClick={onStopTimer}
                  className="px-4 py-1.5 rounded-full border border-rose-500/40 text-rose-400 text-xs hover:bg-rose-500/10 transition"
                >
                  {t.timer?.stop || 'Stop Timer'}
                </button>
              </div>
            </div>
          )}

          {/* DURATION MODE PRESETS & SLIDER */}
          {timer.mode === 'duration' && (
            <div className="space-y-3">
              <label className="text-xs font-medium block">{t.timer?.quickPresets || 'Snelle Duurselectie:'}</label>
              <div className="grid grid-cols-3 gap-2">
                {quickPresets.map((preset) => (
                  <button
                    key={preset.minutes}
                    onClick={() => {
                      onUpdateTimer({
                        durationMinutes: preset.minutes,
                        timeRemainingSeconds: preset.minutes * 60,
                      });
                    }}
                    className={`p-2.5 rounded-xl border text-center transition ${
                      timer.durationMinutes === preset.minutes
                        ? 'bg-zinc-100 dark:bg-zinc-900 dark:bg-white text-white dark:text-zinc-950 font-semibold border-zinc-900 dark:border-white'
                        : 'border-zinc-200 dark:border-zinc-800 hover:border-zinc-400 dark:hover:border-zinc-700'
                    }`}
                  >
                    <span className="block text-sm font-mono font-bold">{preset.label}</span>
                    <span className="text-[9px] opacity-70 block truncate">{preset.tag}</span>
                  </button>
                ))}
              </div>

              {/* Custom Minutes Range */}
              <div className="pt-2">
                <div className="flex justify-between text-xs mb-1">
                  <span>{t.timer?.customDuration || 'Aangepaste Speeltijd'}</span>
                  <span className="font-mono font-bold">{timer.durationMinutes} min</span>
                </div>
                <input
                  type="range"
                  min="5"
                  max="360"
                  step="5"
                  value={timer.durationMinutes}
                  onChange={(e) => {
                    const min = Number(e.target.value);
                    onUpdateTimer({
                      durationMinutes: min,
                      timeRemainingSeconds: min * 60,
                    });
                  }}
                  className="w-full accent-zinc-900 dark:accent-white bg-zinc-200 dark:bg-zinc-800 h-1.5 rounded-lg cursor-pointer"
                />
              </div>

              {/* Fade out toggle */}
              <div className="p-3 rounded-xl border border-zinc-200 dark:border-zinc-800 flex items-center justify-between text-xs">
                <div>
                  <span className="font-medium block">{t.timer?.acousticFadeOut || 'Geleidelijke akoestische uitdoving'}</span>
                  <span className="text-[10px] opacity-60">
                    {t.timer?.acousticFadeOutDesc || 'Volume daalt zacht in de laatste 3 minuten'}
                  </span>
                </div>
                <input type="checkbox" defaultChecked className="w-4 h-4 accent-zinc-900 dark:accent-white" />
              </div>
            </div>
          )}

          {/* POMODORO MODE */}
          {timer.mode === 'pomodoro' && (
            <div className="space-y-3">
              <div className="p-3 rounded-xl border border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-900/30 text-xs leading-relaxed">
                <h5 className="font-semibold mb-1">25/5 Neurowetenschappelijke Cyclus</h5>
                <p className="opacity-70">
                  25 minuten diepe bètagolf-focus gevolgd door 5 minuten alfarust met auditief signaal.
                </p>
                <div className="flex items-center gap-2 mt-2 text-[11px] opacity-60">
                  <span>Voltooide cycli:</span>
                  <span className="font-mono font-bold text-zinc-950 dark:text-white">
                    {timer.pomodoroCycleCount}
                  </span>
                </div>
              </div>
            </div>
          )}

          {/* INFINITE MODE */}
          {timer.mode === 'infinite' && (
            <div className="p-4 rounded-xl border border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-900/30 text-xs text-center space-y-1">
              <Infinity className="w-6 h-6 mx-auto text-zinc-800 dark:text-zinc-300 mb-1" />
              <h5 className="font-semibold">{t.timer?.infinite || 'Oneindig'}</h5>
              <p className="opacity-60 leading-relaxed">
                {t.timer?.infiniteDesc || 'Het geluid stopt nooit en past zich continu aan.'}
              </p>
            </div>
          )}
        </div>

        {/* Footer actions */}
        <div className="p-4 border-t border-zinc-200 dark:border-zinc-800/80 flex items-center justify-between">
          <button
            onClick={onClose}
            className="px-4 py-2 text-xs border border-zinc-300 dark:border-zinc-700 rounded-full hover:bg-zinc-200 dark:hover:bg-zinc-800 transition"
          >
            {t.common?.close || 'Sluiten'}
          </button>
          {!timer.isRunning && timer.mode !== 'infinite' && (
            <button
              onClick={() => {
                onStartTimer();
                onClose();
              }}
              className="flex items-center gap-1.5 px-5 py-2 rounded-full bg-zinc-100 dark:bg-zinc-900 dark:bg-white text-white dark:text-zinc-950 text-xs font-semibold hover:bg-zinc-200 dark:hover:bg-zinc-800 dark:hover:bg-zinc-200 transition"
            >
              <Play className="w-3.5 h-3.5 fill-current" />
              <span>{t.timer?.start || 'Start Timer'} ({timer.durationMinutes}m)</span>
            </button>
          )}
        </div>
      </div>
    </div>
  );
};
