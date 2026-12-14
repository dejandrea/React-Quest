import { useState, useEffect, useCallback, useRef } from "react";
import { Routes, Route } from "react-router";
import { supabase } from "./services/supabaseClient";
import { logoutUser } from "./services/authService";
import { getProfile, saveProfile } from "./services/profileService";
import { createProject, fromProjectRow, saveProject, removeProject } from "./services/projectService";
import {
  createMission,
  saveMission,
  removeMission,
  setMissionCompleted,
} from "./services/missionService";
import "./App.css";

import DashboardPage from "./pages/DashboardPage";
import MissionsPage from "./pages/MissionsPage";
import ProjectsPage from "./pages/ProjectsPage";
import EvolutionPage from "./pages/EvolutionPage";
import ProfilePage from "./pages/ProfilePage";

import Navigation from "./components/Navigation";
import Header from "./components/Header";
import Footer from "./components/Footer";
import AuthForm from "./components/AuthForm";


function createProjectFromRepository(repository) {
  return {
    title: repository.name,
    description: repository.description || "Projeto importado do GitHub",
    technologies: [repository.language, ...(repository.topics || [])].filter(
      Boolean,
    ),
    status: "Em andamento",
    githubUrl: repository.html_url,
    deployUrl: repository.homepage || "",
  };
}

