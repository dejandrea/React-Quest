function ProfilePage({ user }) {
  return (
    <section>
      <h1>Meu Perfil</h1>

      <p>
        Bem-vindo à sua jornada Dev!
      </p>

      <p>
        E-mail: {user.email}
      </p>

      <p>
        Sua identidade no React Quest
        está ativa.
      </p>
    </section>
  );
}

export default ProfilePage;
