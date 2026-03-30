export default function ProfileCard({ userData }) {
  const {
    avatar_url,
    login,
    name,
    bio,
    public_repos,
    followers,
    following,
    html_url,
  } = userData;

  return (
    <div className="profile-card glass" style={{ display: "flex" }}>
      <div className="card-header">
        <img src={avatar_url} alt={`${login}'s avatar`} />
        <div className="card-identity">
          <h2>{name || login}</h2>
          <div className="login">@{login}</div>
        </div>
      </div>
      <p className="card-bio">{bio || "No bio provided."}</p>
      <div className="card-stats">
        <div className="stat">
          <div className="num">{public_repos}</div>
          <div className="label">Repos</div>
        </div>
        <div className="stat">
          <div className="num">{followers}</div>
          <div className="label">Followers</div>
        </div>
        <div className="stat">
          <div className="num">{following}</div>
          <div className="label">Following</div>
        </div>
      </div>
      <a
        className="card-link"
        href={html_url}
        target="_blank"
        rel="noopener noreferrer"
      >
        View on GitHub {"\u2192"}
      </a>
    </div>
  );
}
