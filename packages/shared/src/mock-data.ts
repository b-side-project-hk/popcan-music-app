import type {
  Album,
  Artist,
  CommunityMember,
  FeedItem,
  LikedReview,
  MediaRef,
  MockArtist,
  MockLibraryMedia,
  MockSong,
  NotificationItem,
  Playlist,
  ProfileReview,
  Review,
  Song,
  UserProfile,
} from "./types.js"

export const CURRENT_USER: CommunityMember = {
  id: "robin-hale",
  name: "Robin Hale",
  initials: "RH",
  gradient: "linear-gradient(150deg, #fa233b, #7f1020)",
}

export const CURRENT_USER_EMAIL = "robin.hale@example.com"

export const POPULAR_ARTISTS: MockArtist[] = [
  {
    name: "Nova Ray",
    initials: "NR",
    gradient: "linear-gradient(150deg, #7c3aed, #2e1065)",
  },
  {
    name: "Kai Sutton",
    initials: "KS",
    gradient: "linear-gradient(150deg, #fb923c, #7c2d12)",
  },
  {
    name: "Wren Ashby",
    initials: "WA",
    gradient: "linear-gradient(150deg, #38bdf8, #0c4a6e)",
  },
  {
    name: "Marlowe",
    initials: "M",
    gradient: "linear-gradient(150deg, #fbbf24, #78350f)",
  },
  {
    name: "Sable Cole",
    initials: "SC",
    gradient: "linear-gradient(150deg, #f87171, #450a0a)",
  },
  {
    name: "Theo Marsh",
    initials: "TM",
    gradient: "linear-gradient(150deg, #818cf8, #1e1b4b)",
  },
  {
    name: "Ivy Solene",
    initials: "IS",
    gradient: "linear-gradient(150deg, #f472b6, #500724)",
  },
  {
    name: "Dax Rowen",
    initials: "DR",
    gradient: "linear-gradient(150deg, #34d399, #064e3b)",
  },
  {
    name: "Faye Winters",
    initials: "FW",
    gradient: "linear-gradient(150deg, #a3e635, #1a2e05)",
  },
  {
    name: "Rocco James",
    initials: "RJ",
    gradient: "linear-gradient(150deg, #fb7185, #4c0519)",
  },
  {
    name: "Juno Vale",
    initials: "JV",
    gradient: "linear-gradient(150deg, #c084fc, #3b0764)",
  },
]

export const NEW_HITS: MockSong[] = [
  {
    title: "Midnight Glow",
    artist: "Nova Ray",
    gradient: "linear-gradient(155deg, #3a1f7a 0%, #0a0f2e 100%)",
  },
  {
    title: "Electric Bloom",
    artist: "Kai Sutton",
    gradient: "linear-gradient(155deg, #ff8a3d 0%, #e04a1b 100%)",
  },
  {
    title: "Neon Tide",
    artist: "Wren Ashby",
    gradient: "linear-gradient(155deg, #0ea5e9 0%, #082f49 100%)",
  },
  {
    title: "Golden Hour",
    artist: "Marlowe",
    gradient: "linear-gradient(155deg, #f59e0b 0%, #7c2d12 100%)",
  },
  {
    title: "Static Heart",
    artist: "Juno Vale",
    gradient: "linear-gradient(155deg, #d946ef 0%, #4a044e 100%)",
  },
  {
    title: "Afterglow",
    artist: "Reeve Landry",
    gradient: "linear-gradient(155deg, #22c55e 0%, #052e16 100%)",
  },
  {
    title: "Paper Moon",
    artist: "Ivy Solene",
    gradient: "linear-gradient(155deg, #38bdf8 0%, #0c4a6e 100%)",
  },
  {
    title: "Halfway Home",
    artist: "Dax Rowen",
    gradient: "linear-gradient(155deg, #fbbf24 0%, #78350f 100%)",
  },
  {
    title: "Undertow",
    artist: "Faye Winters",
    gradient: "linear-gradient(155deg, #f43f5e 0%, #4c0519 100%)",
  },
]

export const POPULAR_HITS: MockSong[] = [
  {
    title: "City Lights",
    artist: "Sable Cole",
    gradient: "linear-gradient(155deg, #ef4444 0%, #450a0a 100%)",
  },
  {
    title: "Runaway",
    artist: "Theo Marsh",
    gradient: "linear-gradient(155deg, #6366f1 0%, #1e1b4b 100%)",
  },
  {
    title: "Velvet Sky",
    artist: "Ivy Solene",
    gradient: "linear-gradient(155deg, #ec4899 0%, #500724 100%)",
  },
  {
    title: "Paper Planes (Remix)",
    artist: "Dax Rowen",
    gradient: "linear-gradient(155deg, #14b8a6 0%, #042f2e 100%)",
  },
  {
    title: "Slow Burn",
    artist: "Faye Winters",
    gradient: "linear-gradient(155deg, #a855f7 0%, #2e1065 100%)",
  },
  {
    title: "Wildfire",
    artist: "Rocco James",
    gradient: "linear-gradient(155deg, #f97316 0%, #431407 100%)",
  },
  {
    title: "Glass Heart",
    artist: "Nova Ray",
    gradient: "linear-gradient(155deg, #06b6d4 0%, #083344 100%)",
  },
  {
    title: "Lost & Found",
    artist: "Wren Ashby",
    gradient: "linear-gradient(155deg, #84cc16 0%, #1a2e05 100%)",
  },
  {
    title: "Better Days",
    artist: "Marlowe",
    gradient: "linear-gradient(155deg, #eab308 0%, #713f12 100%)",
  },
]

