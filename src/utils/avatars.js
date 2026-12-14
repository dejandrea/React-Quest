export const avatars = [
  {
    id: "robot",
    emoji: "🤖",
    name: "Robô",
  },
  {
    id: "ninja",
    emoji: "🥷",
    name: "Ninja",
  },
  {
    id: "rocket",
    emoji: "🚀",
    name: "Explorador",
  },
  {
    id: "gamer",
    emoji: "👾",
    name: "Gamer",
  },
  {
    id: "wizard",
    emoji: "🧙",
    name: "Mago",
  },
  {
    id: "fox",
    emoji: "🦊",
    name: "Raposa",
  },
  {
    id: "dragon",
    emoji: "🐉",
    name: "Dragão",
  },
  {
    id: "developer",
    emoji: "🧑‍💻",
    name: "Dev",
  },
{
    id: "alien",
    emoji: "👽",
    name: "Alienígena",
  },
];

export function getAvatar(avatarId) {
  return (
    avatars.find(
      (avatar) => avatar.id === avatarId
    ) || avatars[0]
  );
}
