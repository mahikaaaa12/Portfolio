import { useEffect, useState } from 'react';
import {
  Activity,
  Code2,
  ExternalLink,
  GitBranch,
  Github,
  Star,
  Utensils,
} from 'lucide-react';
import { projects } from '../../data/projects';
import { codingProfiles, socialLinks } from '../../data/socials';
import { fetchGithubActivity } from '../../services/github';
import { trackEvent } from '../../services/analytics';
import Reveal from '../Reveal';
import SectionHeading from '../SectionHeading';

const FALLBACK_REPOS = projects
  .filter((p) => Boolean(p.githubUrl))
  .slice(0, 6)
  .map((p) => ({
    id: p.id,
    name: p.title,
    description: p.description,
    language: p.technologies[0] || null,
    url: p.githubUrl,
  }));

function ProfileBadgeIcon({ type }) {
  if (type === 'leetcode') {
    return <div className="profile-icon-lc">LC</div>;
  }
  if (type === 'hackerrank') {
    return (
      <Code2
        size={32}
        className="profile-icon profile-icon--hackerrank"
        aria-hidden="true"
      />
    );
  }
  if (type === 'codechef') {
    return (
      <Utensils
        size={32}
        className="profile-icon profile-icon--codechef"
        aria-hidden="true"
      />
    );
  }
  return <Github size={32} className="profile-icon" aria-hidden="true" />;
}

function formatUpdatedDate(isoString) {
  if (!isoString) return null;
  const date = new Date(isoString);
  if (Number.isNaN(date.getTime())) return null;
  return date.toLocaleDateString('en-US', {
    month: 'short',
    year: 'numeric',
  });
}

export default function DeveloperActivitySection() {
  const [activity, setActivity] = useState({
    loading: true,
    source: 'loading', // 'loading' | 'live' | 'fallback'
    profile: null,
    repos: [],
  });

  useEffect(() => {
    const controller = new AbortController();

    fetchGithubActivity('mahikaaaa12', controller.signal).then((result) => {
      if (controller.signal.aborted) return;
      setActivity({
        loading: false,
        source: result.source,
        profile: result.profile,
        repos: result.repos.length > 0 ? result.repos : FALLBACK_REPOS,
      });
    });

    return () => controller.abort();
  }, []);

  const displayedRepos =
    activity.source === 'live' && activity.repos.length > 0
      ? activity.repos
      : FALLBACK_REPOS;

  const isLive = activity.source === 'live';

  return (
    <section
      className="profiles section-shell section-surface-primary"
      id="profiles"
    >
      <SectionHeading label="Activity & Profiles" title="DEVELOPER ACTIVITY" />

      {/* 1. PUBLIC GITHUB REPOSITORIES (LIVE OR GRACEFUL FALLBACK) */}
      <div className="activity-block container">
        <div className="activity-header">
          <div className="activity-title-group">
            <Github size={18} className="activity-head-icon" aria-hidden="true" />
            <h3>Public GitHub Repositories</h3>
            <span
              className={`ui-badge activity-source-badge ${
                isLive ? 'activity-source-badge--live' : 'activity-source-badge--fallback'
              }`}
            >
              <Activity size={11} aria-hidden="true" />
              {activity.loading
                ? 'Syncing GitHub API...'
                : isLive
                  ? 'Live · GitHub API'
                  : 'Verified Portfolio Repositories'}
            </span>
          </div>

          <div className="activity-header-meta">
            {isLive && activity.profile?.publicRepos != null && (
              <span className="activity-stat-text">
                {activity.profile.publicRepos} public repos
              </span>
            )}
            <a
              href={socialLinks.github}
              target="_blank"
              rel="noopener noreferrer"
              className="view-all-link"
              onClick={() =>
                trackEvent('social_profile_click', {
                  platform: 'github',
                  location: 'developer_activity_header',
                })
              }
            >
              @mahikaaaa12 on GitHub ↗
            </a>
          </div>
        </div>

        <div className="repo-grid grid-3">
          {displayedRepos.map((repo, index) => {
            const updatedLabel = formatUpdatedDate(repo.updatedAt);
            return (
              <Reveal key={repo.id || repo.name} delay={index * 0.04}>
                <a
                  href={repo.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="ui-card repo-card"
                >
                  <div className="repo-card-top">
                    <span className="repo-name">
                      <GitBranch size={14} aria-hidden="true" />
                      <span>{repo.name}</span>
                    </span>
                    <ExternalLink size={13} className="repo-ext" aria-hidden="true" />
                  </div>

                  {repo.description && (
                    <p className="repo-desc">{repo.description}</p>
                  )}

                  <div className="repo-meta">
                    {repo.language && (
                      <span className="repo-lang">{repo.language}</span>
                    )}
                    {isLive && typeof repo.stars === 'number' && (
                      <span className="repo-stars">
                        <Star size={12} aria-hidden="true" />
                        {repo.stars}
                      </span>
                    )}
                    {updatedLabel && (
                      <span className="repo-updated">Updated {updatedLabel}</span>
                    )}
                  </div>
                </a>
              </Reveal>
            );
          })}
        </div>
      </div>

      {/* 2. MANUALLY MAINTAINED CODING PROFILES & MILESTONES */}
      <div className="activity-block container">
        <div className="activity-header">
          <div className="activity-title-group">
            <Code2 size={18} className="activity-head-icon" aria-hidden="true" />
            <h3>Coding Profiles &amp; Milestones</h3>
            <span className="ui-badge activity-source-badge">
              Manually Maintained
            </span>
          </div>
        </div>

        <div className="profiles-grid grid-4">
          {codingProfiles.map((profile, index) => (
            <Reveal key={profile.id} className="reveal-fill" delay={index * 0.05}>
              <a
                href={profile.url}
                className="ui-card profile-card"
                target="_blank"
                rel="noopener noreferrer"
                onClick={() =>
                  trackEvent('social_profile_click', {
                    platform: profile.id,
                    location: 'developer_activity',
                  })
                }
              >
                <ProfileBadgeIcon type={profile.iconType} />
                <h3>{profile.name}</h3>
                <p>{profile.subtitle}</p>
                <span className="profile-cta">View Profile →</span>
              </a>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}