export const SONGS: Song[] = [
  {
    id: "stupid-song",
    title: "stupid song",
    artist: "Olivia Rodrigo",
    releaseDate: "12 June 2026",
    gradient: "linear-gradient(155deg, #9db8d8 0%, #384a68 100%)",
    rating: 3.2,
    ratingCount: 70,
    credits: [
      {
        name: "Olivia Rodrigo",
        role: "Composer",
        initials: "OR",
        gradient: "linear-gradient(150deg, #f87171, #450a0a)",
      },
      {
        name: "Olivia Rodrigo",
        role: "Lyricist",
        initials: "OR",
        gradient: "linear-gradient(150deg, #f472b6, #500724)",
      },
      {
        name: "Dan Nigro",
        role: "Producer",
        initials: "DN",
        gradient: "linear-gradient(150deg, #818cf8, #1e1b4b)",
      },
      {
        name: "Serban Ghenea",
        role: "Mixing Engineer",
        initials: "SG",
        gradient: "linear-gradient(150deg, #34d399, #064e3b)",
      },
      {
        name: "Randy Merrill",
        role: "Mastering Engineer",
        initials: "RM",
        gradient: "linear-gradient(150deg, #fbbf24, #78350f)",
      },
    ],
    reviews: [
      {
        reviewer: "yingyangman",
        initials: "YM",
        gradient: "linear-gradient(150deg, #64748b, #1e293b)",
        rating: 2.5,
        text: "I kind of liked parts of this song, but other parts felt really a mess. The bridge took up like half the runtime before the song decided what it actually wants to be about and when it did it felt off. And the production obviously doesn't need to be explained in like actual detail but what was going on in the mix felt disjointed I guess? Where the verses were really stripped back but then would drop into a wall of synths just randomly? Like did it ever build up to that earlier? And I guess the song's not about that, but I didn't really understand…",
        moreLink: true,
        likes: 0,
      },
      {
        reviewer: "Ansherina Torres",
        initials: "AT",
        gradient: "linear-gradient(150deg, #10b981, #064e3b)",
        rating: 3,
        text: '"There are some things, though, I know for certain. Always throw spilled salt over your left shoulder, keep rosemary by your garden gate, plant lavender for luck, and fall in love [with life] whenever you can."',
        likes: 0,
      },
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
      {
        name: "Nova Ray",
        role: "Composer",
        initials: "NR",
        gradient: "linear-gradient(150deg, #7c3aed, #2e1065)",
      },
      {
        name: "Rhea Solberg",
        role: "Lyricist",
        initials: "RS",
        gradient: "linear-gradient(150deg, #fb923c, #7c2d12)",
      },
      {
        name: "Idris Kane",
        role: "Producer",
        initials: "IK",
        gradient: "linear-gradient(150deg, #38bdf8, #0c4a6e)",
      },
      {
        name: "Priya Basu",
        role: "Mixing Engineer",
        initials: "PB",
        gradient: "linear-gradient(150deg, #fbbf24, #78350f)",
      },
      {
        name: "Owen Vance",
        role: "Mastering Engineer",
        initials: "OV",
        gradient: "linear-gradient(150deg, #f87171, #450a0a)",
      },
    ],
    reviews: [
      {
        reviewer: "waveridr",
        initials: "WR",
        gradient: "linear-gradient(150deg, #7c3aed, #2e1065)",
        rating: 4.5,
        text: "The synth pads on this one are so lush, this is easily going in my late night driving playlist.",
        likes: 12,
      },
      {
        reviewer: "kai.codes",
        initials: "KC",
        gradient: "linear-gradient(150deg, #38bdf8, #0c4a6e)",
        rating: 4,
        text: "Solid production, love the vocal layering in the bridge.",
        likes: 3,
      },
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
      {
        name: "Kai Sutton",
        role: "Composer",
        initials: "KS",
        gradient: "linear-gradient(150deg, #818cf8, #1e1b4b)",
      },
      {
        name: "Faye Winters",
        role: "Lyricist",
        initials: "FW",
        gradient: "linear-gradient(150deg, #a3e635, #1a2e05)",
      },
      {
        name: "Rocco James",
        role: "Producer",
        initials: "RJ",
        gradient: "linear-gradient(150deg, #fb7185, #4c0519)",
      },
      {
        name: "Juno Vale",
        role: "Mixing Engineer",
        initials: "JV",
        gradient: "linear-gradient(150deg, #c084fc, #3b0764)",
      },
      {
        name: "Dax Rowen",
        role: "Mastering Engineer",
        initials: "DR",
        gradient: "linear-gradient(150deg, #34d399, #064e3b)",
      },
    ],
    reviews: [
      {
        reviewer: "sundeckstereo",
        initials: "SS",
        gradient: "linear-gradient(150deg, #ff8a3d, #c94f1b)",
        rating: 5,
        text: "This is the song of the summer, no debate.",
        likes: 27,
      },
      {
        reviewer: "reeve.b",
        initials: "RB",
        gradient: "linear-gradient(150deg, #f472b6, #500724)",
        rating: 3.5,
        text: "Catchy hook but the outro drags a bit longer than it needs to.",
        likes: 0,
      },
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
      {
        name: "Wren Ashby",
        role: "Composer",
        initials: "WA",
        gradient: "linear-gradient(150deg, #38bdf8, #0c4a6e)",
      },
      {
        name: "Marlowe",
        role: "Lyricist",
        initials: "M",
        gradient: "linear-gradient(150deg, #fbbf24, #78350f)",
      },
      {
        name: "Sable Cole",
        role: "Producer",
        initials: "SC",
        gradient: "linear-gradient(150deg, #f87171, #450a0a)",
      },
      {
        name: "Theo Marsh",
        role: "Mixing Engineer",
        initials: "TM",
        gradient: "linear-gradient(150deg, #818cf8, #1e1b4b)",
      },
      {
        name: "Ivy Solene",
        role: "Mastering Engineer",
        initials: "IS",
        gradient: "linear-gradient(150deg, #f472b6, #500724)",
      },
    ],
    reviews: [
      {
        reviewer: "nightowlfm",
        initials: "NF",
        gradient: "linear-gradient(150deg, #0ea5e9, #082f49)",
        rating: 4,
        text: "Underrated. The bassline alone deserves more attention.",
        likes: 5,
      },
      {
        reviewer: "static.hearts",
        initials: "SH",
        gradient: "linear-gradient(150deg, #a3e635, #1a2e05)",
        rating: 2.5,
        text: "Not bad but feels like a b-side compared to their earlier work.",
        likes: 1,
      },
    ],
  },
]

