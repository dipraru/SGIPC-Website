import express from 'express';
import https from 'https';

const router = express.Router();

const CACHE_TTL_MS = 5 * 60 * 1000; // 5 minutes
const REQUEST_TIMEOUT_MS = 12_000;

let cache = {
  expiresAt: 0,
  payload: null
};

const requestJson = (url) => new Promise((resolve, reject) => {
  const request = https.request(
    url,
    {
      method: 'GET',
      timeout: REQUEST_TIMEOUT_MS,
      headers: {
        'User-Agent': 'SGIPC-Contest-Aggregator/1.0',
        Accept: 'application/json'
      }
    },
    (response) => {
      const { statusCode } = response;
      let raw = '';

      response.setEncoding('utf8');
      response.on('data', (chunk) => { raw += chunk; });
      response.on('end', () => {
        if (!statusCode || statusCode < 200 || statusCode >= 300) {
          return reject(new Error(`HTTP ${statusCode} from ${url}`));
        }
        try {
          const payload = JSON.parse(raw);
          return resolve(payload);
        } catch (error) {
          return reject(new Error(`Invalid JSON from ${url}: ${error.message}`));
        }
      });
    }
  );

  request.on('error', reject);
  request.on('timeout', () => {
    request.destroy(new Error(`Request to ${url} timed out after ${REQUEST_TIMEOUT_MS}ms`));
  });
  request.end();
});

const buildContest = ({
  id,
  name,
  platform,
  start,
  end,
  durationSeconds,
  url,
  status
}) => {
  const startTime = new Date(start);
  const endTime = new Date(end);

  if (Number.isNaN(startTime.getTime()) || Number.isNaN(endTime.getTime())) {
    return null;
  }

  const resolvedStatus = status || (() => {
    const now = Date.now();
    if (now < startTime.getTime()) return 'upcoming';
    if (now >= startTime.getTime() && now <= endTime.getTime()) return 'running';
    return 'recent';
  })();

  return {
    id,
    name: name?.trim() || 'Untitled Contest',
    platform,
    startTime: startTime.toISOString(),
    endTime: endTime.toISOString(),
    durationSeconds: Number.isFinite(durationSeconds) ? durationSeconds : Math.max(0, Math.round((endTime - startTime) / 1000)),
    url,
    status: resolvedStatus
  };
};

const fetchCodeforces = async () => {
  const payload = await requestJson('https://codeforces.com/api/contest.list?gym=false');
  if (payload.status !== 'OK' || !Array.isArray(payload.result)) {
    throw new Error('Codeforces API returned an unexpected response');
  }

  const nowSeconds = Math.floor(Date.now() / 1000);

  return payload.result
    .filter((contest) => typeof contest.id === 'number' && typeof contest.startTimeSeconds === 'number')
    .map((contest) => {
      const start = contest.startTimeSeconds * 1000;
      const end = (contest.startTimeSeconds + (contest.durationSeconds || 0)) * 1000;
      const status = contest.phase === 'BEFORE'
        ? 'upcoming'
        : contest.phase === 'CODING'
          ? 'running'
          : 'recent';

      return buildContest({
        id: `codeforces-${contest.id}`,
        name: contest.name,
        platform: 'Codeforces',
        start,
        end,
        durationSeconds: contest.durationSeconds,
        url: `https://codeforces.com/contest/${contest.id}`,
        status
      });
    })
    .filter(Boolean)
    .filter((contest) => {
      const startSeconds = new Date(contest.startTime).getTime() / 1000;
      const endSeconds = new Date(contest.endTime).getTime() / 1000;
      return (
        contest.status === 'upcoming' ||
        contest.status === 'running' ||
        // Keep recent contests from the last 120 days
        endSeconds >= nowSeconds - 120 * 24 * 60 * 60
      );
    });
};

const fetchAtcoder = async () => {
  const payload = await requestJson('https://atcoder.jp/public/api/contests');
  if (!Array.isArray(payload)) {
    throw new Error('AtCoder API returned an unexpected response');
  }

  const now = Date.now();

  return payload
    .filter((contest) => typeof contest.id === 'string' && typeof contest.start_epoch_second === 'number')
    .map((contest) => {
      const start = contest.start_epoch_second * 1000;
      const durationSeconds = contest.duration_second || 0;
      const end = start + durationSeconds * 1000;

      let status = 'recent';
      if (now < start) status = 'upcoming';
      else if (now >= start && now <= end) status = 'running';

      return buildContest({
        id: `atcoder-${contest.id}`,
        name: contest.title,
        platform: 'Atcoder',
        start,
        end,
        durationSeconds,
        url: `https://atcoder.jp/contests/${contest.id}`,
        status
      });
    })
    .filter(Boolean)
    .filter((contest) => {
      const endMs = new Date(contest.endTime).getTime();
      return (
        contest.status === 'upcoming' ||
        contest.status === 'running' ||
        endMs >= now - 120 * 24 * 60 * 60 * 1000
      );
    });
};

