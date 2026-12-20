const CACHE_TTL_MS = 5 * 60 * 1000;
const memoryCache = new Map();

/**
 * Fetches public GitHub user metadata and recently updated non-fork repositories.
 * Gracefully falls back when rate-limited, offline, or aborted.
 */
export async function fetchGithubActivity(username, externalSignal) {
  const cached = memoryCache.get(username);
  if (cached && Date.now() - cached.timestamp < CACHE_TTL_MS) {
    return cached.payload;
  }

  const controller = new AbortController();
  const timeoutId = window.setTimeout(() => controller.abort(), 8000);

  const onExternalAbort = () => controller.abort();
  if (externalSignal) {
    if (externalSignal.aborted) {
      window.clearTimeout(timeoutId);
      return { source: 'fallback', profile: null, repos: [] };
    }
    externalSignal.addEventListener('abort', onExternalAbort, { once: true });
  }

  try {
    const [userRes, reposRes] = await Promise.all([
      fetch(`https://api.github.com/users/${encodeURIComponent(username)}`, {
        signal: controller.signal,
        headers: { Accept: 'application/vnd.github+json' },
      }),
      fetch(
        `https://api.github.com/users/${encodeURIComponent(username)}/repos?sort=updated&per_page=8&type=owner`,
        {
          signal: controller.signal,
          headers: { Accept: 'application/vnd.github+json' },
        }
      ),
    ]);

    if (!userRes.ok || !reposRes.ok) {
      return { source: 'fallback', profile: null, repos: [] };
    }

    const userData = await userRes.json();
    const reposData = await reposRes.json();

    const repos = Array.isArray(reposData)
      ? reposData
          .filter((repo) => !repo.fork)
          .slice(0, 6)
          .map((repo) => ({
            id: repo.id,
            name: repo.name,
            description: repo.description,
            language: repo.language,
            stars: repo.stargazers_count ?? 0,
            updatedAt: repo.pushed_at || repo.updated_at,
            url: repo.html_url,
          }))
      : [];

    const payload = {
      source: 'live',
      profile: {
        publicRepos: userData.public_repos,
        followers: userData.followers,
        htmlUrl: userData.html_url,
      },
      repos,
    };

    memoryCache.set(username, { timestamp: Date.now(), payload });
    return payload;
  } catch {
    return { source: 'fallback', profile: null, repos: [] };
  } finally {
    window.clearTimeout(timeoutId);
    if (externalSignal) {
      externalSignal.removeEventListener('abort', onExternalAbort);
    }
  }
}