function App() {
  const [missions, setMissions] = useState([]);
  const [editingMission, setEditingMission] = useState(null);
  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState("Todas");
  const [technologyFilter, setTechnologyFilter] = useState("Todas");
  const [difficultyFilter, setDifficultyFilter] = useState("Todas");
  const [sortOrder, setSortOrder] = useState("Maior XP");
  const [projects, setProjects] = useState([]);
  const [editingProject, setEditingProject] = useState(null);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState("");
  const [session, setSession] = useState(null);
  const [checkingSession, setCheckingSession] = useState(true);
  const [sessionError, setSessionError] = useState("");
  const [loadedUserId, setLoadedUserId] = useState(null);
  const [loggingOut, setLoggingOut] = useState(false);
  const [profile, setProfile] = useState(null);

  const userId = session?.user?.id;

  const loadRequest = useRef(0);

  const loadData = useCallback(() => {
    if (!userId) return;

    const requestId = ++loadRequest.current;

    return Promise.all([
      supabase
        .from("projects")
        .select("*")
        .eq("user_id", userId)
        .order("created_at", {
          ascending: true,
        }),

      supabase
        .from("missions")
        .select("*")
        .eq("user_id", userId)
        .order("created_at", {
          ascending: true,
        }),

      getProfile(userId),
    ])
      .then(
        ([
          projectsResult,
          missionsResult,
          profileResult,
        ]) => {
          if (projectsResult.error) {
            throw projectsResult.error;
          }

          if (missionsResult.error) {
            throw missionsResult.error;
          }

          if (
            requestId !== loadRequest.current
          ) {
            return;
          }

          const formattedProjects =
            (projectsResult.data || [])
              .map(fromProjectRow);

          const formattedMissions = (missionsResult.data || []).map((mission) => ({
            ...mission,
            completed: mission.completed ?? false,
          }));

          setLoadError("");
          setProjects(formattedProjects);
          setMissions(formattedMissions);
          setProfile(profileResult);
          setLoadedUserId(userId);
        }
      )
      .catch((error) => {
        if (
          requestId === loadRequest.current
        ) {
          setLoadError(
            error?.message ||
            "Erro ao carregar os dados."
          );
        }
      })
      .finally(() => {
        if (
          requestId === loadRequest.current
        ) {
          setLoading(false);
        }
      });
  }, [userId]);


  useEffect(() => {
    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange(
      (event, currentSession) => {
        setSession(currentSession);

        if (event === "INITIAL_SESSION") {
          setCheckingSession(false);
        }

        if (event === "SIGNED_IN") {
          setSessionError("");
          setCheckingSession(false);
        }

        if (event === "SIGNED_OUT") {
          setSessionError("");
          setCheckingSession(false);
        }
      }
    );

    return () => {
      subscription.unsubscribe();
    };
  }, []);

  useEffect(() => {
    if (!userId) {
      loadRequest.current += 1;

      setProjects([]);
      setMissions([]);
      setProfile(null);

      setEditingProject(null);
      setEditingMission(null);

      setLoadedUserId(null);
      setLoadError("");

      return;
    }

    loadData();

    return () => {
      loadRequest.current += 1;
    };
  }, [loadData, userId]);

  async function handleLogout() {
    if (loggingOut) return;

    setLoggingOut(true);

    try {
      await logoutUser();
    } catch (err) {
      window.alert(
        err?.message ||
        "Não foi possível sair da aplicação."
      );
    } finally {
      setLoggingOut(false);
    }
  }


  function refreshData() {
    setLoading(true);
    setLoadError("");
    loadData();
  }

  async function handleSaveProfile(
    updatedProfile
  ) {
    if (!userId) return false;

    const requestId = ++loadRequest.current;

    try {
      const savedProfile = await saveProfile(
        userId,
        updatedProfile
      );

      if (requestId !== loadRequest.current) {
        return false;
      }

      setProfile(savedProfile);

      return true;
    } catch (error) {
      if (requestId !== loadRequest.current) {
        return false;
      }

      window.alert(
        error?.message ||
        "Não foi possível salvar o perfil."
      );

      return false;
    }
  }


  //MISSÕES
  async function toggleMission(id) {
    const mission = missions.find((item) => item.id === id);
    if (!mission) return;

    try {
      const saved = await setMissionCompleted(id, !mission.completed);
      setMissions((previous) =>
        previous.map((item) => (item.id === saved.id ? saved : item)),
      );
    } catch (error) {
      window.alert(error?.message || "Não foi possível alterar a conclusão.");
    }
  }

  async function addMission(newMission) {
    try {
      const saved = await createMission(newMission);
      setMissions((previous) => [...previous, saved]);
      return true;
    } catch (error) {
      window.alert(error?.message || "Não foi possível criar a missão.");
      return false;
    }
  }

  async function deleteMission(id) {
    try {
      const removed = await removeMission(id);
      setMissions((previous) =>
        previous.filter((mission) => mission.id !== removed.id),
      );
      setEditingMission((current) => (current?.id === removed.id ? null : current));
    } catch (error) {
      window.alert(error?.message || "Não foi possível excluir a missão.");
    }
  }

  async function updateMission(updatedMission) {
    try {
      const saved = await saveMission(updatedMission);
      setMissions((previous) =>
        previous.map((mission) => (mission.id === saved.id ? saved : mission)),
      );
      setEditingMission((current) => (current?.id === saved.id ? null : current));
      return true;
    } catch (error) {
      window.alert(error?.message || "Não foi possível salvar a missão.");
      return false;
    }
  }

  //PROJETOS
  async function addProject(newProject) {
    try {
      const savedProject =
        await createProject(newProject);

      setProjects((previousProjects) => [
        ...previousProjects,
        savedProject,
      ]);

      return true;
    } catch (error) {
      console.error(
        "Erro ao cadastrar projeto:",
        error
      );

      window.alert(
        error?.message ||
        "Não foi possível cadastrar o projeto."
      );

      return false;
    }
  }


  async function importRepository(repository) {
    const normalizeUrl = (url) =>
      (url || "")
        .trim()
        .replace(/\/+$/, "")
        .replace(/\.git$/i, "")
        .toLowerCase();

    const repositoryUrl = normalizeUrl(
      repository.html_url
    );

    const alreadyExists = projects.some(
      (project) =>
        normalizeUrl(project.githubUrl) ===
        repositoryUrl
    );

    if (alreadyExists) {
      return "duplicate";
    }

    const newProject =
      createProjectFromRepository(repository);

    const success = await addProject(newProject);

    return success ? "success" : "error";
  }


  async function deleteProject(projectId) {
    const shouldDelete = window.confirm(
      "Deseja realmente excluir este projeto?"
    );

    if (!shouldDelete) return false;

    try {
      const deletedId =
        await removeProject(projectId);

      setProjects((previousProjects) =>
        previousProjects.filter(
          (project) => project.id !== deletedId
        )
      );

      setEditingProject((currentProject) =>
        currentProject?.id === deletedId
          ? null
          : currentProject
      );

      return true;
    } catch (error) {
      console.error(error);

      window.alert(
        error?.message ||
        "Não foi possível excluir o projeto."
      );

      return false;
    }
  }


  async function updateProject(updatedProject) {
    try {
      const savedProject =
        await saveProject(updatedProject);

      setProjects((previousProjects) =>
        previousProjects.map((project) =>
          project.id === savedProject.id
            ? savedProject
            : project
        )
      );

      setEditingProject(null);

      return true;
    } catch (error) {
      console.error(error);

      window.alert(
        error?.message ||
        "Não foi possível editar o projeto."
      );

      return false;
    }
  }


  const completedMissions = missions.filter((mission) => mission.completed);

  const completedMissionsCount = completedMissions.length;

  const earnedXp = completedMissions.reduce(
    (total, mission) => total + mission.xp,
    0,
  );

  const filteredMissions = missions.filter((mission) => {
    const matchesSearch = mission.title
      .toLowerCase()
      .includes(searchTerm.toLowerCase());

    const matchesStatus =
      statusFilter === "Todas" ||
      (statusFilter === "Concluídas" && mission.completed) ||
      (statusFilter === "Pendentes" && !mission.completed);

    const matchesTechnology =
      technologyFilter === "Todas" || mission.technology === technologyFilter;

    const matchesDifficulty =
      difficultyFilter === "Todas" || mission.difficulty === difficultyFilter;

    return (
      matchesSearch && matchesStatus && matchesTechnology && matchesDifficulty
    );
  });

  const sortedMissions = [...filteredMissions].sort((a, b) => {
    if (sortOrder === "Menor XP") {
      return a.xp - b.xp; //menor para o maior
    }

    return b.xp - a.xp; //maior para o menor
  });

  const technologiesCount = new Set(
    projects.flatMap((project) => project.technologies).filter(Boolean),
  ).size;

  const completedProjects = projects.filter(
    (project) => project.status === "Concluído",
  );

  const technologyXP = {};

  completedProjects.forEach((project) => {
    project.technologies.forEach((tech) => {
      technologyXP[tech] = (technologyXP[tech] || 0) + 50;
    });
  });

  const skills = Object.entries(technologyXP).map(([tech, xp]) => ({
    tech,
    xp,
  }));

  const hasSkillAchievement = skills.some((skill) => skill.xp >= 100);

  const summaryData = [
    {
      id: 1,
      title: "Missões",
      value: completedMissionsCount,
      description: `${missions.length} Missões Disponíveis`,
    },
    {
      id: 2,
      title: "Projetos",
      value: projects.length,
      description: "Projetos Cadastrados",
    },
    {
      id: 3,
      title: "Tecnologias",
      value: technologiesCount,
      description: "Tecnologias Praticadas",
    },
    {
      id: 4,
      title: "Objetivos",
      value: 6,
      description: "Objetivos Estabelecidos",
    },
    {
      id: 5,
      title: "XP",
      value: earnedXp,
      description: "Experiência Acumulada",
    },
  ];

  if (checkingSession) {
    return (
      <main className="app">
        <Header />
        <p role="status">
          Verificando acesso ao laboratório...
        </p>
        <Footer />
      </main>
    );
  }

  if (sessionError) {
    return (
      <main className="app">
        <Header />
        <p role="alert">{sessionError}</p>

        <button
          type="button"
          onClick={() => window.location.reload()}
        >
          Tentar novamente
        </button>

        <Footer />
      </main>
    );
  }

  if (!session) {
    return (
      <main className="app">
        <Header />

        <AuthForm />

        <Footer />
      </main>
    );
  }


  return (
    <main className="app">
      <Header />

      <Navigation />

      <div className="session-bar">
        <span>
          Conectado como: {session.user.email}
        </span>

        <button
          type="button"
          onClick={handleLogout}
          disabled={loggingOut}
        >
          {loggingOut
            ? "Saindo..."
            : "Sair"}
        </button>
      </div>


      <div className="dashboard">
        {loadError ? (
          <div role="alert">
            <p>Não foi possível carregar os dados. {loadError}</p>
            <button type="button" onClick={refreshData}>
              Tentar novamente
            </button>
          </div>
        ) : loading || loadedUserId !== userId ? (
          <p role="status">Carregando sua jornada...</p>
        ) : (
          <Routes>
            <Route
              path="/"
              element={
              <DashboardPage
                  summaryData={summaryData}
                  profile={profile}
                  />
                }
            />

            <Route
              path="/missions"
              element={
                <MissionsPage
                  missions={missions}
                  filteredMissions={filteredMissions}
                  sortedMissions={sortedMissions}
                  editingMission={editingMission}
                  searchTerm={searchTerm}
                  setSearchTerm={setSearchTerm}
                  statusFilter={statusFilter}
                  setStatusFilter={setStatusFilter}
                  technologyFilter={technologyFilter}
                  setTechnologyFilter={setTechnologyFilter}
                  difficultyFilter={difficultyFilter}
                  setDifficultyFilter={setDifficultyFilter}
                  sortOrder={sortOrder}
                  setSortOrder={setSortOrder}
                  addMission={addMission}
                  updateMission={updateMission}
                  toggleMission={toggleMission}
                  deleteMission={deleteMission}
                  setEditingMission={setEditingMission}
                />
              }
            />

            <Route
              path="/projects"
              element={
                <ProjectsPage
                  projects={projects}
                  editingProject={editingProject}
                  addProject={addProject}
                  updateProject={updateProject}
                  deleteProject={deleteProject}
                  setEditingProject={setEditingProject}
                  importRepository={importRepository}
                />
              }
            />

            <Route
              path="/evolution"
              element={
                <EvolutionPage
                  skills={skills}
                  hasSkillAchievement={hasSkillAchievement}
                />
              }
            />

            <Route
              path="/profile"
              element={
                <ProfilePage
                  key={userId}
                  user={session.user}
                  profile={profile}
                  onSaveProfile={handleSaveProfile}
                />
              }
            />


          </Routes>
        )}
      </div>

      <Footer />
    </main>
  );
}

export default App;