const ALL_SONGS_TITLES = [
  "Paper Crown",
  "Wildflower Radio",
  "Neon Static",
  "Glasshouse",
  "Amber Skies",
  "Velvet Rewind",
  "Ultraviolet",
  "Sunburnt",
  "Cassette Heart",
  "Lowlight",
  "Feral Youth",
  "Sugar Rush",
  "Copper Moon",
  "Fault Lines",
  "Night Drive",
  "Blue Static",
  "Homesick",
  "Afterparty",
  "Marble Sky",
  "Little Fires",
  "Rearview",
  "Slow Dance, Fast Car",
  "Chrome Heart",
  "Daylight Savings",
  "Ghost Town Radio",
  "Rooftop Summer",
  "Static Bloom",
  "Neon Prayer",
  "Wolves at the Door",
  "Silver Lining Blues",
  "Motel Lights",
  "Backseat Confessions",
  "Honeycomb",
  "Fever Dream",
  "Broken Compass",
  "Wildfire Season",
  "Wanderlust",
  "Wrong Side of Morning",
  "Wildest Hour",
  "Wintergreen",
  "Sleepwalk",
  "Stargazer",
]

const ALL_SONGS_GRADIENTS = [...NEW_HITS, ...POPULAR_HITS].map(
  (song) => song.gradient
)

const ALL_SONGS_DECADES = [2020, 2010, 2000, 1990, 1980]

export const ALL_SONGS: MockSong[] = ALL_SONGS_TITLES.map((title, index) => {
  const decadeStart = ALL_SONGS_DECADES[index % ALL_SONGS_DECADES.length]!
  const year = decadeStart + ((index * 7) % 10)
  const month = (index * 5) % 12
  const day = 1 + ((index * 11) % 28)
  const releaseDate = new Date(year, month, day)

  return {
    title,
    artist: POPULAR_ARTISTS[index % POPULAR_ARTISTS.length]!.name,
    gradient: ALL_SONGS_GRADIENTS[index % ALL_SONGS_GRADIENTS.length]!,
    plays: 20000 + ((index * 37) % ALL_SONGS_TITLES.length) * 15000,
    releaseDate: releaseDate.toISOString(),
  }
})

export function getSongById(id: string) {
  return SONGS.find((song) => song.id === id)
}

