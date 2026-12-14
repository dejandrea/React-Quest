import { useState } from "react";
import Avatar from "../components/Avatar";
import AvatarPicker from "../components/AvatarPicker";
import "./ProfilePage.css";

function ProfilePage({
  user,
  profile,
  onSaveProfile,
}) {
  const [form, setForm] = useState({
    display_name: profile.display_name,
    codename: profile.codename,
    favorite_area: profile.favorite_area,
    avatar: profile.avatar,
    bio: profile.bio,
  });

  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState("");

  function updateField(field, value) {
    setForm((previousForm) => ({
      ...previousForm,
      [field]: value,
    }));

    setMessage("");
  }

  async function handleSubmit(event) {
    event.preventDefault();

    if (saving) return;

    if (
      !form.display_name.trim() ||
      !form.codename.trim()
    ) {
      setMessage(
        "Informe um nome e um codinome."
      );

      return;
    }

    setSaving(true);
    setMessage("");

    try {
      const success = await onSaveProfile(form);

      setMessage(
        success
          ? "Sua identidade foi atualizada!"
          : "Não foi possível salvar o perfil."
      );
    } catch {
      setMessage(
        "Ocorreu um erro ao salvar o perfil."
      );
    } finally {
      setSaving(false);
    }
  }

  return (
    <section className="profile-page">
      <div className="profile-page__header">
        <p className="profile-page__tag">
          IDENTIDADE DEV
        </p>

        <h1>Meu Perfil</h1>

        <p>
          Personalize seu personagem e
          construa sua identidade Dev.
        </p>
      </div>

      <form
        className="profile-form"
        onSubmit={handleSubmit}
      >
        <fieldset disabled={saving}>
          <div className="profile-preview">
            <Avatar avatarId={form.avatar} />

            <div>
              <h2>
                {form.display_name ||
                  "Seu nome Dev"}
              </h2>

              <p>
                @{form.codename || "SeuCodinome"}
              </p>
            </div>
          </div>

          <h3>Escolha seu avatar</h3>

          <AvatarPicker
            selectedAvatar={form.avatar}
            onSelect={(avatarId) =>
              updateField("avatar", avatarId)
            }
            disabled={saving}
          />

          <label>
            Nome de exibição

            <input
              type="text"
              value={form.display_name}
              maxLength={60}
              required
              placeholder="Como deseja ser chamado?"
              onChange={(event) =>
                updateField(
                  "display_name",
                  event.target.value
                )
              }
            />
          </label>

          <label>
            Codinome

            <input
              type="text"
              value={form.codename}
              maxLength={30}
              required
              placeholder="Ex.: CodeNinja"
              onChange={(event) =>
                updateField(
                  "codename",
                  event.target.value
                )
              }
            />
          </label>

          <label>
            Área favorita

            <input
              type="text"
              value={form.favorite_area}
              maxLength={80}
              placeholder="Ex.: Inteligência Artificial"
              onChange={(event) =>
                updateField(
                  "favorite_area",
                  event.target.value
                )
              }
            />
          </label>

          <label>
            Sobre mim

            <textarea
              value={form.bio}
              maxLength={200}
              rows={4}
              placeholder="Conte um pouco sobre sua jornada Dev."
              onChange={(event) =>
                updateField(
                  "bio",
                  event.target.value
                )
              }
            />

            <small>
              {form.bio.length}/200 caracteres
            </small>
          </label>

          <label>
            E-mail da conta

            <input
              type="email"
              value={user.email || ""}
              readOnly
            />
          </label>

          <button
            className="profile-save-button"
            type="submit"
            disabled={saving}
          >
            {saving
              ? "Salvando..."
              : "Salvar meu perfil"}
          </button>
        </fieldset>

        {message && (
          <p
            className="profile-message"
            role="status"
          >
            {message}
          </p>
        )}
      </form>
    </section>
  );
}

export default ProfilePage;

