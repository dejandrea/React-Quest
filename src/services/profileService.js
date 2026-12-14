import { supabase } from "./supabaseClient";

export function createDefaultProfile(userId) {
  return {
    id: userId,
    display_name: "",
    codename: "",
    favorite_area: "",
    avatar: "robot",
    bio: "",
  };
}

export async function getProfile(userId) {
  const { data, error } = await supabase
    .from("profiles")
    .select("*")
    .eq("id", userId)
    .maybeSingle();

  if (error) {
    throw error;
  }

  return data || createDefaultProfile(userId);
}

export async function saveProfile(
  userId,
  profile
) {
  const profileData = {
    id: userId,
    display_name: profile.display_name.trim(),
    codename: profile.codename.trim(),
    favorite_area: profile.favorite_area.trim(),
    avatar: profile.avatar,
    bio: profile.bio.trim(),
    updated_at: new Date().toISOString(),
  };

  const { data, error } = await supabase
    .from("profiles")
    .upsert(profileData, {
      onConflict: "id",
    })
    .select()
    .single();

  if (error) {
    throw error;
  }

  return data;
}
