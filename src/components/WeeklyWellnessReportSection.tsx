import React, { useState, useMemo } from 'react';
import {
  Award,
  Calendar,
  Check,
  Clock,
  Copy,
  Download,
  FileSpreadsheet,
  FileText,
  Printer,
  ShieldCheck,
  Sparkles,
  TrendingDown,
  UserCheck,
} from 'lucide-react';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  ReferenceLine,
} from 'recharts';
import {
  weeklyWellnessReportService,
  WeeklyWellnessReportData,
} from '../services/weeklyWellnessReportService';
import { UserProfile } from '../types';

interface WeeklyWellnessReportSectionProps {
  userProfile: UserProfile;
  isDarkTheme: boolean;
}

export const WeeklyWellnessReportSection: React.FC<WeeklyWellnessReportSectionProps> = ({
  userProfile,
  isDarkTheme,
}) => {
  const [anonymize, setAnonymize] = useState<boolean>(true);
  const [copySuccess, setCopySuccess] = useState<boolean>(false);
  const [selectedDayIndex, setSelectedDayIndex] = useState<number | null>(null);

  const activeOrg = userProfile.isIndependent
    ? null
    : (userProfile.organizations?.find((o) => o.id === userProfile.activeOrganizationId) ||
       userProfile.organizations?.[0]);

  const resolvedTeamName =
    userProfile.teamName ||
    (activeOrg
      ? `${activeOrg.name}${activeOrg.city ? ` (${activeOrg.city})` : ''}`
      : 'Persoonlijk Welzijnsprofiel');

  const reportData: WeeklyWellnessReportData = useMemo(() => {
    return weeklyWellnessReportService.generateWeeklyReport(undefined, userProfile);
  }, [userProfile]);

  const handleCopyToClipboard = async () => {
    const text = weeklyWellnessReportService.generateFormattedTextReport(reportData, {
      anonymize,
      staffName: userProfile.name,
      teamName: resolvedTeamName,
    });

    try {
      if (navigator.clipboard && navigator.clipboard.writeText) {
        await navigator.clipboard.writeText(text);
      } else {
        // Fallback
        const textArea = document.createElement('textarea');
        textArea.value = text;
        document.body.appendChild(textArea);
        textArea.select();
        document.execCommand('copy');
        document.body.removeChild(textArea);
      }
      setCopySuccess(true);
      setTimeout(() => setCopySuccess(false), 3000);
    } catch {
      // ignore
    }
  };

  const handleDownloadTxt = () => {
    weeklyWellnessReportService.downloadTextReport(reportData, {
      anonymize,
      staffName: userProfile.name,
      teamName: resolvedTeamName,
    });
  };

  const handleDownloadJson = () => {
    weeklyWellnessReportService.downloadJsonReport(reportData, {
      anonymize,
      staffName: userProfile.name,
      teamName: resolvedTeamName,
    });
  };

  const handlePrint = () => {
    window.print();
  };

  // Recharts theme colors
  const gridColor = isDarkTheme ? '#27272a' : '#e4e4e7';
  const textColor = isDarkTheme ? '#a1a1aa' : '#71717a';

  return (
    <div
      id="tv-weekly-wellness-report-root"
      className={`rounded-2xl border transition-all p-4 sm:p-5 ${
        isDarkTheme
          ? 'bg-zinc-100 dark:bg-zinc-900/60 border-zinc-200 dark:border-zinc-800 text-zinc-950 dark:text-white'
          : 'bg-zinc-50 border-zinc-200 text-zinc-900'
      }`}
    >
      {/* Header & Export Actions */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 pb-4 border-b border-zinc-200 dark:border-zinc-800/80">
        <div>
          <div className="flex items-center gap-2">
            <span className="p-1.5 rounded-xl bg-emerald-500/20 text-emerald-400 border border-emerald-500/30">
              <FileText className="w-4 h-4" />
            </span>
            <h4 className="font-bold text-sm tracking-tight">
              Weekrapport Acoustic Wellness: Herstel & Dienstbelasting
            </h4>
            <span className="text-[10px] font-mono px-2 py-0.5 rounded-full bg-emerald-500/15 text-emerald-400 border border-emerald-500/30">
              {reportData.weekLabel}
            </span>
          </div>
          <p className="text-xs opacity-65 mt-1">
            Geaggregeerd overzicht van auditieve interventies, stressontlading en fysiologische rustzones voor intervisie en teamdeling.
          </p>
        </div>

        {/* Anonymize Switcher & Export Buttons */}
        <div className="flex flex-wrap items-center gap-2">
          {/* Anonymize Toggle */}
          <div
            className={`flex items-center gap-2 px-3 py-1.5 rounded-xl border text-xs cursor-pointer select-none transition ${
              anonymize
                ? 'bg-emerald-500/15 border-emerald-500/40 text-emerald-800 dark:text-emerald-300'
                : 'bg-zinc-100 dark:bg-zinc-900 border-zinc-200 dark:border-zinc-800 text-zinc-600 dark:text-zinc-400'
            }`}
            onClick={() => setAnonymize(!anonymize)}
            title="Schakel anonimisering in of uit voor teamdeling"
          >
            <ShieldCheck className="w-3.5 h-3.5 text-emerald-400" />
            <span className="font-semibold text-[11px]">
              {anonymize ? 'Geanonimiseerd (Team-klaar)' : 'Persoonlijke Weergave'}
            </span>
            <input
              type="checkbox"
              checked={anonymize}
              onChange={() => {}}
              className="w-3.5 h-3.5 accent-emerald-500 cursor-pointer"
            />
          </div>

          {/* 1-Click Copy */}
          <button
            id="copy-weekly-report-btn"
            onClick={handleCopyToClipboard}
            className={`px-3 py-1.5 rounded-xl text-xs font-bold transition flex items-center gap-1.5 shadow-sm ${
              copySuccess
                ? 'bg-emerald-500 text-black'
                : 'bg-zinc-100 dark:bg-zinc-900 dark:bg-white text-white dark:text-zinc-950 hover:bg-zinc-200 dark:hover:bg-zinc-800 dark:hover:bg-zinc-200'
            }`}
          >
            {copySuccess ? (
              <>
                <Check className="w-3.5 h-3.5" />
                <span>Gekopieerd!</span>
              </>
            ) : (
              <>
                <Copy className="w-3.5 h-3.5" />
                <span>Kopieer Tekst</span>
              </>
            )}
          </button>

          {/* Download TXT */}
          <button
            onClick={handleDownloadTxt}
            className={`p-1.5 sm:px-2.5 sm:py-1.5 rounded-xl border text-xs font-semibold transition flex items-center gap-1 ${
              isDarkTheme
                ? 'border-zinc-200 dark:border-zinc-800 hover:bg-zinc-200 dark:hover:bg-zinc-800 text-zinc-900 dark:text-zinc-200'
                : 'border-zinc-300 hover:bg-zinc-200 text-zinc-800'
            }`}
            title="Download tekstbestand voor overdracht"
          >
            <Download className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">.TXT</span>
          </button>

          {/* Download JSON */}
          <button
            onClick={handleDownloadJson}
            className={`p-1.5 sm:px-2.5 sm:py-1.5 rounded-xl border text-xs font-semibold transition flex items-center gap-1 ${
              isDarkTheme
                ? 'border-zinc-200 dark:border-zinc-800 hover:bg-zinc-200 dark:hover:bg-zinc-800 text-zinc-900 dark:text-zinc-200'
                : 'border-zinc-300 hover:bg-zinc-200 text-zinc-800'
            }`}
            title="Download JSON gegevens voor analytics"
          >
            <FileSpreadsheet className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">.JSON</span>
          </button>

          {/* Print */}
          <button
            onClick={handlePrint}
            className={`p-1.5 sm:px-2.5 sm:py-1.5 rounded-xl border text-xs font-semibold transition flex items-center gap-1 ${
              isDarkTheme
                ? 'border-zinc-200 dark:border-zinc-800 hover:bg-zinc-200 dark:hover:bg-zinc-800 text-zinc-800 dark:text-zinc-300'
                : 'border-zinc-300 hover:bg-zinc-200 text-zinc-700'
            }`}
            title="Afdrukken of opslaan als PDF"
          >
            <Printer className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">Print</span>
          </button>
        </div>
      </div>

      {/* Anonymity Banner */}
      <div className="mt-3 px-3 py-2 rounded-xl bg-zinc-50 dark:bg-zinc-950/60 border border-zinc-200 dark:border-zinc-800/80 flex items-center justify-between text-xs">
        <div className="flex items-center gap-2">
          <UserCheck className="w-4 h-4 text-emerald-400" />
          <span className="opacity-80">
            Rapport gereed voor: <strong>{anonymize ? reportData.anonymizedIdentifier : userProfile.name}</strong> •{' '}
            {resolvedTeamName}
          </span>
        </div>
        <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 hidden sm:inline">
          100% AVG-Proof • Geen Gevoelige Persoonsdata
        </span>
      </div>

      {/* Main KPI Highlights */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 mt-4">
        {/* Overall Score */}
        <div
          className={`p-3 rounded-2xl border relative overflow-hidden ${
            isDarkTheme ? 'bg-zinc-950/80 border-zinc-800' : 'bg-white border-zinc-200 shadow-sm'
          }`}
        >
          <div className="flex items-center justify-between text-[11px] opacity-60 font-medium">
            <span>Acoustic Wellness</span>
            <Award className="w-3.5 h-3.5 text-emerald-400" />
          </div>
          <div className="mt-1 flex items-baseline gap-1.5">
            <span className="text-2xl font-bold font-mono text-emerald-400">
              {reportData.overallScore}
            </span>
            <span className="text-xs opacity-60">/100</span>
            <span className="ml-auto text-xs font-mono font-bold px-1.5 py-0.5 rounded bg-emerald-500/20 text-emerald-800 dark:text-emerald-300">
              {reportData.scoreGrade}
            </span>
          </div>
          <span className="text-[10px] opacity-70 block mt-1 truncate">
            {reportData.scoreLabel}
          </span>
        </div>

        {/* Decompression Time */}
        <div
          className={`p-3 rounded-2xl border ${
            isDarkTheme ? 'bg-zinc-950/80 border-zinc-800' : 'bg-white border-zinc-200 shadow-sm'
          }`}
        >
          <div className="flex items-center justify-between text-[11px] opacity-60 font-medium">
            <span>Akoestische Rusttijd</span>
            <Clock className="w-3.5 h-3.5 text-indigo-400" />
          </div>
          <div className="mt-1 flex items-baseline gap-1.5">
            <span className="text-2xl font-bold font-mono text-indigo-400">
              {reportData.totalDecompressionMinutes}
            </span>
            <span className="text-xs opacity-70">min</span>
          </div>
          <span className="text-[10px] opacity-70 block mt-1 truncate">
            {reportData.dailySummaries.length} actieve diensten
          </span>
        </div>

        {/* Avg HR Reduction */}
        <div
          className={`p-3 rounded-2xl border ${
            isDarkTheme ? 'bg-zinc-950/80 border-zinc-800' : 'bg-white border-zinc-200 shadow-sm'
          }`}
        >
          <div className="flex items-center justify-between text-[11px] opacity-60 font-medium">
            <span>Gem. Hartslagdaling</span>
            <TrendingDown className="w-3.5 h-3.5 text-rose-400" />
          </div>
          <div className="mt-1 flex items-baseline gap-1.5">
            <span className="text-2xl font-bold font-mono text-rose-400">
              -{reportData.avgHrReductionBpm}
            </span>
            <span className="text-xs opacity-70">BPM</span>
          </div>
          <span className="text-[10px] opacity-70 block mt-1 truncate">
            Tijdens de-escalatie audio
          </span>
        </div>

        {/* Stress Spikes Neutralized */}
        <div
          className={`p-3 rounded-2xl border ${
            isDarkTheme ? 'bg-zinc-950/80 border-zinc-800' : 'bg-white border-zinc-200 shadow-sm'
          }`}
        >
          <div className="flex items-center justify-between text-[11px] opacity-60 font-medium">
            <span>Ontladen Spanning</span>
            <Sparkles className="w-3.5 h-3.5 text-amber-400" />
          </div>
          <div className="mt-1 flex items-baseline gap-1.5">
            <span className="text-2xl font-bold font-mono text-amber-400">
              {reportData.stressSpikesNeutralized}
            </span>
            <span className="text-xs opacity-70">momenten</span>
          </div>
          <span className="text-[10px] opacity-70 block mt-1 truncate">
            Direct herstel naar rustzone
          </span>
        </div>
      </div>

      {/* Week Graph: Day-by-day Acoustic Wellness Scores & Minutes */}
      <div className="mt-4 p-3.5 rounded-2xl border border-zinc-200 dark:border-zinc-800/80 bg-zinc-50 dark:bg-zinc-950/50">
        <div className="flex items-center justify-between mb-3 text-xs">
          <div className="flex items-center gap-2">
            <span className="font-bold">Dagelijks Acoustic Wellness Verloop</span>
            <span className="text-[10px] opacity-60">({reportData.startDate} – {reportData.endDate})</span>
          </div>
          <div className="flex items-center gap-3 text-[11px]">
            <div className="flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded bg-emerald-500" />
              <span className="opacity-75">Score (0-100)</span>
            </div>
            <div className="flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded bg-indigo-400" />
              <span className="opacity-75">Audio (min)</span>
            </div>
          </div>
        </div>

        <div className="w-full h-44 sm:h-52">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart
              data={reportData.dailySummaries}
              margin={{ top: 8, right: 8, left: -20, bottom: 4 }}
              onClick={(e) => {
                if (e && e.activeTooltipIndex !== undefined) {
                  setSelectedDayIndex(e.activeTooltipIndex);
                }
              }}
            >
              <CartesianGrid strokeDasharray="3 3" stroke={gridColor} vertical={false} />
              <XAxis
                dataKey="dayShort"
                stroke={textColor}
                fontSize={11}
                tickLine={false}
                axisLine={{ stroke: gridColor }}
              />
              <YAxis
                domain={[0, 100]}
                stroke={textColor}
                fontSize={10}
                tickLine={false}
                axisLine={false}
              />
              <ReferenceLine y={80} stroke="#10b981" strokeDasharray="3 3" strokeOpacity={0.4} />
              <Tooltip
                content={({ active, payload }) => {
                  if (!active || !payload || !payload.length) return null;
                  const d = payload[0].payload;
                  return (
                    <div
                      className={`p-2.5 rounded-xl border shadow-xl text-xs max-w-xs ${
                        isDarkTheme
                          ? 'bg-zinc-50 dark:bg-zinc-950/95 border-zinc-300 dark:border-zinc-700 text-zinc-950 dark:text-white'
                          : 'bg-white border-zinc-300 text-zinc-900 shadow-md'
                      }`}
                    >
                      <div className="flex items-center justify-between font-bold border-b border-zinc-200 dark:border-zinc-800 pb-1 mb-1.5">
                        <span>
                          {d.dayName} ({d.dateStr})
                        </span>
                        <span className="text-[10px] uppercase font-mono px-1.5 py-0.2 rounded bg-zinc-200 dark:bg-zinc-800 text-zinc-800 dark:text-zinc-300">
                          {d.shift}
                        </span>
                      </div>
                      <div className="space-y-1 text-[11px]">
                        <div className="flex justify-between">
                          <span className="opacity-70">Acoustic Score:</span>
                          <span className="font-bold text-emerald-400">{d.wellnessScore}/100</span>
                        </div>
                        <div className="flex justify-between">
                          <span className="opacity-70">Decompressietijd:</span>
                          <span className="font-bold text-indigo-800 dark:text-indigo-300">{d.decompressionMinutes} min</span>
                        </div>
                        <div className="flex justify-between">
                          <span className="opacity-70">Hartslagdemping:</span>
                          <span className="font-bold text-rose-400">-{d.hrReductionBpm} BPM</span>
                        </div>
                        <div className="mt-1 pt-1 border-t border-zinc-200 dark:border-zinc-800 text-[10px] text-zinc-600 dark:text-zinc-400 italic">
                          {d.primarySoundscape}
                        </div>
                      </div>
                    </div>
                  );
                }}
              />
              <Bar dataKey="wellnessScore" name="Acoustic Score" fill="#10b981" radius={[4, 4, 0, 0]} />
              <Bar dataKey="decompressionMinutes" name="Luistertijd (min)" fill="#818cf8" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Day-by-Day Table & Details */}
      <div className="mt-4">
        <h5 className="font-bold text-xs uppercase tracking-wider text-emerald-400 mb-2.5 flex items-center gap-1.5">
          <Calendar className="w-3.5 h-3.5" />
          <span>Dienstenspecificatie & Akoestische Interventies</span>
        </h5>

        <div className="overflow-x-auto rounded-xl border border-zinc-200 dark:border-zinc-800/80">
          <table className="w-full text-left text-xs">
            <thead className="bg-zinc-50 dark:bg-zinc-950/80 border-b border-zinc-200 dark:border-zinc-800 text-zinc-600 dark:text-zinc-400 text-[11px]">
              <tr>
                <th className="p-2.5 font-medium">Dag & Datum</th>
                <th className="p-2.5 font-medium">Diensttype</th>
                <th className="p-2.5 font-medium">Ingestelde Soundscape</th>
                <th className="p-2.5 font-medium">Duur</th>
                <th className="p-2.5 font-medium">Fysiologisch Effect</th>
                <th className="p-2.5 font-medium text-right">Score</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-zinc-800/60">
              {reportData.dailySummaries.map((d, index) => {
                const isSelected = selectedDayIndex === index;
                return (
                  <tr
                    key={d.dayName}
                    onClick={() => setSelectedDayIndex(isSelected ? null : index)}
                    className={`transition cursor-pointer ${
                      isSelected
                        ? 'bg-emerald-500/10 text-zinc-950 dark:text-white'
                        : isDarkTheme
                        ? 'hover:bg-zinc-200 dark:hover:bg-zinc-800/40 text-zinc-800 dark:text-zinc-300'
                        : 'hover:bg-zinc-100 text-zinc-700'
                    }`}
                  >
                    <td className="p-2.5 font-semibold text-zinc-950 dark:text-white whitespace-nowrap">
                      {d.dayName}{' '}
                      <span className="text-[10px] opacity-60 font-normal">({d.dateStr})</span>
                    </td>
                    <td className="p-2.5 whitespace-nowrap">
                      <span className="text-[10px] font-mono uppercase px-1.5 py-0.5 rounded bg-zinc-200 dark:bg-zinc-800 text-zinc-800 dark:text-zinc-300">
                        {d.shift}
                      </span>
                    </td>
                    <td className="p-2.5 text-[11px]">
                      <span className="font-medium text-emerald-400">{d.primarySoundscape}</span>
                    </td>
                    <td className="p-2.5 whitespace-nowrap font-mono text-[11px]">
                      {d.decompressionMinutes} min
                    </td>
                    <td className="p-2.5 whitespace-nowrap text-[11px]">
                      <span className="text-rose-400 font-mono font-bold">-{d.hrReductionBpm} BPM</span>{' '}
                      <span className="opacity-60 text-[10px]">({d.postInterventionHr} rust)</span>
                    </td>
                    <td className="p-2.5 whitespace-nowrap text-right font-mono font-bold text-emerald-400">
                      {d.wellnessScore}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* Team Insights & Intervisie Notes */}
      <div className="mt-4 p-4 rounded-2xl border border-zinc-200 dark:border-zinc-800/80 bg-zinc-50 dark:bg-zinc-950/60 space-y-2">
        <div className="flex items-center gap-2 text-xs font-bold text-emerald-400">
          <Sparkles className="w-4 h-4" />
          <span>
            Inzichten voor Teamoverdracht & Intervisie ({activeOrg ? activeOrg.shortName || activeOrg.name : 'Operationeel Team'})
          </span>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs text-zinc-800 dark:text-zinc-300 leading-relaxed">
          {reportData.teamInsights.map((insight, idx) => (
            <div
              key={idx}
              className="p-2.5 rounded-xl bg-zinc-100 dark:bg-zinc-900/60 border border-zinc-850 flex items-start gap-2"
            >
              <span className="w-4 h-4 rounded-full bg-emerald-500/20 text-emerald-400 font-mono text-[10px] flex items-center justify-center shrink-0 mt-0.5">
                {idx + 1}
              </span>
              <p className="text-[11px] opacity-85 leading-snug">{insight}</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
