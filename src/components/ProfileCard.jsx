import Avatar from "./Avatar";
import "./ProfileCard.css";

function ProfileCard({
  name,
  codename,
  favoriteArea,
  avatar,
  bio,
  level,
}) {
  return (
    <section className="profile-card">
      <Avatar avatarId={avatar} />

      <div className="profile-card__content">
        <p className="profile-card__label">
          Perfil do desenvolvedor
        </p>

        <h2>{name}</h2>

        <p className="profile-card__codename">
          @{codename}
        </p>

        <p>
          Área favorita: {favoriteArea}
        </p>

        <p>Nível atual: {level}</p>

        {bio && (
          <p className="profile-card__bio">
            {bio}
          </p>
        )}
      </div>
    </section>
  );
}

export default ProfileCard;
