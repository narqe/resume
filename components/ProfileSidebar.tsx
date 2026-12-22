import { jobs, profile } from "@/data/profile";

export function ProfileSidebar({
  lang,
  labels,
  tags,
}: {
  lang: "es" | "en";
  labels: {
    profile: string;
    avatar: string;
    portfolio: string;
    location: string;
    stack: string;
    contact: string;
    currentRole: string;
    newTab: string;
    downloadCv: string;
  };
  tags: string[];
}) {
  const [firstName, ...lastNameParts] = profile.name.split(" ");
  const currentJob = jobs[0];

  return (
    <aside className="profile" aria-label={labels.profile}>
      <div className="profile-main">
        <p className="eyebrow">{labels.portfolio}</p>
        <div className="who">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            className="avatar"
            src="/foto.jpg"
            alt={labels.avatar}
            width={150}
            height={150}
          />
          <div className="identity">
            <h1>
              {firstName} <span className="last">{lastNameParts.join(" ")}</span>
            </h1>
            <p className="role" lang={lang}>
              {profile.title[lang]}
            </p>
          </div>
        </div>
        <p className="location">
          <span className="location-dot" aria-hidden="true" />
          <span className="sr-only">{labels.location}: </span>
          {profile.location}
        </p>
        <div className="current-role">
          <span className="current-role-label">{labels.currentRole}</span>
          <strong>{currentJob.company}</strong>
        </div>
      </div>

      <div className="profile-section">
        <h2 className="eyebrow">{labels.stack}</h2>
        <ul className="tags">
          {tags.map((tag) => <li key={tag}>{tag}</li>)}
        </ul>
      </div>

      <nav className="quick" aria-label={labels.contact}>
        <h2 className="eyebrow">{labels.contact}</h2>
        <ul>
          <li><a href={`mailto:${profile.email}`}>{profile.email}</a></li>
          <li>
            <a href={profile.links.linkedin} target="_blank" rel="noopener noreferrer">
              <svg viewBox="0 0 24 24" aria-hidden="true" fill="currentColor">
                <path d="M20.45 20.45h-3.56v-5.57c0-1.33-.03-3.04-1.85-3.04-1.86 0-2.14 1.45-2.14 2.94v5.67H9.34V9h3.42v1.56h.05c.48-.9 1.64-1.85 3.37-1.85 3.6 0 4.27 2.37 4.27 5.46v6.28zM5.34 7.43a2.07 2.07 0 1 1 0-4.14 2.07 2.07 0 0 1 0 4.14zM7.12 20.45H3.56V9h3.56v11.45zM22.22 0H1.77C.79 0 0 .77 0 1.73v20.54C0 23.23.79 24 1.77 24h20.45c.98 0 1.78-.77 1.78-1.73V1.73C24 .77 23.2 0 22.22 0z" />
              </svg>
              LinkedIn<span className="sr-only"> {labels.newTab}</span>
            </a>
          </li>
          <li>
            <a className="cv-link" href={profile.cvUrl} download>
              {labels.downloadCv}
              <span aria-hidden="true">↗</span>
            </a>
          </li>
        </ul>
      </nav>
    </aside>
  );
}