export const ARTISTS: Artist[] = [
  {
    id: "nova-ray",
    name: "Nova Ray",
    initials: "NR",
    gradient: "linear-gradient(150deg, #7c3aed, #2e1065)",
    description:
      "Synth-pop artist known for lush, late-night production and soaring vocal hooks. Based in Los Angeles.",
    roles: [
      {
        role: "Vocal",
        count: 24,
        songs: [
          {
            title: "Midnight Glow",
            artist: "Nova Ray",
            gradient: "linear-gradient(155deg, #3a1f7a 0%, #0a0f2e 100%)",
          },
          {
            title: "Glass Heart",
            artist: "Nova Ray",
            gradient: "linear-gradient(155deg, #06b6d4 0%, #083344 100%)",
          },
          {
            title: "Violet Hour",
            artist: "Nova Ray",
            gradient: "linear-gradient(155deg, #8b5cf6 0%, #1e1033 100%)",
          },
        ],
      },
      {
        role: "Composer",
        count: 18,
        songs: [
          {
            title: "Midnight Glow",
            artist: "Nova Ray",
            gradient: "linear-gradient(155deg, #3a1f7a 0%, #0a0f2e 100%)",
          },
          {
            title: "Glass Heart",
            artist: "Nova Ray",
            gradient: "linear-gradient(155deg, #06b6d4 0%, #083344 100%)",
          },
        ],
      },
      {
        role: "Producer",
        count: 6,
        songs: [
          {
            title: "Static Heart",
            artist: "Juno Vale",
            gradient: "linear-gradient(155deg, #d946ef 0%, #4a044e 100%)",
          },
          {
            title: "Wildfire",
            artist: "Rocco James",
            gradient: "linear-gradient(155deg, #f97316 0%, #431407 100%)",
          },
        ],
      },
      {
        role: "Featuring",
        count: 3,
        songs: [
          {
            title: "Static Heart",
            artist: "Juno Vale",
            gradient: "linear-gradient(155deg, #d946ef 0%, #4a044e 100%)",
          },
          {
            title: "Slow Burn",
            artist: "Faye Winters",
            gradient: "linear-gradient(155deg, #a855f7 0%, #2e1065 100%)",
          },
        ],
      },
    ],
    crossoverArtists: [
      {
        name: "Sable Cole",
        initials: "SC",
        gradient: "linear-gradient(150deg, #f87171, #450a0a)",
      },
      {
        name: "Theo Marsh",
        initials: "TM",
        gradient: "linear-gradient(150deg, #818cf8, #1e1b4b)",
      },
      {
        name: "Juno Vale",
        initials: "JV",
        gradient: "linear-gradient(150deg, #c084fc, #3b0764)",
      },
      {
        name: "Ivy Solene",
        initials: "IS",
        gradient: "linear-gradient(150deg, #f472b6, #500724)",
      },
    ],
  },
  {
    id: "kai-sutton",
    name: "Kai Sutton",
    initials: "KS",
    gradient: "linear-gradient(150deg, #fb923c, #7c2d12)",
    description:
      "Breakout pop act with a knack for summer anthems and stadium-ready choruses. Two EPs deep and climbing.",
    roles: [
      {
        role: "Vocal",
        count: 19,
        songs: [
          {
            title: "Electric Bloom",
            artist: "Kai Sutton",
            gradient: "linear-gradient(155deg, #ff8a3d 0%, #e04a1b 100%)",
          },
          {
            title: "Solar Flare",
            artist: "Kai Sutton",
            gradient: "linear-gradient(155deg, #fdba74 0%, #9a3412 100%)",
          },
        ],
      },
      {
        role: "Lyricist",
        count: 11,
        songs: [
          {
            title: "Electric Bloom",
            artist: "Kai Sutton",
            gradient: "linear-gradient(155deg, #ff8a3d 0%, #e04a1b 100%)",
          },
          {
            title: "Neon Tide",
            artist: "Wren Ashby",
            gradient: "linear-gradient(155deg, #0ea5e9 0%, #082f49 100%)",
          },
        ],
      },
      {
        role: "Featuring",
        count: 4,
        songs: [
          {
            title: "City Lights",
            artist: "Sable Cole",
            gradient: "linear-gradient(155deg, #ef4444 0%, #450a0a 100%)",
          },
          {
            title: "Runaway",
            artist: "Theo Marsh",
            gradient: "linear-gradient(155deg, #6366f1 0%, #1e1b4b 100%)",
          },
        ],
      },
    ],
    crossoverArtists: [
      {
        name: "Rocco James",
        initials: "RJ",
        gradient: "linear-gradient(150deg, #fb7185, #4c0519)",
      },
      {
        name: "Faye Winters",
        initials: "FW",
        gradient: "linear-gradient(150deg, #a3e635, #1a2e05)",
      },
      {
        name: "Juno Vale",
        initials: "JV",
        gradient: "linear-gradient(150deg, #c084fc, #3b0764)",
      },
      {
        name: "Dax Rowen",
        initials: "DR",
        gradient: "linear-gradient(150deg, #34d399, #064e3b)",
      },
    ],
  },
  {
    id: "wren-ashby",
    name: "Wren Ashby",
    initials: "WA",
    gradient: "linear-gradient(150deg, #38bdf8, #0c4a6e)",
    description:
      "Dream-pop singer-songwriter blending airy vocals with understated, bass-driven production.",
    roles: [
      {
        role: "Vocal",
        count: 15,
        songs: [
          {
            title: "Neon Tide",
            artist: "Wren Ashby",
            gradient: "linear-gradient(155deg, #0ea5e9 0%, #082f49 100%)",
          },
          {
            title: "Lost & Found",
            artist: "Wren Ashby",
            gradient: "linear-gradient(155deg, #84cc16 0%, #1a2e05 100%)",
          },
        ],
      },
      {
        role: "Composer",
        count: 9,
        songs: [
          {
            title: "Neon Tide",
            artist: "Wren Ashby",
            gradient: "linear-gradient(155deg, #0ea5e9 0%, #082f49 100%)",
          },
        ],
      },
      {
        role: "Producer",
        count: 3,
        songs: [
          {
            title: "Undertow",
            artist: "Faye Winters",
            gradient: "linear-gradient(155deg, #f43f5e 0%, #4c0519 100%)",
          },
        ],
      },
    ],
    crossoverArtists: [
      {
        name: "Marlowe",
        initials: "M",
        gradient: "linear-gradient(150deg, #fbbf24, #78350f)",
      },
      {
        name: "Sable Cole",
        initials: "SC",
        gradient: "linear-gradient(150deg, #f87171, #450a0a)",
      },
      {
        name: "Theo Marsh",
        initials: "TM",
        gradient: "linear-gradient(150deg, #818cf8, #1e1b4b)",
      },
      {
        name: "Ivy Solene",
        initials: "IS",
        gradient: "linear-gradient(150deg, #f472b6, #500724)",
      },
    ],
  },
  {
    id: "marlowe",
    name: "Marlowe",
    initials: "M",
    gradient: "linear-gradient(150deg, #fbbf24, #78350f)",
    description:
      "Singer-songwriter and in-demand collaborator, celebrated for instantly hummable melodies across genres.",
    roles: [
      {
        role: "Vocal",
        count: 21,
        songs: [
          {
            title: "Golden Hour",
            artist: "Marlowe",
            gradient: "linear-gradient(155deg, #f59e0b 0%, #7c2d12 100%)",
          },
          {
            title: "Better Days",
            artist: "Marlowe",
            gradient: "linear-gradient(155deg, #eab308 0%, #713f12 100%)",
          },
        ],
      },
      {
        role: "Lyricist",
        count: 14,
        songs: [
          {
            title: "Golden Hour",
            artist: "Marlowe",
            gradient: "linear-gradient(155deg, #f59e0b 0%, #7c2d12 100%)",
          },
          {
            title: "Slow Burn",
            artist: "Faye Winters",
            gradient: "linear-gradient(155deg, #a855f7 0%, #2e1065 100%)",
          },
        ],
      },
      {
        role: "Composer",
        count: 7,
        songs: [
          {
            title: "Golden Hour",
            artist: "Marlowe",
            gradient: "linear-gradient(155deg, #f59e0b 0%, #7c2d12 100%)",
          },
        ],
      },
      {
        role: "Featuring",
        count: 2,
        songs: [
          {
            title: "Halfway Home",
            artist: "Dax Rowen",
            gradient: "linear-gradient(155deg, #fbbf24 0%, #78350f 100%)",
          },
        ],
      },
    ],
    crossoverArtists: [
      {
        name: "Wren Ashby",
        initials: "WA",
        gradient: "linear-gradient(150deg, #38bdf8, #0c4a6e)",
      },
      {
        name: "Ivy Solene",
        initials: "IS",
        gradient: "linear-gradient(150deg, #f472b6, #500724)",
      },
      {
        name: "Dax Rowen",
        initials: "DR",
        gradient: "linear-gradient(150deg, #34d399, #064e3b)",
      },
      {
        name: "Sable Cole",
        initials: "SC",
        gradient: "linear-gradient(150deg, #f87171, #450a0a)",
      },
    ],
  },
]

