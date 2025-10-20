import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { ArrowUpRight, Calendar, Clock, Globe2, RefreshCcw, AlertTriangle, Trophy, Info, Filter, TrendingUp, Zap, CheckCircle2 } from 'lucide-react';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

const PLATFORM_STYLES = {
  Codeforces: {
    badge: 'bg-blue-600 text-white',
    border: 'border-blue-500'
  },
  Codechef: {
    badge: 'bg-orange-600 text-white',
    border: 'border-orange-500'
  }
};

const SOURCE_LABELS = {
  codeforces: 'Codeforces',
  codechef: 'CodeChef'
};

const STATUS_STYLES = {
  upcoming: {
    label: 'Upcoming',
    icon: Zap,
    chip: 'bg-primary-600 text-white'
  },
  running: {
    label: 'Live',
    icon: TrendingUp,
    chip: 'bg-green-600 text-white'
  },
  recent: {
    label: 'Ended',
    icon: CheckCircle2,
    chip: 'bg-slate-500 text-white'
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

// Live countdown component
const LiveCountdown = ({ targetDate, prefix = '' }) => {
  const [timeLeft, setTimeLeft] = useState('');

  useEffect(() => {
    const updateCountdown = () => {
      const now = Date.now();
      const diff = targetDate.getTime() - now;

      if (diff <= 0) {
        setTimeLeft('started');
        return;
      }

      const days = Math.floor(diff / (1000 * 60 * 60 * 24));
      const hours = Math.floor((diff % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
      const minutes = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));
      const seconds = Math.floor((diff % (1000 * 60)) / 1000);

      if (days > 0) {
        setTimeLeft(`${days}d ${hours}h ${minutes}m`);
      } else if (hours > 0) {
        setTimeLeft(`${hours}h ${minutes}m ${seconds}s`);
      } else {
        setTimeLeft(`${minutes}m ${seconds}s`);
      }
    };

    updateCountdown();
    const interval = setInterval(updateCountdown, 1000);
    return () => clearInterval(interval);
  }, [targetDate]);

  return <span className="font-mono font-semibold">{prefix}{timeLeft}</span>;
};

// Skeleton loader for cards
const SkeletonCard = () => (
  <div className="relative overflow-hidden rounded-2xl bg-white dark:bg-dark-800 shadow-lg border border-light-200 dark:border-dark-700 animate-pulse">
    <div className="p-6 space-y-5">
      <div className="flex items-center justify-between">
        <div className="h-6 w-24 bg-light-200 dark:bg-dark-700 rounded-full"></div>
        <div className="h-6 w-20 bg-light-200 dark:bg-dark-700 rounded-full"></div>
      </div>
      <div className="space-y-2">
        <div className="h-6 w-3/4 bg-light-200 dark:bg-dark-700 rounded"></div>
        <div className="h-4 w-1/2 bg-light-200 dark:bg-dark-700 rounded"></div>
      </div>
      <div className="space-y-3">
        <div className="h-4 w-full bg-light-200 dark:bg-dark-700 rounded"></div>
        <div className="h-4 w-full bg-light-200 dark:bg-dark-700 rounded"></div>
      </div>
      <div className="h-4 w-32 bg-light-200 dark:bg-dark-700 rounded"></div>
    </div>
  </div>
);

const normalisePlatform = (site) => {
  if (!site) return 'Unknown';
  if (site.toLowerCase().startsWith('codeforces')) return 'Codeforces';
  if (site.toLowerCase().startsWith('codechef')) return 'Codechef';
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
  const [selectedPlatform, setSelectedPlatform] = useState('all');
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

    const filtered = selectedPlatform === 'all' 
      ? contests 
      : contests.filter(c => c.platform.toLowerCase() === selectedPlatform.toLowerCase());

    filtered.forEach((contest) => {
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
  }, [contests, selectedPlatform]);

  const headline = isAdminView ? 'Contest Intelligence' : 'Contest Hub';
  const subline = isAdminView
    ? 'Monitor live competitive programming contests across Codeforces and CodeChef.'
    : 'Track upcoming, running, and recently finished contests from leading platforms.';

  const renderSection = (title, data, description, statusKey) => {
    const countLabel = data.length === 1 ? '1 contest' : `${data.length} contests`;
    const statusStyles = STATUS_STYLES[statusKey];
    const StatusIcon = statusStyles?.icon || Trophy;

    return (
      <section className="mb-12" aria-label={title} key={statusKey}>
        <div className="flex items-center justify-between mb-4">
          <div>
            <div className="flex items-center space-x-2 mb-1">
              <StatusIcon className="h-5 w-5 text-primary-600 dark:text-primary-400" />
              <h2 className="text-2xl font-bold text-light-900 dark:text-dark-50">{title}</h2>
            </div>
            <p className="text-sm text-light-600 dark:text-dark-400">{description}</p>
          </div>
          <span className="text-sm font-medium text-light-600 dark:text-dark-400">
            {countLabel}
          </span>
        </div>

        {data.length === 0 ? (
          <div className="rounded-xl border-2 border-dashed border-light-300 dark:border-dark-700 bg-white dark:bg-dark-900 p-12 text-center">
            <StatusIcon className="h-10 w-10 mx-auto mb-3 text-light-400 dark:text-dark-600" />
            <p className="text-base font-medium text-light-600 dark:text-dark-400">No contests available</p>
            <p className="text-sm text-light-500 dark:text-dark-500 mt-1">Check back later</p>
          </div>
        ) : (
          <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
            {data.map((contest) => {
              const platformKey = contest.platform;
              const platformStyles = PLATFORM_STYLES[platformKey] || {
                badge: 'bg-gradient-to-r from-slate-500 to-slate-600 text-white shadow-lg shadow-slate-500/20',
                border: 'border-slate-400'
              };

              // Calculate progress for running contests
              const progress = statusKey === 'running' 
                ? Math.min(100, ((Date.now() - contest.start.getTime()) / (contest.end.getTime() - contest.start.getTime())) * 100)
                : 0;

              return (
                <article
                  key={contest.id}
                  className="rounded-lg bg-white dark:bg-dark-800 shadow-md hover:shadow-lg transition-shadow border border-light-200 dark:border-dark-700"
                >
                  <div className="p-5 space-y-4">
                    {/* Header */}
                    <div className="flex items-start justify-between gap-2">
                      <span className={`inline-flex items-center space-x-1.5 rounded-lg px-2.5 py-1 text-xs font-semibold ${platformStyles.badge}`}>
                        <Globe2 className="h-3 w-3" />
                        <span>{contest.platform}</span>
                      </span>
                      {statusStyles && (
                        <span className={`inline-flex items-center space-x-1 text-xs font-semibold rounded-lg px-2.5 py-1 ${statusStyles.chip}`}>
                          <StatusIcon className="h-3 w-3" />
                          <span>{statusStyles.label}</span>
                        </span>
                      )}
                    </div>

                    {/* Title */}
                    <div>
                      <h3 className="text-lg font-semibold text-light-900 dark:text-dark-50 line-clamp-2 mb-2">
                        {contest.name}
                      </h3>
                      <div className="text-sm font-medium text-primary-600 dark:text-primary-400 flex items-center space-x-1.5">
                        <Clock className="h-3.5 w-3.5" />
                        {statusKey === 'upcoming' && (
                          <LiveCountdown targetDate={contest.start} prefix="Starts in " />
                        )}
                        {statusKey === 'running' && (
                          <LiveCountdown targetDate={contest.end} prefix="Ends in " />
                        )}
                        {statusKey === 'recent' && (
                          <span>{formatRelativeTime(contest.end)}</span>
                        )}
                      </div>
                    </div>

                    {/* Progress bar for running contests */}
                    {statusKey === 'running' && (
                      <div className="space-y-1">
                        <div className="flex justify-between text-xs text-light-600 dark:text-dark-400">
                          <span>Progress</span>
                          <span className="font-medium">{Math.round(progress)}%</span>
                        </div>
                        <div className="h-1.5 bg-light-200 dark:bg-dark-700 rounded-full overflow-hidden">
                          <div 
                            className="h-full bg-green-500 rounded-full transition-all duration-1000"
                            style={{ width: `${progress}%` }}
                          ></div>
                        </div>
                      </div>
                    )}

                    {/* Details */}
                    <div className="grid grid-cols-2 gap-3 text-sm">
                      <div>
                        <dt className="text-xs text-light-500 dark:text-dark-500 mb-0.5">Start</dt>
                        <dd className="font-medium text-light-900 dark:text-dark-100">{formatDateTime(contest.start)}</dd>
                      </div>
                      <div>
                        <dt className="text-xs text-light-500 dark:text-dark-500 mb-0.5">Duration</dt>
                        <dd className="font-medium text-light-900 dark:text-dark-100">{formatDuration(contest.durationSeconds)}</dd>
                      </div>
                    </div>

                    {/* Link */}
                    <a
                      href={contest.url}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center space-x-1.5 text-sm font-medium text-primary-600 dark:text-primary-400 hover:underline"
                    >
                      <span>Visit Contest</span>
                      <ArrowUpRight className="h-3.5 w-3.5" />
                    </a>
                  </div>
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
        {/* Header */}
        <header className="mb-10">
          <div className="mb-6">
            <div className="flex items-center space-x-2 text-sm text-primary-600 dark:text-primary-400 font-semibold mb-2">
              <Trophy className="h-4 w-4" />
              <span>Competitive Programming</span>
            </div>
            <h1 className="text-4xl font-bold text-light-900 dark:text-dark-50 mb-2">
              {headline}
            </h1>
            <p className="text-base text-light-600 dark:text-dark-400">{subline}</p>
          </div>

          {/* Filter and Refresh Bar */}
          <div className="flex flex-col lg:flex-row items-center justify-between gap-4 p-4 rounded-xl bg-white dark:bg-dark-900 shadow-md border border-light-200 dark:border-dark-800">
            {/* Platform Filter */}
            <div className="flex items-center space-x-3 flex-wrap justify-center lg:justify-start">
              <div className="flex items-center space-x-2 text-sm font-medium text-light-700 dark:text-dark-300">
                <Filter className="h-4 w-4" />
                <span>Filter:</span>
              </div>
              {['all', 'Codeforces', 'Codechef'].map((platform) => (
                <button
                  key={platform}
                  onClick={() => setSelectedPlatform(platform)}
                  className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
                    selectedPlatform === platform
                      ? 'bg-primary-600 text-white'
                      : 'bg-light-100 dark:bg-dark-800 text-light-700 dark:text-dark-300 hover:bg-light-200 dark:hover:bg-dark-700'
                  }`}
                >
                  {platform === 'all' ? 'All Platforms' : platform}
                </button>
              ))}
            </div>

            {/* Status Info and Refresh */}
            <div className="flex items-center space-x-4">
              {lastUpdated && (
                <div className="text-xs text-light-500 dark:text-dark-500 text-center lg:text-right">
                  <p className="font-medium">Last Updated</p>
                  <p>{formatDateTime(lastUpdated)}</p>
                </div>
              )}
              <button
                onClick={() => loadContests({ silent: true })}
                className="inline-flex items-center space-x-2 rounded-lg bg-primary-600 px-4 py-2 text-sm font-medium text-white hover:bg-primary-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                disabled={isRefreshing}
              >
                <RefreshCcw className={`h-4 w-4 ${isRefreshing ? 'animate-spin' : ''}`} />
                <span>{isRefreshing ? 'Refreshing...' : 'Refresh'}</span>
              </button>
            </div>
          </div>
        </header>

        {loading ? (
          <div className="flex flex-col items-center justify-center py-20 text-center">
            <div className="h-12 w-12 border-4 border-primary-500 border-t-transparent rounded-full animate-spin mb-4"></div>
            <p className="text-lg font-semibold text-light-700 dark:text-dark-300">Loading contests...</p>
            <p className="text-sm text-light-500 dark:text-dark-500 mt-2">Fetching data from Codeforces and CodeChef</p>
          </div>
        ) : error ? (
          <div className="rounded-xl border border-red-200 dark:border-red-900/40 bg-red-50 dark:bg-red-900/20 p-6">
            <div className="flex items-start space-x-3">
              <AlertTriangle className="h-6 w-6 text-red-500 flex-shrink-0 mt-0.5" />
              <div className="flex-1">
                <h2 className="text-lg font-semibold text-red-700 dark:text-red-300">Unable to Load Contests</h2>
                <p className="text-sm text-red-600 dark:text-red-400 mt-1">{error}</p>
                <button
                  onClick={() => loadContests()}
                  className="mt-4 inline-flex items-center space-x-2 rounded-lg bg-red-600 text-white px-4 py-2 text-sm font-medium hover:bg-red-700 transition-colors"
                >
                  <RefreshCcw className="h-4 w-4" />
                  <span>Retry</span>
                </button>
              </div>
            </div>
          </div>
        ) : (
          <div className="space-y-8">
            {sources && (
              <div className="rounded-xl border border-light-200 dark:border-dark-800 bg-white dark:bg-dark-900 p-6">
                <h2 className="text-lg font-semibold text-light-900 dark:text-dark-50 mb-4">Data Sources Status</h2>
                <div className="grid gap-4 sm:grid-cols-2">
                  {Object.entries(sources).map(([key, summary]) => {
                    const isOk = summary.status === 'ok';
                    const isError = summary.status === 'error';
                    return (
                      <div key={key} className={`rounded-lg border p-4 ${isOk ? 'border-green-200 dark:border-green-900/40 bg-green-50 dark:bg-green-900/10' : isError ? 'border-red-200 dark:border-red-900/40 bg-red-50 dark:bg-red-900/10' : 'border-light-200 dark:border-dark-800 bg-light-50 dark:bg-dark-800'}`}>
                        <div className="flex items-center justify-between mb-2">
                          <p className="text-sm font-semibold text-light-700 dark:text-dark-300">{SOURCE_LABELS[key] || key}</p>
                          <div className={`h-2.5 w-2.5 rounded-full ${isOk ? 'bg-green-500' : isError ? 'bg-red-500' : 'bg-yellow-500'}`}></div>
                        </div>
                        <p className={`text-lg font-semibold ${isOk ? 'text-green-700 dark:text-green-400' : isError ? 'text-red-700 dark:text-red-400' : 'text-light-900 dark:text-dark-50'} mb-1`}>
                          {isOk ? 'Operational' : isError ? 'Unavailable' : 'Pending'}
                        </p>
                        <p className="text-sm text-light-600 dark:text-dark-400">
                          {summary.contests} {summary.contests === 1 ? 'Contest' : 'Contests'}
                        </p>
                        {summary.message && (
                          <p className="mt-2 text-xs text-red-600 dark:text-red-400">{summary.message}</p>
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>
            )}

            {warnings.length > 0 && (
              <div className="rounded-xl border border-yellow-200 dark:border-yellow-900/40 bg-yellow-50 dark:bg-yellow-900/20 p-4">
                <div className="flex items-start space-x-3">
                  <Info className="h-5 w-5 text-yellow-600 dark:text-yellow-400 flex-shrink-0 mt-0.5" />
                  <div>
                    <h3 className="text-sm font-semibold text-yellow-800 dark:text-yellow-300 mb-1">Partial Data Warning</h3>
                    <p className="text-xs text-yellow-700 dark:text-yellow-400 mb-2">Some data sources encountered issues.</p>
                    <ul className="space-y-1">
                      {warnings.map((warning, index) => (
                        <li key={`${warning.source}-${index}`} className="text-xs text-yellow-700 dark:text-yellow-300">
                          <strong>{warning.source}:</strong> {warning.message}
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>
              </div>
            )}

            {renderSection(
              'Running Contests',
              sections.running,
              'Contests that are live right now—jump in if you are registered.',
              'running'
            )}
            {renderSection(
              'Upcoming Contests',
              sections.upcoming,
              'Lock these dates and be ready before the timer starts.',
              'upcoming'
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
