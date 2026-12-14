import Welcome from "../components/Welcome";
import ProfileCard from "../components/ProfileCard";
import SummaryCard from "../components/SummaryCard";

function DashboardPage({
  summaryData,
  profile,
}) {
  const name =
    profile.display_name || "Desenvolvedor";

  const codename =
    profile.codename || "NovoDev";

  const favoriteArea =
    profile.favorite_area || "Em descoberta";

  return (
    <>
      <Welcome codename={codename} />

      <ProfileCard
        name={name}
        codename={codename}
        favoriteArea={favoriteArea}
        avatar={profile.avatar}
        bio={profile.bio}
        level="Recruta Dev"
      />

      <section className="summary-section">
        <h2>Resumo da jornada</h2>

        <div className="summary-grid">
          {summaryData.map((item) => (
            <SummaryCard
              key={item.id}
              title={item.title}
              value={item.value}
              description={item.description}
            />
          ))}
        </div>
      </section>
    </>
  );
}

export default DashboardPage;

