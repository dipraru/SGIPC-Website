import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { ArrowUpRight, Calendar, Clock, Globe2, RefreshCcw, AlertTriangle, Trophy, Info } from 'lucide-react';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

const PLATFORM_STYLES = {
  Codeforces: {
    badge: 'bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-300',
    border: 'border-blue-500'
  },
  Codechef: {
    badge: 'bg-orange-100 text-orange-700 dark:bg-orange-900/30 dark:text-orange-300',
    border: 'border-orange-500'
  },
  Atcoder: {
    badge: 'bg-emerald-100 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-300',
    border: 'border-emerald-500'
  }
};

const SOURCE_LABELS = {
  codeforces: 'Codeforces',
  codechef: 'CodeChef',
  atcoder: 'AtCoder'
};

const STATUS_STYLES = {
  upcoming: {
    label: 'Starts Soon',
    border: 'border-primary-500',
    chip: 'bg-primary-100 text-primary-700 dark:bg-primary-900/30 dark:text-primary-300'
  },
  running: {
    label: 'In Progress',
    border: 'border-green-500',
    chip: 'bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-300'
  },
  recent: {
    label: 'Recently Ended',
    border: 'border-slate-400 dark:border-slate-600',
    chip: 'bg-slate-100 text-slate-700 dark:bg-slate-900/30 dark:text-slate-300'
  }
};

const formatDuration = (seconds) => {
  const totalMinutes = Math.round(Number(seconds || 0) / 60);
  if (!Number.isFinite(totalMinutes) || totalMinutes <= 0) return 'Unknown';

  const days = Math.floor(totalMinutes / (60 * 24));
  const hours = Math.floor((totalMinutes % (60 * 24)) / 60);
  const minutes = totalMinutes % 60;
  const parts = [];

  if (days) parts.push(`${days}d`);
  if (hours) parts.push(`${hours}h`);
  if (minutes) parts.push(`${minutes}m`);

  return parts.join(' ') || 'Under 1m';
};

const formatDateTime = (date) => {
  return new Intl.DateTimeFormat(undefined, {
    weekday: 'short',
    month: 'short',
    day: 'numeric',
    hour: 'numeric',
    minute: 'numeric'
  }).format(date);
};

const formatRelativeTime = (targetDate) => {
  const now = Date.now();
  const diffMs = targetDate.getTime() - now;
  const isPast = diffMs < 0;
  const absMinutes = Math.round(Math.abs(diffMs) / 60000);

  if (absMinutes < 1) return isPast ? 'just ended' : 'starting soon';
  if (absMinutes < 60) return `${absMinutes}m ${isPast ? 'ago' : 'from now'}`;

  const hours = Math.floor(absMinutes / 60);
  const minutes = absMinutes % 60;

  if (hours < 24) {
    const minPart = minutes ? ` ${minutes}m` : '';
    return `${hours}h${minPart} ${isPast ? 'ago' : 'from now'}`;
  }

  const days = Math.floor(hours / 24);
  const remainingHours = hours % 24;
  const hourPart = remainingHours ? ` ${remainingHours}h` : '';
  return `${days}d${hourPart} ${isPast ? 'ago' : 'from now'}`;
};

const normalisePlatform = (site) => {
  if (!site) return 'Unknown';
  if (site.toLowerCase().startsWith('codeforces')) return 'Codeforces';
  if (site.toLowerCase().startsWith('codechef')) return 'Codechef';
  if (site.toLowerCase().startsWith('atcoder')) return 'Atcoder';
  return site;
};

const transformContest = (contest) => {
  const start = new Date(contest.startTime || contest.start_time);
  const end = new Date(contest.endTime || contest.end_time);

  if (Number.isNaN(start.getTime()) || Number.isNaN(end.getTime())) {
    return null;
  }

  let status = contest.status;
  if (!status) {
    const now = Date.now();
    status = 'recent';
    if (now < start.getTime()) {
      status = 'upcoming';
    } else if (now >= start.getTime() && now <= end.getTime()) {
      status = 'running';
    }
  }

  return {
    id: contest.id || `${contest.site}-${contest.name}-${contest.start_time}`,
    name: (contest.name || '').trim(),
    platform: normalisePlatform(contest.platform || contest.site),
    site: contest.site,
    start,
    end,
    durationSeconds: Number(contest.durationSeconds ?? contest.duration),
    url: contest.url,
    status
  };
};

