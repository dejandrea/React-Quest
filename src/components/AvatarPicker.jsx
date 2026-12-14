import { avatars } from "../utils/avatars";
import "./AvatarPicker.css";

function AvatarPicker({
  selectedAvatar,
  onSelect,
  disabled = false,
}) {
  return (
    <div className="avatar-picker">
      {avatars.map((avatar) => (
        <button
          key={avatar.id}
          type="button"
          className={
            selectedAvatar === avatar.id
              ? "avatar-option selected"
              : "avatar-option"
          }
          onClick={() => onSelect(avatar.id)}
          aria-pressed={
            selectedAvatar === avatar.id
          }
          disabled={disabled}
        >
          <span aria-hidden="true">
            {avatar.emoji}
          </span>

          <small>{avatar.name}</small>
        </button>
      ))}
    </div>
  );
}

export default AvatarPicker;
