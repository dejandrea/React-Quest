import './Welcome.css'
function Welcome({codename}) {
  return (
    <section className="welcome">
      <p className="welcome__tag">Sua Jornada Começa Agora!</p>
      <h1>
        Bem-vindo, <strong>{codename || "Dev" }</strong>!
      </h1>

      <h2>Central de Missões e Evolução Dev</h2>

      <p>
        Um espaço para registrar projetos, concluir desafios, acompanhar
        conhecimentos e evoluir como desenvolvedor.
      </p>

      <button>Inicar Jornada</button>
    </section>
  );
}

export default Welcome;