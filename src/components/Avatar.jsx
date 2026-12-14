import { getAvatar } from "../utils/avatars";
import "./Avatar.css";

function Avatar({ avatarId }) {
  const avatar = getAvatar(avatarId);

  return (
    <div
      className="dev-avatar"
      role="img"
      aria-label={avatar.name}
    >
      {avatar.emoji}
    </div>
  );
}

export default Avatar;
