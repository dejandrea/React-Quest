import { supabase } from "./supabaseClient";

function toMissionPayload(mission) {
  const title = mission.title?.trim();

  if (!title) {
    throw new Error("Informe o título da missão.");
  }

  return {
    title,
    description: mission.description?.trim() || "",
    technology: mission.technology,
    difficulty: mission.difficulty,
    xp: mission.xp,
  };
}

export async function createMission(mission) {
  const payload = {
    ...toMissionPayload(mission),
    completed: mission.completed ?? false,
    is_demo: mission.is_demo ?? false,
  };

  const { data, error } = await supabase
    .from("missions")
    .insert(payload)
    .select()
    .single();

  if (error) throw error;
  return data;
}

export async function saveMission(mission) {
  const { id } = mission;
  const payload = toMissionPayload(mission);

  const { data, error } = await supabase
    .from("missions")
    .update(payload)
    .eq("id", id)
    .select()
    .single();

  if (error) throw error;
  return data;
}

export async function removeMission(id) {
  const { data, error } = await supabase
    .from("missions")
    .delete()
    .eq("id", id)
    .select()
    .single();

  if (error) throw error;
  return data;
}

export async function setMissionCompleted(id, completed) {
  const { data, error } = await supabase
    .from("missions")
    .update({ completed })
    .eq("id", id)
    .select()
    .single();

  if (error) throw error;
  return data;
}