const Contests = ({ isAdminView = false }) => {
  const [contests, setContests] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [lastUpdated, setLastUpdated] = useState(null);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [sources, setSources] = useState(null);
  const [warnings, setWarnings] = useState([]);
  const abortControllerRef = useRef();

  const loadContests = useCallback(async ({ silent = false } = {}) => {
    if (abortControllerRef.current) {
      abortControllerRef.current.abort();
    }

    const controller = new AbortController();
    abortControllerRef.current = controller;

    if (silent) {
      setIsRefreshing(true);
    } else {
      setLoading(true);
    }
  setError(null);
  setWarnings([]);
  setSources(null);

    try {
      const response = await fetch(`${API_URL}/contests`, {
        signal: controller.signal
      });

      const payload = await response.json();

      if (!response.ok || payload.success === false) {
        throw new Error(payload.message || `Unexpected status ${response.status}`);
      }

      const prepared = (payload.contests || [])
        .map(transformContest)
        .filter(Boolean);

      prepared.sort((a, b) => a.start.getTime() - b.start.getTime());

      setContests(prepared);
      setLastUpdated(payload.fetchedAt ? new Date(payload.fetchedAt) : new Date());
      setSources(payload.sources || null);
      setWarnings(Array.isArray(payload.warnings) ? payload.warnings : []);
    } catch (err) {
      if (err.name === 'AbortError') {
        return;
      }
      console.error('Error fetching contests:', err);
      setError(err.message || 'Unable to fetch contest data right now. Please try again shortly.');
      setSources(null);
      setWarnings([]);
    } finally {
      if (!controller.signal.aborted) {
        setLoading(false);
        setIsRefreshing(false);
      }
    }
  }, []);

  useEffect(() => {
    loadContests();
    return () => {
      if (abortControllerRef.current) {
        abortControllerRef.current.abort();
      }
    };
  }, [loadContests]);

  const sections = useMemo(() => {
    const upcoming = [];
    const running = [];
    const recent = [];

    contests.forEach((contest) => {
      if (contest.status === 'upcoming') {
        upcoming.push(contest);
      } else if (contest.status === 'running') {
        running.push(contest);
      } else {
        recent.push(contest);
      }
    });

    upcoming.sort((a, b) => a.start.getTime() - b.start.getTime());
    running.sort((a, b) => a.start.getTime() - b.start.getTime());
    recent.sort((a, b) => b.end.getTime() - a.end.getTime());

    return {
      upcoming,
      running,
      recent: recent.slice(0, 100)
    };
  }, [contests]);

  const headline = isAdminView ? 'Contest Intelligence' : 'Contest Hub';
  const subline = isAdminView
    ? 'Monitor live competitive programming contests across Codeforces, CodeChef, and AtCoder.'
    : 'Track upcoming, running, and recently finished contests from leading platforms.';

  const renderSection = (title, data, description, statusKey) => {
    const countLabel = data.length === 1 ? '1 contest' : `${data.length} contests`;

    return (
      <section className="mb-12" aria-label={title} key={statusKey}>
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-3 mb-4">
          <div>
            <div className="flex items-center space-x-2">
              <Trophy className="h-5 w-5 text-primary-500" />
              <h2 className="text-2xl font-bold text-light-900 dark:text-dark-50">{title}</h2>
            </div>
            <p className="text-sm text-light-600 dark:text-dark-400 mt-1">{description}</p>
          </div>
          <span className="text-xs font-semibold uppercase tracking-wide text-light-500 dark:text-dark-500">
            {countLabel}
          </span>
        </div>

        {data.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-light-300 dark:border-dark-700 bg-white/60 dark:bg-dark-900/40 p-8 text-center">
            <p className="text-light-600 dark:text-dark-400">Nothing to show right now. Check back soon.</p>
          </div>
        ) : (
          <div className="grid gap-6 md:grid-cols-2 xl:grid-cols-3">
            {data.map((contest) => {
              const statusStyles = STATUS_STYLES[statusKey];
              const platformKey = contest.platform;
              const platformStyles = PLATFORM_STYLES[platformKey] || {
                badge: 'bg-slate-100 text-slate-700 dark:bg-slate-900/30 dark:text-slate-300',
                border: 'border-slate-400 dark:border-slate-600'
              };

              return (
                <article
                  key={contest.id}
                  className={`relative overflow-hidden rounded-2xl bg-white dark:bg-dark-800 shadow-lg transition-transform duration-200 hover:-translate-y-1 border border-light-200 dark:border-dark-700 border-l-4 ${
                    statusStyles?.border || platformStyles.border
                  }`}
                >
                  <div className="p-6 space-y-5">
                    <div className="flex items-center justify-between">
                      <span
                        className={`inline-flex items-center space-x-2 rounded-full px-3 py-1 text-xs font-semibold ${platformStyles.badge}`}
                      >
                        <Globe2 className="h-3.5 w-3.5" />
                        <span>{contest.platform}</span>
                      </span>
                      {statusStyles && (
                        <span className={`text-xs font-semibold rounded-full px-2.5 py-1 ${statusStyles.chip}`}>
                          {statusStyles.label}
                        </span>
                      )}
                    </div>

                    <div>
                      <h3 className="text-xl font-semibold text-light-900 dark:text-dark-50 leading-tight">
                        {contest.name}
                      </h3>
                      <p className="text-sm text-light-600 dark:text-dark-400 mt-1">
                        {statusKey === 'upcoming' && `Starts ${formatRelativeTime(contest.start)}`}
                        {statusKey === 'running' && `Ends ${formatRelativeTime(contest.end)}`}
                        {statusKey === 'recent' && `Ended ${formatRelativeTime(contest.end)}`}
                      </p>
                    </div>

                    <dl className="space-y-3 text-sm text-light-700 dark:text-dark-300">
                      <div className="flex items-center space-x-3">
                        <Calendar className="h-4 w-4 text-primary-500" />
                        <div>
                          <dt className="text-xs uppercase tracking-wide text-light-500 dark:text-dark-500">Start</dt>
                          <dd>{formatDateTime(contest.start)}</dd>
                        </div>
                      </div>
                      <div className="flex items-center space-x-3">
                        <Clock className="h-4 w-4 text-primary-500" />
                        <div>
                          <dt className="text-xs uppercase tracking-wide text-light-500 dark:text-dark-500">Duration</dt>
                          <dd>{formatDuration(contest.durationSeconds)}</dd>
                        </div>
                      </div>
                    </dl>

                    <a
                      href={contest.url}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center space-x-2 text-sm font-semibold text-primary-600 dark:text-primary-400 hover:underline"
                    >
                      <span>View on {contest.platform}</span>
                      <ArrowUpRight className="h-4 w-4" />
                    </a>
                  </div>
                  <div className="absolute inset-x-0 bottom-0 h-1 bg-gradient-to-r from-transparent via-primary-500/40 to-transparent"></div>
                </article>
              );
            })}
          </div>
        )}
      </section>
    );
  };

  return (
    <div className="min-h-screen bg-light-50 dark:bg-dark-950 pt-20 pb-16 px-4">
      <div className="max-w-7xl mx-auto">
        <header className="mb-10 flex flex-col md:flex-row md:items-center md:justify-between gap-4">
          <div>
            <p className="text-sm text-primary-500 font-semibold uppercase tracking-wide">Competitive Programming</p>
            <h1 className="text-4xl font-extrabold text-light-900 dark:text-dark-50 mt-2">{headline}</h1>
            <p className="text-base text-light-600 dark:text-dark-400 mt-2 max-w-2xl">{subline}</p>
          </div>
          <div className="flex items-center space-x-3">
            {lastUpdated && (
              <div className="text-xs text-light-500 dark:text-dark-500">
                <p className="font-semibold uppercase tracking-wide">Last updated</p>
                <p>{formatDateTime(lastUpdated)}</p>
              </div>
            )}
            <button
              onClick={() => loadContests({ silent: true })}
              className="inline-flex items-center space-x-2 rounded-lg border border-primary-500 px-4 py-2 text-sm font-semibold text-primary-600 dark:text-primary-400 hover:bg-primary-50 dark:hover:bg-primary-900/20 transition-colors"
              disabled={isRefreshing}
            >
              <RefreshCcw className={`h-4 w-4 ${isRefreshing ? 'animate-spin' : ''}`} />
              <span>{isRefreshing ? 'Refreshing' : 'Refresh'}</span>
            </button>
          </div>
        </header>

        {loading ? (
          <div className="flex flex-col items-center justify-center py-24 text-center">
            <div className="h-12 w-12 border-4 border-primary-500 border-t-transparent rounded-full animate-spin mb-6"></div>
            <p className="text-lg font-semibold text-light-700 dark:text-dark-300">Fetching contest schedule…</p>
            <p className="text-sm text-light-500 dark:text-dark-500 mt-2">Aggregating data from Codeforces, CodeChef, and AtCoder.</p>
          </div>
        ) : error ? (
          <div className="rounded-2xl border border-red-200 dark:border-red-900/40 bg-red-50/70 dark:bg-red-900/20 p-8">
            <div className="flex items-start space-x-3">
              <AlertTriangle className="h-6 w-6 text-red-500 mt-1" />
              <div>
                <h2 className="text-lg font-semibold text-red-600 dark:text-red-300">Unable to load contests</h2>
                <p className="text-sm text-red-600/80 dark:text-red-300/80 mt-1">{error}</p>
                <button
                  onClick={() => loadContests()}
                  className="mt-4 inline-flex items-center space-x-2 rounded-lg bg-red-500 text-white px-4 py-2 text-sm font-semibold hover:bg-red-600 transition-colors"
                >
                  <RefreshCcw className="h-4 w-4" />
                  <span>Try again</span>
                </button>
              </div>
            </div>
          </div>
        ) : (
          <div className="space-y-12">
            {sources && (
              <div className="rounded-2xl border border-light-200 dark:border-dark-800 bg-white dark:bg-dark-900/40 p-6">
                <h2 className="text-sm font-semibold uppercase tracking-wide text-light-500 dark:text-dark-500 mb-4">Source Status</h2>
                <div className="grid gap-4 sm:grid-cols-3">
                  {Object.entries(sources).map(([key, summary]) => (
                    <div key={key} className="rounded-xl border border-light-200 dark:border-dark-800 bg-light-50 dark:bg-dark-800/60 p-4">
                      <p className="text-xs uppercase tracking-wide text-light-500 dark:text-dark-500 mb-1">{SOURCE_LABELS[key] || key}</p>
                      <p className={`text-lg font-semibold ${summary.status === 'ok' ? 'text-green-600 dark:text-green-400' : summary.status === 'error' ? 'text-red-600 dark:text-red-400' : 'text-light-900 dark:text-dark-50'}`}>
                        {summary.status === 'ok' ? 'Operational' : summary.status === 'error' ? 'Error' : 'Pending'}
                      </p>
                      <p className="text-sm text-light-600 dark:text-dark-400">Contests: {summary.contests}</p>
                      {summary.message && (
                        <p className="mt-2 text-xs text-red-500 dark:text-red-400">{summary.message}</p>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            )}

            {warnings.length > 0 && (
              <div className="rounded-2xl border border-yellow-200 dark:border-yellow-900/40 bg-yellow-50/80 dark:bg-yellow-900/20 p-4 flex items-start space-x-3">
                <Info className="h-5 w-5 text-yellow-600 dark:text-yellow-300 mt-0.5" />
                <div>
                  <h3 className="text-sm font-semibold text-yellow-700 dark:text-yellow-300">Partial data</h3>
                  <ul className="mt-1 space-y-1">
                    {warnings.map((warning, index) => (
                      <li key={`${warning.source}-${index}`} className="text-xs text-yellow-700/90 dark:text-yellow-200/90">
                        {warning.source}: {warning.message}
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            )}

            {renderSection(
              'Upcoming Contests',
              sections.upcoming,
              'Lock these dates and be ready before the timer starts.',
              'upcoming'
            )}
            {renderSection(
              'Running Contests',
              sections.running,
              'Contests that are live right now—jump in if you are registered.',
              'running'
            )}
            {renderSection(
              'Recent Contests',
              sections.recent,
              'A historical log of the last 100 contests across the platforms.',
              'recent'
            )}
          </div>
        )}
      </div>
    </div>
  );
};

export default Contests;
