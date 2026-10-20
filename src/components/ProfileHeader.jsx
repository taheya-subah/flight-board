export default function ProfileHeader({
    profile,
    showCountry = true,
    controls,
    children,
  }) {
    return (
      <section className="profile-header">
        <div className="profile-cover" aria-hidden="true" />
  
        <div className="profile-intro">
          <div className="avatar" aria-label="Profile avatar">
            {profile.avatar}
          </div>
  
          <div className="profile-title-row">
            <div>
              <p className="eyebrow">TRAVEL BOARD</p>
              <h1>{profile.displayName || profile.username}</h1>
              <p className="profile-handle">@{profile.username}</p>
            </div>
  
            {controls}
          </div>
  
          {profile.bio && (
            <p className="profile-bio">{profile.bio}</p>
          )}
  
          {showCountry && profile.countryOfOrigin && (
            <p className="profile-origin">
              Originally from <strong>{profile.countryOfOrigin}</strong>
            </p>
          )}
  
          {children}
        </div>
      </section>
    );
  }