const parseCodechefList = (payload) => {
  const parseCollection = (collection = [], status) => collection
    .map((contest) => {
      const startIso = contest.contest_start_date_iso || contest.start_date_iso || contest.start_time;
      const endIso = contest.contest_end_date_iso || contest.end_date_iso || contest.end_time;
      const start = startIso ? new Date(startIso).getTime() : NaN;
      const end = endIso ? new Date(endIso).getTime() : NaN;

      if (Number.isNaN(start) || Number.isNaN(end)) {
        return null;
      }

      return buildContest({
        id: `codechef-${contest.contest_code}`,
        name: contest.contest_name || contest.name,
        platform: 'Codechef',
        start,
        end,
        durationSeconds: Math.round((end - start) / 1000),
        url: `https://www.codechef.com/${contest.contest_code}`,
        status
      });
    })
    .filter(Boolean);

  const future = parseCollection(payload.future_contests, 'upcoming');
  const present = parseCollection(payload.present_contests, 'running');
  const past = parseCollection(payload.past_contests, 'recent');

  return [...future, ...present, ...past];
};

const fetchCodechef = async () => {
  try {
    const payload = await requestJson('https://www.codechef.com/api/list/contests/all');
    if (!payload || typeof payload !== 'object') {
      throw new Error('Unexpected CodeChef response shape');
    }
    const contests = parseCodechefList(payload);
    if (contests.length) {
      return contests;
    }
    throw new Error('CodeChef payload did not contain contest entries');
  } catch (error) {
    // Fallback to kontests.net for CodeChef if the official endpoint fails
    const fallback = await requestJson('https://kontests.net/api/v1/code_chef');
    if (!Array.isArray(fallback)) {
      throw error;
    }
    const now = Date.now();
    const mapped = fallback
      .map((contest) => {
        const start = new Date(contest.start_time).getTime();
        const end = new Date(contest.end_time).getTime();
        if (Number.isNaN(start) || Number.isNaN(end)) {
          return null;
        }

        let status = 'recent';
        if (now < start) status = 'upcoming';
        else if (now >= start && now <= end) status = 'running';

        return buildContest({
          id: `codechef-${contest.name}-${contest.start_time}`,
          name: contest.name,
          platform: 'Codechef',
          start,
          end,
          durationSeconds: Number(contest.duration),
          url: contest.url,
          status
        });
      })
      .filter(Boolean);

    if (!mapped.length) {
      throw error;
    }

    return mapped;
  }
};

router.get('/', async (req, res) => {
  const now = Date.now();

  if (cache.payload && cache.expiresAt > now) {
    return res.json(cache.payload);
  }

  const sourceSummaries = {
    codeforces: { status: 'pending', contests: 0 },
    codechef: { status: 'pending', contests: 0 },
    atcoder: { status: 'pending', contests: 0 }
  };
  const errors = [];

  const results = await Promise.allSettled([
    fetchCodeforces(),
    fetchCodechef(),
    fetchAtcoder()
  ]);

  const [codeforcesResult, codechefResult, atcoderResult] = results;

  const collected = [];

  if (codeforcesResult.status === 'fulfilled') {
    collected.push(...codeforcesResult.value);
    sourceSummaries.codeforces = { status: 'ok', contests: codeforcesResult.value.length };
  } else {
    sourceSummaries.codeforces = { status: 'error', contests: 0, message: codeforcesResult.reason?.message };
    errors.push({ source: 'Codeforces', message: codeforcesResult.reason?.message || 'Unknown error' });
  }

  if (codechefResult.status === 'fulfilled') {
    collected.push(...codechefResult.value);
    sourceSummaries.codechef = { status: 'ok', contests: codechefResult.value.length };
  } else {
    sourceSummaries.codechef = { status: 'error', contests: 0, message: codechefResult.reason?.message };
    errors.push({ source: 'CodeChef', message: codechefResult.reason?.message || 'Unknown error' });
  }

  if (atcoderResult.status === 'fulfilled') {
    collected.push(...atcoderResult.value);
    sourceSummaries.atcoder = { status: 'ok', contests: atcoderResult.value.length };
  } else {
    sourceSummaries.atcoder = { status: 'error', contests: 0, message: atcoderResult.reason?.message };
    errors.push({ source: 'AtCoder', message: atcoderResult.reason?.message || 'Unknown error' });
  }

  if (!collected.length) {
    return res.status(502).json({
      success: false,
      message: 'Failed to retrieve contest data from upstream sources.',
      errors,
      sources: sourceSummaries
    });
  }

  const nowMs = Date.now();
  const upcoming = [];
  const running = [];
  const recent = [];

  collected.forEach((contest) => {
    const start = new Date(contest.startTime).getTime();
    const end = new Date(contest.endTime).getTime();

    if (nowMs < start) {
      upcoming.push(contest);
    } else if (nowMs >= start && nowMs <= end) {
      running.push(contest);
    } else {
      recent.push(contest);
    }
  });

  upcoming.sort((a, b) => new Date(a.startTime) - new Date(b.startTime));
  running.sort((a, b) => new Date(a.endTime) - new Date(b.endTime));
  recent.sort((a, b) => new Date(b.endTime) - new Date(a.endTime));

  const trimmedRecent = recent.slice(0, 100);
  const finalContests = [...upcoming, ...running, ...trimmedRecent];

  const payload = {
    success: true,
    fetchedAt: new Date().toISOString(),
    contests: finalContests,
    sources: sourceSummaries,
    warnings: errors.length && finalContests.length ? errors : undefined
  };

  cache = {
    payload,
    expiresAt: now + CACHE_TTL_MS
  };

  return res.json(payload);
});

export default router;