export function getArtistById(id: string) {
  return ARTISTS.find((artist) => artist.id === id)
}

export const ALBUMS: Album[] = [
  {
    id: "dandelion",
    title: "dandelion",
    artist: "Olivia Rodrigo",
    releaseDate: "12 June 2026",
    gradient: "linear-gradient(155deg, #9db8d8 0%, #384a68 100%)",
    rating: 3.9,
    ratingCount: 940,
    tracks: [
      { number: 1, title: "overexposed" },
      { number: 2, title: "runner up" },
      { number: 3, title: "false start" },
      { number: 4, title: "half a heart" },
      { number: 5, title: "stupid song" },
      { number: 6, title: "confetti" },
      { number: 7, title: "afterthought" },
      { number: 8, title: "brand new low" },
      { number: 9, title: "spiral" },
      { number: 10, title: "comedown" },
      { number: 11, title: "over it" },
      { number: 12, title: "hindsight" },
    ],
    reviews: [
      {
        reviewer: "porchlightradio",
        initials: "PR",
        gradient: "linear-gradient(150deg, #64748b, #1e293b)",
        rating: 4,
        text: 'Front to back this is the most cohesive thing she\'s put out. "comedown" alone is worth the price of admission.',
        likes: 34,
      },
      {
        reviewer: "meadow.tapes",
        initials: "MT",
        gradient: "linear-gradient(150deg, #10b981, #064e3b)",
        rating: 3.5,
        text: "Some real highs here but the back half sags a little. Still, a solid step forward production-wise.",
        likes: 6,
      },
    ],
  },
]

export function getAlbumById(id: string) {
  return ALBUMS.find((album) => album.id === id)
}

function mediaRefOf(
  media: { id: string; title: string; artist: string; gradient: string },
  mediaType: "Song" | "Album"
): MediaRef {
  return {
    mediaId: media.id,
    mediaType,
    mediaTitle: media.title,
    mediaArtist: media.artist,
    gradient: media.gradient,
  }
}

function reviewOf(
  media: { id: string; title: string; artist: string; gradient: string },
  mediaType: "Song" | "Album",
  overrides: { rating: number; text: string; likes: number }
): ProfileReview {
  return { ...mediaRefOf(media, mediaType), ...overrides }
}

function likedReviewOf(
  media: { id: string; title: string; artist: string; gradient: string },
  mediaType: "Song" | "Album",
  review: Review
): LikedReview {
  return {
    ...reviewOf(media, mediaType, review),
    reviewer: review.reviewer,
  }
}

const midnightGlowSong = getSongById("midnight-glow")!
const electricBloomSong = getSongById("electric-bloom")!
const neonTideSong = getSongById("neon-tide")!
const stupidSong = getSongById("stupid-song")!
const dandelionAlbum = getAlbumById("dandelion")!

export const WRITTEN_REVIEWS: ProfileReview[] = [
  reviewOf(dandelionAlbum, "Album", {
    rating: 4,
    text: 'A really consistent listen front to back — "stupid song" and "comedown" are the standouts for me.',
    likes: 15,
  }),
  reviewOf(midnightGlowSong, "Song", {
    rating: 5,
    text: "This has been on repeat since it dropped, the synth work in the last chorus completely sells it.",
    likes: 9,
  }),
  reviewOf(electricBloomSong, "Song", {
    rating: 4,
    text: "Perfect summer single, the hook is impossible to get out of your head.",
    likes: 5,
  }),
]

