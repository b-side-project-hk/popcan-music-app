export type Credit = {
  name: string
  role: string
  initials: string
  gradient: string
}

export type Song = {
  id: string
  title: string
  artist: string
  releaseDate: string
  gradient: string
  rating: number
  ratingCount: number
  credits: Credit[]
}

const SONGS: Song[] = [
  {
    id: "stupid-song",
    title: "stupid song",
    artist: "Olivia Rodrigo",
    releaseDate: "12 June 2026",
    gradient: "linear-gradient(155deg, #9db8d8 0%, #384a68 100%)",
    rating: 3.2,
    ratingCount: 70,
    credits: [
      { name: "Olivia Rodrigo", role: "Composer", initials: "OR", gradient: "linear-gradient(150deg, #f87171, #450a0a)" },
      { name: "Olivia Rodrigo", role: "Lyricist", initials: "OR", gradient: "linear-gradient(150deg, #f472b6, #500724)" },
      { name: "Dan Nigro", role: "Producer", initials: "DN", gradient: "linear-gradient(150deg, #818cf8, #1e1b4b)" },
      { name: "Serban Ghenea", role: "Mixing Engineer", initials: "SG", gradient: "linear-gradient(150deg, #34d399, #064e3b)" },
      { name: "Randy Merrill", role: "Mastering Engineer", initials: "RM", gradient: "linear-gradient(150deg, #fbbf24, #78350f)" },
    ],
  },
  {
    id: "midnight-glow",
    title: "Midnight Glow",
    artist: "Nova Ray",
    releaseDate: "3 March 2026",
    gradient: "linear-gradient(155deg, #3a1f7a 0%, #0a0f2e 100%)",
    rating: 4.6,
    ratingCount: 1240,
    credits: [
      { name: "Nova Ray", role: "Composer", initials: "NR", gradient: "linear-gradient(150deg, #7c3aed, #2e1065)" },
      { name: "Rhea Solberg", role: "Lyricist", initials: "RS", gradient: "linear-gradient(150deg, #fb923c, #7c2d12)" },
      { name: "Idris Kane", role: "Producer", initials: "IK", gradient: "linear-gradient(150deg, #38bdf8, #0c4a6e)" },
      { name: "Priya Basu", role: "Mixing Engineer", initials: "PB", gradient: "linear-gradient(150deg, #fbbf24, #78350f)" },
      { name: "Owen Vance", role: "Mastering Engineer", initials: "OV", gradient: "linear-gradient(150deg, #f87171, #450a0a)" },
    ],
  },
  {
    id: "electric-bloom",
    title: "Electric Bloom",
    artist: "Kai Sutton",
    releaseDate: "18 January 2026",
    gradient: "linear-gradient(155deg, #ff8a3d 0%, #e04a1b 100%)",
    rating: 4.1,
    ratingCount: 358,
    credits: [
      { name: "Kai Sutton", role: "Composer", initials: "KS", gradient: "linear-gradient(150deg, #818cf8, #1e1b4b)" },
      { name: "Faye Winters", role: "Lyricist", initials: "FW", gradient: "linear-gradient(150deg, #a3e635, #1a2e05)" },
      { name: "Rocco James", role: "Producer", initials: "RJ", gradient: "linear-gradient(150deg, #fb7185, #4c0519)" },
      { name: "Juno Vale", role: "Mixing Engineer", initials: "JV", gradient: "linear-gradient(150deg, #c084fc, #3b0764)" },
      { name: "Dax Rowen", role: "Mastering Engineer", initials: "DR", gradient: "linear-gradient(150deg, #34d399, #064e3b)" },
    ],
  },
  {
    id: "neon-tide",
    title: "Neon Tide",
    artist: "Wren Ashby",
    releaseDate: "27 April 2026",
    gradient: "linear-gradient(155deg, #0ea5e9 0%, #082f49 100%)",
    rating: 3.8,
    ratingCount: 92,
    credits: [
      { name: "Wren Ashby", role: "Composer", initials: "WA", gradient: "linear-gradient(150deg, #38bdf8, #0c4a6e)" },
      { name: "Marlowe", role: "Lyricist", initials: "M", gradient: "linear-gradient(150deg, #fbbf24, #78350f)" },
      { name: "Sable Cole", role: "Producer", initials: "SC", gradient: "linear-gradient(150deg, #f87171, #450a0a)" },
      { name: "Theo Marsh", role: "Mixing Engineer", initials: "TM", gradient: "linear-gradient(150deg, #818cf8, #1e1b4b)" },
      { name: "Ivy Solene", role: "Mastering Engineer", initials: "IS", gradient: "linear-gradient(150deg, #f472b6, #500724)" },
    ],
  },
]

function getSongById(id: string) {
  return SONGS.find((song) => song.id === id)
}

export { SONGS, getSongById }
