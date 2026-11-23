import { useState, useEffect, useCallback, useRef } from "react";
import { Routes, Route } from "react-router";
import { supabase } from "./services/supabaseClient";
import {createProject,fromProjectRow} from "./services/projectService";
import "./App.css";

import DashboardPage from "./pages/DashboardPage";
import MissionsPage from "./pages/MissionsPage";
import ProjectsPage from "./pages/ProjectsPage";
import EvolutionPage from "./pages/EvolutionPage";

import Navigation from "./components/Navigation";
import Header from "./components/Header";
import Footer from "./components/Footer";
import LabAccess from "./components/LabAccess";
//pagina 36
function createProjectFromRepository(repository) {
  return {
    id: crypto.randomUUID(),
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


  const loadRequest = useRef(0);

  const loadData = useCallback(() => {
    const requestId = ++loadRequest.current;

    return Promise.all([
      supabase.from("projects").select("*").order("created_at", { ascending: true }),
      supabase.from("missions").select("*").order("created_at", { ascending: true }),
    ]).then(([projectsResult, missionsResult]) => {

      if (projectsResult.error) throw projectsResult.error;
      if (missionsResult.error) throw missionsResult.error;

      const formattedProjects = (projectsResult.data || []).map(fromProjectRow);
      //const formattedMissions = (missionsResult.data || []).map(fromMissionRow);
      const formattedMissions = (missionsResult.data || []).map((mission) => ({
        ...mission,
        completed: mission.completed || false,
      }));

      if (requestId !== loadRequest.current) return;
      setProjects(formattedProjects);
      setMissions(formattedMissions);
    }).catch((error) => {
      if (requestId === loadRequest.current) {
        setLoadError(
          error instanceof Error ? error.message : "Erro ao carregar os dados.",
        );
      }
    }).finally(() => {
      if (requestId === loadRequest.current) setLoading(false);
    });
  }, []);

  useEffect(() => {
    let active = true;

    async function checkSession() {
      try {
        const { data, error } =
          await supabase.auth.getSession();

        if (error) throw error;

        if (active) {
          setSession(data.session);
        }
      } catch (err) {
        if (active) {
          setSessionError(
            err?.message ||
            "Erro ao verificar a sessão."
          );
        }
      } finally {
        if (active) {
          setCheckingSession(false);
        }
      }
    }

    checkSession();

    return () => {
      active = false;
    };
  }, []);

  const userId = session?.user?.id;

  useEffect(() => {
    if (!userId) return;

    loadData();

    return () => {
      loadRequest.current += 1;
    };
  }, [loadData, userId]);

  function refreshData() {
    setLoading(true);
    setLoadError("");
    loadData();
  }

  //MISSÕES
  function toggleMission(missionId) {
    const updatedMissions = missions.map((mission) => {
      if (mission.id === missionId) {
        return {
          ...mission,
          completed: !mission.completed,
        };
      }
      return mission;
    });
    setMissions(updatedMissions);
  }

  function addMission(newMission) {
    setMissions([...missions, newMission]);
  }

  function deleteMission(missionId) {
    const updatedMissions = missions.filter(
      (mission) => mission.id !== missionId,
    );
    setMissions(updatedMissions);
  }

  function updateMission(updatedMission) {
    const updatedMissions = missions.map((mission) =>
      mission.id === updatedMission.id ? updatedMission : mission,
    );
    setMissions(updatedMissions);
    setEditingMission(null);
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


  function importRepository(repository) {
    const normalizeUrl = (url) =>
      (url || "")
        .trim()
        .replace(/\/+$/, "")
        .replace(/\.git$/i, "")
        .toLowerCase();

    const repositoryUrl = normalizeUrl(repository.html_url);

    const alreadyExists = projects.some(
      (project) => normalizeUrl(project.githubUrl) === repositoryUrl,
    );

    if (alreadyExists) {
      return false;
    }

    const newProject = createProjectFromRepository(repository);

    addProject(newProject);

    return true;
  }

  function deleteProject(projectId) {
    const shouldDelete = window.confirm(
      "Tem certeza que deseja excluir este projeto?",
    );

    if (!shouldDelete) {
      return;
    }

    const updatedProjects = projects.filter(
      (project) => project.id !== projectId,
    );
    setProjects(updatedProjects);
  }

  function updateProject(updatedProject) {
    const updatedProjects = projects.map((project) =>
      project.id === updatedProject.id ? updatedProject : project,
    );
    setProjects(updatedProjects);
    setEditingProject(null);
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

        <LabAccess
          onAuthenticated={setSession}
        />

        <Footer />
      </main>
    );
  }

  return (
    <main className="app">
      <Header />

      <Navigation />

      <div className="dashboard">
        {loading ? (
          <p role="status">Carregando sua jornada...</p>
        ) : loadError ? (
          <p role="alert">
            Não foi possível carregar os dados.
            {` ${loadError}`}
          </p>
        ) : (
          <Routes>
            <Route
              path="/"
              element={<DashboardPage summaryData={summaryData} />}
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
          </Routes>
        )}
      </div>

      <Footer />
    </main>
  );
}

export default App;