export const LIKED_REVIEWS: LikedReview[] = [
  likedReviewOf(dandelionAlbum, "Album", dandelionAlbum.reviews[0]!),
  likedReviewOf(neonTideSong, "Song", neonTideSong.reviews[0]!),
  likedReviewOf(electricBloomSong, "Song", electricBloomSong.reviews[0]!),
  likedReviewOf(stupidSong, "Song", stupidSong.reviews[1]!),
]

export const PLAYLISTS: Playlist[] = [
  {
    id: "late-night-drive",
    title: "Late Night Drive",
    description:
      "Slow-burning synths and low-key basslines for empty highways after midnight.",
    gradient: "linear-gradient(155deg, #6366f1 0%, #1e1b4b 100%)",
    creator: CURRENT_USER.name,
    songCount: 24,
    songs: ALL_SONGS.slice(0, 6),
  },
  {
    id: "workout-mix",
    title: "Workout Mix",
    description: "High-tempo tracks to keep the energy up through every set.",
    gradient: "linear-gradient(155deg, #f97316 0%, #431407 100%)",
    creator: "Alex Rivera",
    songCount: 32,
    songs: ALL_SONGS.slice(6, 12),
  },
  {
    id: "chill-study-session",
    title: "Chill Study Session",
    description:
      "Mellow, unobtrusive tracks built for long stretches of focus.",
    gradient: "linear-gradient(155deg, #38bdf8 0%, #0c4a6e 100%)",
    creator: "Maya Chen",
    songCount: 18,
    songs: ALL_SONGS.slice(12, 18),
  },
  {
    id: "throwback-bops",
    title: "Throwback Bops",
    description: "The songs you knew every word to the first time around.",
    gradient: "linear-gradient(155deg, #ec4899 0%, #500724 100%)",
    creator: "Jordan Lee",
    songCount: 45,
    songs: ALL_SONGS.slice(18, 24),
  },
  {
    id: "sunday-morning",
    title: "Sunday Morning",
    description: "Easygoing tracks for slow starts and second cups of coffee.",
    gradient: "linear-gradient(155deg, #fbbf24 0%, #78350f 100%)",
    creator: CURRENT_USER.name,
    songCount: 12,
    songs: ALL_SONGS.slice(24, 26),
  },
]

export function getPlaylistById(id: string) {
  return PLAYLISTS.find((playlist) => playlist.id === id)
}

const LISTENED_ALBUM_TITLES = [
  "Paper Moons",
  "Static & Gold",
  "Midnight Ferry",
  "Sundowner",
  "Glass Orchard",
  "Roadside Attraction",
  "Low Tide",
  "Marigold",
]

const LISTENED_ALBUM_GRADIENTS = [ALBUMS[0]!.gradient, ...ALL_SONGS_GRADIENTS]

export const LISTENED_MEDIA: MockLibraryMedia[] = [
  ...ALL_SONGS.slice(0, 20).map((song) => ({
    title: song.title,
    artist: song.artist,
    gradient: song.gradient,
    releaseDate: song.releaseDate!,
    plays: song.plays!,
    mediaType: "Song" as const,
  })),
  ...LISTENED_ALBUM_TITLES.map((title, index) => {
    const decadeStart = ALL_SONGS_DECADES[index % ALL_SONGS_DECADES.length]!
    const year = decadeStart + ((index * 9) % 10)
    const month = (index * 4) % 12
    const day = 1 + ((index * 13) % 28)
    const releaseDate = new Date(year, month, day)

    return {
      title,
      artist: POPULAR_ARTISTS[(index + 3) % POPULAR_ARTISTS.length]!.name,
      gradient:
        LISTENED_ALBUM_GRADIENTS[index % LISTENED_ALBUM_GRADIENTS.length]!,
      plays: 8000 + ((index * 53) % LISTENED_ALBUM_TITLES.length) * 12000,
      releaseDate: releaseDate.toISOString(),
      mediaType: "Album" as const,
    }
  }),
]

const LIKED_ALBUM_TITLES = [
  "Velvet Horizon",
  "Northbound",
  "Cathedral Static",
  "Afterlight",
  "Coastline Runner",
  "Blue Hour Radio",
]

const LIKED_ALBUM_GRADIENTS = [ALBUMS[0]!.gradient, ...ALL_SONGS_GRADIENTS]

export const LIKED_MEDIA: MockLibraryMedia[] = [
  ...ALL_SONGS.slice(20, 34).map((song) => ({
    title: song.title,
    artist: song.artist,
    gradient: song.gradient,
    releaseDate: song.releaseDate!,
    plays: song.plays!,
    mediaType: "Song" as const,
  })),
  ...LIKED_ALBUM_TITLES.map((title, index) => {
    const decadeStart = ALL_SONGS_DECADES[index % ALL_SONGS_DECADES.length]!
    const year = decadeStart + ((index * 6) % 10)
    const month = (index * 3) % 12
    const day = 1 + ((index * 17) % 28)
    const releaseDate = new Date(year, month, day)

    return {
      title,
      artist: POPULAR_ARTISTS[(index + 5) % POPULAR_ARTISTS.length]!.name,
      gradient: LIKED_ALBUM_GRADIENTS[index % LIKED_ALBUM_GRADIENTS.length]!,
      plays: 5000 + ((index * 41) % LIKED_ALBUM_TITLES.length) * 9000,
      releaseDate: releaseDate.toISOString(),
      mediaType: "Album" as const,
    }
  }),
]

export const FOLLOWING: CommunityMember[] = [
  {
    id: "yingyangman",
    name: "yingyangman",
    initials: "YM",
    gradient: "linear-gradient(150deg, #64748b, #1e293b)",
  },
  {
    id: "waveridr",
    name: "waveridr",
    initials: "WR",
    gradient: "linear-gradient(150deg, #7c3aed, #2e1065)",
  },
  {
    id: "kai-codes",
    name: "kai.codes",
    initials: "KC",
    gradient: "linear-gradient(150deg, #38bdf8, #0c4a6e)",
  },
  {
    id: "sundeckstereo",
    name: "sundeckstereo",
    initials: "SS",
    gradient: "linear-gradient(150deg, #ff8a3d, #c94f1b)",
  },
  {
    id: "nightowlfm",
    name: "nightowlfm",
    initials: "NF",
    gradient: "linear-gradient(150deg, #0ea5e9, #082f49)",
  },
]

export const FOLLOWERS: CommunityMember[] = [
  {
    id: "ansherina-torres",
    name: "Ansherina Torres",
    initials: "AT",
    gradient: "linear-gradient(150deg, #f472b6, #500724)",
  },
  {
    id: "reeve-b",
    name: "reeve.b",
    initials: "RB",
    gradient: "linear-gradient(150deg, #fbbf24, #78350f)",
  },
  {
    id: "static-hearts",
    name: "static.hearts",
    initials: "SH",
    gradient: "linear-gradient(150deg, #f87171, #450a0a)",
  },
  {
    id: "porchlightradio",
    name: "porchlightradio",
    initials: "PR",
    gradient: "linear-gradient(150deg, #a3e635, #1a2e05)",
  },
  {
    id: "meadow-tapes",
    name: "meadow.tapes",
    initials: "MT",
    gradient: "linear-gradient(150deg, #c084fc, #3b0764)",
  },
]

export const BLOCKED: CommunityMember[] = [
  {
    id: "staticnoisebot",
    name: "staticnoisebot",
    initials: "SN",
    gradient: "linear-gradient(150deg, #fb7185, #4c0519)",
  },
]

export const SUGGESTED_GENRES: string[] = [
  "Pop",
  "Hip-Hop",
  "R&B",
  "Rock",
  "Indie",
  "Electronic",
  "Jazz",
  "Classical",
  "Country",
  "K-Pop",
]

export const SUGGESTED_MEMBERS: CommunityMember[] = [
  {
    id: "duskframes",
    name: "duskframes",
    initials: "DF",
    gradient: "linear-gradient(150deg, #fb923c, #7c2d12)",
  },
  {
    id: "lunarcassette",
    name: "lunarcassette",
    initials: "LC",
    gradient: "linear-gradient(150deg, #38bdf8, #0c4a6e)",
  },
  {
    id: "reeve-landry",
    name: "Reeve Landry",
    initials: "RL",
    gradient: "linear-gradient(150deg, #34d399, #064e3b)",
  },
  {
    id: "afterglow-fm",
    name: "afterglow.fm",
    initials: "AF",
    gradient: "linear-gradient(150deg, #f472b6, #500724)",
  },
  {
    id: "quietstaticco",
    name: "quietstaticco",
    initials: "QS",
    gradient: "linear-gradient(150deg, #818cf8, #1e1b4b)",
  },
  {
    id: "halden-cruz",
    name: "Halden Cruz",
    initials: "HC",
    gradient: "linear-gradient(150deg, #fbbf24, #78350f)",
  },
  {
    id: "velvetrewind",
    name: "velvetrewind",
    initials: "VR",
    gradient: "linear-gradient(150deg, #c084fc, #3b0764)",
  },
  {
    id: "marisol-bray",
    name: "Marisol Bray",
    initials: "MB",
    gradient: "linear-gradient(150deg, #f87171, #450a0a)",
  },
]

const [yingyangman, waveridr, kaiCodes, sundeckstereo, nightowlfm] =
  FOLLOWING as [
    CommunityMember,
    CommunityMember,
    CommunityMember,
    CommunityMember,
    CommunityMember,
  ]

export const FEED_ITEMS: FeedItem[] = [
  {
    id: "1",
    member: waveridr,
    time: "2h",
    kind: "review",
    review: reviewOf(midnightGlowSong, "Song", {
      rating: 4.5,
      text: "The synth pads on this one are so lush, this is easily going in my late night driving playlist.",
      likes: 12,
    }),
  },
  {
    id: "2",
    member: kaiCodes,
    time: "3h",
    kind: "review",
    review: reviewOf(midnightGlowSong, "Song", {
      rating: 4,
      text: "Solid production, love the vocal layering in the bridge.",
      likes: 3,
    }),
  },
  {
    id: "3",
    member: sundeckstereo,
    time: "5h",
    kind: "like",
    media: mediaRefOf(neonTideSong, "Song"),
  },
  {
    id: "4",
    member: nightowlfm,
    time: "8h",
    kind: "listen",
    media: mediaRefOf(dandelionAlbum, "Album"),
  },
  {
    id: "5",
    member: yingyangman,
    time: "1d",
    kind: "follow",
    followed: SUGGESTED_MEMBERS[2]!,
  },
  {
    id: "6",
    member: sundeckstereo,
    time: "1d",
    kind: "review",
    review: reviewOf(electricBloomSong, "Song", {
      rating: 5,
      text: "This is the song of the summer, no debate.",
      likes: 27,
    }),
  },
  {
    id: "7",
    member: waveridr,
    time: "2d",
    kind: "listen",
    media: mediaRefOf(stupidSong, "Song"),
  },
  {
    id: "8",
    member: kaiCodes,
    time: "2d",
    kind: "follow",
    followed: FOLLOWERS[4]!,
  },
  {
    id: "9",
    member: waveridr,
    time: "3d",
    kind: "like",
    media: mediaRefOf(dandelionAlbum, "Album"),
  },
]

export const NOTIFICATIONS: NotificationItem[] = [
  { id: "1", member: FOLLOWERS[0]!, time: "5m", isNew: true, kind: "follow" },
  {
    id: "2",
    member: waveridr,
    time: "20m",
    isNew: true,
    kind: "like",
    review: WRITTEN_REVIEWS[0]!,
  },
  {
    id: "3",
    member: FOLLOWERS[1]!,
    time: "1h",
    isNew: true,
    kind: "like",
    review: WRITTEN_REVIEWS[1]!,
  },
  {
    id: "4",
    member: kaiCodes,
    time: "4h",
    kind: "like",
    review: WRITTEN_REVIEWS[0]!,
  },
  { id: "5", member: FOLLOWERS[2]!, time: "9h", kind: "follow" },
  {
    id: "6",
    member: sundeckstereo,
    time: "1d",
    kind: "like",
    review: WRITTEN_REVIEWS[2]!,
  },
  { id: "7", member: FOLLOWERS[3]!, time: "2d", kind: "follow" },
  {
    id: "8",
    member: nightowlfm,
    time: "3d",
    kind: "like",
    review: WRITTEN_REVIEWS[1]!,
  },
  { id: "9", member: FOLLOWERS[4]!, time: "5d", kind: "follow" },
  {
    id: "10",
    member: yingyangman,
    time: "1w",
    kind: "like",
    review: WRITTEN_REVIEWS[2]!,
  },
]

const USER_BIOS: Record<string, string> = {
  yingyangman:
    "Long-form opinions about short songs. Always listening to the bridge.",
  waveridr:
    "Night drives and synth pads. Building the perfect after-midnight playlist.",
  "kai-codes": "Writes code by day, picks apart vocal layering by night.",
  sundeckstereo: "Chasing the song of the summer, all year round.",
  nightowlfm: "Basslines over everything. Mostly awake after 1am.",
  "ansherina-torres": "Lyrics first. Keeps a notebook of favourite lines.",
  "reeve-b": "Here for the hooks. Skips long outros.",
  "static-hearts": "B-sides, deep cuts and early demos.",
  porchlightradio: "Albums front to back, never on shuffle.",
  "meadow-tapes": "Cassette collector with a soft spot for warm production.",
  "reeve-landry":
    "Singer-songwriter sharing what's on repeat between sessions.",
}

const USER_INTERESTS: Record<string, string[]> = {
  waveridr: ["Electronic", "Pop", "Indie"],
  "kai-codes": ["R&B", "Hip-Hop"],
  sundeckstereo: ["Pop", "K-Pop"],
  nightowlfm: ["Jazz", "Electronic"],
  porchlightradio: ["Rock", "Country", "Indie"],
  "reeve-landry": ["Indie"],
}

export function getUserById(id: string): UserProfile | undefined {
  if (id === CURRENT_USER.id) {
    return {
      ...CURRENT_USER,
      bio: "Collecting songs worth a second listen.",
      interests: [],
      listened: LISTENED_MEDIA,
      liked: LIKED_MEDIA,
      reviewed: WRITTEN_REVIEWS.map(
        ({ mediaTitle, mediaArtist, gradient, rating }) => ({
          title: mediaTitle,
          artist: mediaArtist,
          gradient,
          rating,
        })
      ),
    }
  }

  const members = [...FOLLOWING, ...FOLLOWERS, ...BLOCKED, ...SUGGESTED_MEMBERS]
  const index = members.findIndex((member) => member.id === id)
  const member = members[index]
  if (!member) return undefined

  const activity = FEED_ITEMS.filter((item) => item.member.id === id)
  const activityMedia = (kind: "like" | "listen") =>
    activity.flatMap((item) =>
      item.kind === kind
        ? [
            {
              title: item.media.mediaTitle,
              artist: item.media.mediaArtist,
              gradient: item.media.gradient,
            },
          ]
        : []
    )

  return {
    ...member,
    bio: USER_BIOS[id] ?? "",
    interests: USER_INTERESTS[id] ?? [],
    listened: [
      ...activityMedia("listen"),
      ...ALL_SONGS.slice(index, index + 8),
    ],
    liked: [
      ...activityMedia("like"),
      ...ALL_SONGS.slice(index + 20, index + 26),
    ],
    reviewed: [...SONGS, ...ALBUMS].flatMap((media) =>
      media.reviews
        .filter((review) => review.reviewer === member.name)
        .map(({ rating }) => ({
          title: media.title,
          artist: media.artist,
          gradient: media.gradient,
          rating,
        }))
    ),
  }
}
