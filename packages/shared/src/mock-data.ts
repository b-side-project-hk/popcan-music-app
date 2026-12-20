import type {
  Album,
  Artist,
  ArtistRef,
  Credit,
  FeedItem,
  LikedReview,
  MediaItem,
  MediaRef,
  NotificationItem,
  Playlist,
  ProfileReview,
  Review,
  Song,
  SongSummary,
  UserProfile,
  UserRef,
} from "./types.js"

// Pictures come from `pnpm db:seed`. Songs without a number have no picture.
const IMAGE_FOLDER = "/mock-images/img-article-"
const FIRST_IMAGE_NUMBER = 1591
const DECADES = [2020, 2010, 2000, 1990, 1980]

function imageOf(index: number): string {
  return `${IMAGE_FOLDER}${FIRST_IMAGE_NUMBER + index}.jpg`
}

function dateOf(index: number, step: number): string {
  const year = DECADES[index % DECADES.length]! + ((index * step) % 10)
  const month = (index * 5) % 12
  const day = 1 + ((index * 11) % 28)
  return new Date(Date.UTC(year, month, day)).toISOString().slice(0, 10)
}

export const CURRENT_USER: UserRef = {
  id: "robin-hale",
  name: "Robin Hale",
  imageUrl: null,
}

export const CURRENT_USER_EMAIL = "robin.hale@example.com"

export const POPULAR_ARTISTS: ArtistRef[] = [
  { id: 1, name: "Nova Ray", imageUrl: imageOf(200) },
  { id: 2, name: "Kai Sutton", imageUrl: imageOf(201) },
  { id: 3, name: "Wren Ashby", imageUrl: null },
  { id: 4, name: "Marlowe", imageUrl: imageOf(203) },
  { id: 5, name: "Sable Cole", imageUrl: null },
  { id: 6, name: "Theo Marsh", imageUrl: null },
  { id: 7, name: "Ivy Solene", imageUrl: imageOf(206) },
  { id: 8, name: "Dax Rowen", imageUrl: null },
  { id: 9, name: "Faye Winters", imageUrl: null },
  { id: 10, name: "Rocco James", imageUrl: null },
  { id: 11, name: "Juno Vale", imageUrl: null },
]

function artistRefOf(name: string): ArtistRef {
  return POPULAR_ARTISTS.find((artist) => artist.name === name)!
}

// [title, artist] for the home page rows. The song id is 101 + the position.
const HIT_ROWS: [string, string][] = [
  ["Midnight Glow", "Nova Ray"],
  ["Electric Bloom", "Kai Sutton"],
  ["Neon Tide", "Wren Ashby"],
  ["Golden Hour", "Marlowe"],
  ["Static Heart", "Juno Vale"],
  ["Afterglow", "Reeve Landry"],
  ["Paper Moon", "Ivy Solene"],
  ["Halfway Home", "Dax Rowen"],
  ["Undertow", "Faye Winters"],
  ["City Lights", "Sable Cole"],
  ["Runaway", "Theo Marsh"],
  ["Velvet Sky", "Ivy Solene"],
  ["Paper Planes (Remix)", "Dax Rowen"],
  ["Slow Burn", "Faye Winters"],
  ["Wildfire", "Rocco James"],
  ["Glass Heart", "Nova Ray"],
  ["Lost & Found", "Wren Ashby"],
  ["Better Days", "Marlowe"],
]

const NEW_HIT_COUNT = 9
const NO_PICTURE_HIT_INDEXES = [8, 13]

const HITS: SongSummary[] = HIT_ROWS.map(([title, artist], index) => ({
  id: 101 + index,
  title,
  artist,
  imageUrl: NO_PICTURE_HIT_INDEXES.includes(index) ? null : imageOf(index),
}))

export const NEW_HITS: SongSummary[] = HITS.slice(0, NEW_HIT_COUNT)
export const POPULAR_HITS: SongSummary[] = HITS.slice(NEW_HIT_COUNT)

const ALL_SONG_TITLES = [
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

export const ALL_SONGS: SongSummary[] = ALL_SONG_TITLES.map((title, index) => ({
  id: 201 + index,
  title,
  artist: POPULAR_ARTISTS[index % POPULAR_ARTISTS.length]!.name,
  imageUrl: index % 9 === 4 ? null : imageOf(20 + index),
  releaseDate: dateOf(index, 7),
}))

const ALBUM_ROWS: [string, string][] = [
  ["Paper Moons", "Nova Ray"],
  ["Static & Gold", "Kai Sutton"],
  ["Midnight Ferry", "Wren Ashby"],
  ["Sundowner", "Marlowe"],
]

const ALBUM_ITEMS: MediaItem[] = ALBUM_ROWS.map(([title, artist], index) => ({
  type: "album",
  id: 21 + index,
  title,
  artist,
  imageUrl: imageOf(80 + index),
  releaseDate: dateOf(index, 9),
}))

function songItemsOf(songs: SongSummary[]): MediaItem[] {
  return songs.map((song) => ({ ...song, type: "song" }))
}

export const LISTENED_MEDIA: MediaItem[] = [
  ...songItemsOf(ALL_SONGS.slice(0, 20)),
  ...ALBUM_ITEMS,
]

export const LIKED_MEDIA: MediaItem[] = [
  ...songItemsOf(ALL_SONGS.slice(20, 34)),
  ...ALBUM_ITEMS,
]

export const FOLLOWING: UserRef[] = [
  { id: "yingyangman", name: "yingyangman", imageUrl: null },
  { id: "waveridr", name: "waveridr", imageUrl: imageOf(120) },
  { id: "kai-codes", name: "kai.codes", imageUrl: null },
  { id: "sundeckstereo", name: "sundeckstereo", imageUrl: null },
  { id: "nightowlfm", name: "nightowlfm", imageUrl: null },
]

export const FOLLOWERS: UserRef[] = [
  { id: "ansherina-torres", name: "Ansherina Torres", imageUrl: null },
  { id: "reeve-b", name: "reeve.b", imageUrl: null },
  { id: "static-hearts", name: "static.hearts", imageUrl: null },
  { id: "porchlightradio", name: "porchlightradio", imageUrl: null },
  { id: "meadow-tapes", name: "meadow.tapes", imageUrl: null },
]

export const BLOCKED: UserRef[] = [
  { id: "staticnoisebot", name: "staticnoisebot", imageUrl: null },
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

export const SUGGESTED_MEMBERS: UserRef[] = [
  { id: "duskframes", name: "duskframes", imageUrl: null },
  { id: "lunarcassette", name: "lunarcassette", imageUrl: null },
  { id: "reeve-landry", name: "Reeve Landry", imageUrl: null },
  { id: "afterglow-fm", name: "afterglow.fm", imageUrl: null },
  { id: "quietstaticco", name: "quietstaticco", imageUrl: null },
  { id: "halden-cruz", name: "Halden Cruz", imageUrl: null },
  { id: "velvetrewind", name: "velvetrewind", imageUrl: null },
  { id: "marisol-bray", name: "Marisol Bray", imageUrl: null },
]

const MEMBERS = [...FOLLOWING, ...FOLLOWERS, ...BLOCKED, ...SUGGESTED_MEMBERS]

function memberOf(name: string): UserRef {
  return MEMBERS.find((member) => member.name === name)!
}

function creditOf(name: string, roles: string[]): Credit {
  const artist = artistRefOf(name)
  return {
    artistId: artist.id,
    name: artist.name,
    imageUrl: artist.imageUrl,
    roles,
  }
}

const SONG_DEFAULTS = {
  spotifyUrl: null,
  appleMusicUrl: null,
  isLiked: false,
  isListened: false,
  myReview: null,
  myDraft: null,
}

export const SONGS: Song[] = [
  {
    ...SONG_DEFAULTS,
    id: 100,
    title: "stupid song",
    artists: [{ id: 12, name: "Olivia Rodrigo" }],
    imageUrl: imageOf(60),
    releaseDate: "2026-06-12",
    rating: 3.2,
    ratingCount: 70,
    credits: [
      {
        artistId: 12,
        name: "Olivia Rodrigo",
        imageUrl: null,
        roles: ["Composer", "Lyricist"],
      },
      { artistId: 13, name: "Dan Nigro", imageUrl: null, roles: ["Producer"] },
      {
        artistId: 14,
        name: "Serban Ghenea",
        imageUrl: null,
        roles: ["Mixing Engineer"],
      },
      {
        artistId: 15,
        name: "Randy Merrill",
        imageUrl: null,
        roles: ["Mastering Engineer"],
      },
    ],
  },
  {
    ...SONG_DEFAULTS,
    id: 101,
    title: "Midnight Glow",
    artists: [{ id: 1, name: "Nova Ray" }],
    imageUrl: HITS[0]!.imageUrl,
    releaseDate: "2026-03-03",
    rating: 4.6,
    ratingCount: 1240,
    credits: [
      creditOf("Nova Ray", ["Composer"]),
      {
        artistId: 16,
        name: "Rhea Solberg",
        imageUrl: null,
        roles: ["Lyricist"],
      },
      { artistId: 17, name: "Idris Kane", imageUrl: null, roles: ["Producer"] },
      {
        artistId: 18,
        name: "Priya Basu",
        imageUrl: null,
        roles: ["Mixing Engineer"],
      },
    ],
  },
  {
    ...SONG_DEFAULTS,
    id: 102,
    title: "Electric Bloom",
    artists: [{ id: 2, name: "Kai Sutton" }],
    imageUrl: HITS[1]!.imageUrl,
    releaseDate: "2026-01-18",
    rating: 4.1,
    ratingCount: 358,
    credits: [
      creditOf("Kai Sutton", ["Composer"]),
      creditOf("Faye Winters", ["Lyricist"]),
      creditOf("Rocco James", ["Producer"]),
    ],
  },
  {
    ...SONG_DEFAULTS,
    id: 103,
    title: "Neon Tide",
    artists: [{ id: 3, name: "Wren Ashby" }],
    imageUrl: HITS[2]!.imageUrl,
    releaseDate: "2026-04-27",
    rating: null,
    ratingCount: 0,
    credits: [
      creditOf("Wren Ashby", ["Composer"]),
      creditOf("Marlowe", ["Lyricist"]),
      creditOf("Sable Cole", ["Producer"]),
    ],
  },
]

export function getSongById(id: number): Song | undefined {
  return SONGS.find((song) => song.id === id)
}

export const ALBUMS: Album[] = [
  {
    ...SONG_DEFAULTS,
    id: 20,
    title: "dandelion",
    artists: [{ id: 12, name: "Olivia Rodrigo" }],
    imageUrl: imageOf(60),
    releaseDate: "2026-06-12",
    rating: 3.9,
    ratingCount: 940,
    tracks: [
      "overexposed",
      "runner up",
      "false start",
      "half a heart",
      "stupid song",
      "confetti",
      "afterthought",
      "brand new low",
      "spiral",
      "comedown",
      "over it",
      "hindsight",
    ].map((title, index) => ({
      id: 300 + index,
      number: index + 1,
      title,
      isLiked: false,
    })),
  },
]

export function getAlbumById(id: number): Album | undefined {
  return ALBUMS.find((album) => album.id === id)
}

function reviewOf(
  id: string,
  userName: string,
  rating: number,
  text: string,
  likeCount: number
): Review {
  return {
    id,
    user: memberOf(userName),
    rating,
    text,
    likeCount,
    isLiked: false,
    createdAt: "2026-12-19T08:00:00Z",
  }
}

const REVIEWS: Record<string, Review[]> = {
  "song-100": [
    reviewOf(
      "r1",
      "yingyangman",
      2.5,
      "I kind of liked parts of this song, but other parts felt really a mess. The bridge took up like half the runtime before the song decided what it actually wants to be about and when it did it felt off. And the production obviously doesn't need to be explained in like actual detail but what was going on in the mix felt disjointed I guess? Where the verses were really stripped back but then would drop into a wall of synths just randomly?",
      0
    ),
    reviewOf(
      "r2",
      "Ansherina Torres",
      3,
      '"There are some things, though, I know for certain. Always throw spilled salt over your left shoulder, keep rosemary by your garden gate, plant lavender for luck, and fall in love [with life] whenever you can."',
      0
    ),
  ],
  "song-101": [
    reviewOf(
      "r3",
      "waveridr",
      4.5,
      "The synth pads on this one are so lush, this is easily going in my late night driving playlist.",
      12
    ),
    reviewOf(
      "r4",
      "kai.codes",
      4,
      "Solid production, love the vocal layering in the bridge.",
      3
    ),
  ],
  "song-102": [
    reviewOf(
      "r5",
      "sundeckstereo",
      5,
      "This is the song of the summer, no debate.",
      27
    ),
    reviewOf(
      "r6",
      "reeve.b",
      3.5,
      "Catchy hook but the outro drags a bit longer than it needs to.",
      0
    ),
  ],
  "song-103": [
    reviewOf(
      "r7",
      "nightowlfm",
      4,
      "Underrated. The bassline alone deserves more attention.",
      5
    ),
    reviewOf(
      "r8",
      "static.hearts",
      2.5,
      "Not bad but feels like a b-side compared to their earlier work.",
      1
    ),
  ],
  "album-20": [
    reviewOf(
      "r9",
      "porchlightradio",
      4,
      'Front to back this is the most cohesive thing she\'s put out. "comedown" alone is worth the price of admission.',
      34
    ),
    reviewOf(
      "r10",
      "meadow.tapes",
      3.5,
      "Some real highs here but the back half sags a little. Still, a solid step forward production-wise.",
      6
    ),
  ],
}

export function getReviews(type: "song" | "album", id: number): Review[] {
  return REVIEWS[`${type}-${id}`] ?? []
}

function songRefsOf(...titles: string[]): SongSummary[] {
  return titles.map((title) => HITS.find((song) => song.title === title)!)
}

export const ARTISTS: Artist[] = [
  {
    id: 1,
    name: "Nova Ray",
    imageUrl: POPULAR_ARTISTS[0]!.imageUrl,
    description:
      "Synth-pop artist known for lush, late-night production and soaring vocal hooks. Based in Los Angeles.",
    spotifyUrl: null,
    appleMusicUrl: null,
    roles: [
      {
        role: "Vocal",
        count: 24,
        songs: songRefsOf("Midnight Glow", "Glass Heart"),
      },
      {
        role: "Composer",
        count: 18,
        songs: songRefsOf("Midnight Glow", "Glass Heart"),
      },
      {
        role: "Producer",
        count: 6,
        songs: songRefsOf("Static Heart", "Wildfire"),
      },
    ],
    crossoverArtists: [
      artistRefOf("Sable Cole"),
      artistRefOf("Theo Marsh"),
      artistRefOf("Juno Vale"),
      artistRefOf("Ivy Solene"),
    ],
  },
  {
    id: 2,
    name: "Kai Sutton",
    imageUrl: POPULAR_ARTISTS[1]!.imageUrl,
    description:
      "Breakout pop act with a knack for summer anthems and stadium-ready choruses. Two EPs deep and climbing.",
    spotifyUrl: null,
    appleMusicUrl: null,
    roles: [
      { role: "Vocal", count: 19, songs: songRefsOf("Electric Bloom") },
      { role: "Lyricist", count: 11, songs: songRefsOf("Electric Bloom") },
      {
        role: "Featuring",
        count: 4,
        songs: songRefsOf("City Lights", "Runaway"),
      },
    ],
    crossoverArtists: [
      artistRefOf("Rocco James"),
      artistRefOf("Faye Winters"),
      artistRefOf("Juno Vale"),
      artistRefOf("Dax Rowen"),
    ],
  },
  {
    id: 3,
    name: "Wren Ashby",
    imageUrl: POPULAR_ARTISTS[2]!.imageUrl,
    description:
      "Dream-pop singer-songwriter blending airy vocals with understated, bass-driven production.",
    spotifyUrl: null,
    appleMusicUrl: null,
    roles: [
      {
        role: "Vocal",
        count: 15,
        songs: songRefsOf("Neon Tide", "Lost & Found"),
      },
      { role: "Composer", count: 9, songs: songRefsOf("Neon Tide") },
      { role: "Producer", count: 3, songs: songRefsOf("Undertow") },
    ],
    crossoverArtists: [
      artistRefOf("Marlowe"),
      artistRefOf("Sable Cole"),
      artistRefOf("Theo Marsh"),
      artistRefOf("Ivy Solene"),
    ],
  },
  {
    id: 4,
    name: "Marlowe",
    imageUrl: POPULAR_ARTISTS[3]!.imageUrl,
    description:
      "Singer-songwriter and in-demand collaborator, celebrated for instantly hummable melodies across genres.",
    spotifyUrl: null,
    appleMusicUrl: null,
    roles: [
      {
        role: "Vocal",
        count: 21,
        songs: songRefsOf("Golden Hour", "Better Days"),
      },
      {
        role: "Lyricist",
        count: 14,
        songs: songRefsOf("Golden Hour", "Slow Burn"),
      },
      { role: "Composer", count: 7, songs: songRefsOf("Golden Hour") },
    ],
    crossoverArtists: [
      artistRefOf("Nova Ray"),
      artistRefOf("Kai Sutton"),
      artistRefOf("Wren Ashby"),
    ],
  },
]

export function getArtistById(id: number): Artist | undefined {
  return ARTISTS.find((artist) => artist.id === id)
}

function mediaRefOf(
  media: Song | Album,
  mediaType: "Song" | "Album"
): MediaRef {
  return {
    mediaId: media.id,
    mediaType,
    mediaTitle: media.title,
    mediaArtist: media.artists[0]!.name,
    imageUrl: media.imageUrl,
  }
}

function profileReviewOf(
  media: Song | Album,
  mediaType: "Song" | "Album",
  rating: number,
  text: string,
  likes: number
): ProfileReview {
  return { ...mediaRefOf(media, mediaType), rating, text, likes }
}

function likedReviewOf(
  media: Song | Album,
  mediaType: "Song" | "Album",
  review: Review
): LikedReview {
  return {
    ...profileReviewOf(
      media,
      mediaType,
      review.rating,
      review.text,
      review.likeCount
    ),
    reviewer: review.user.name,
  }
}

const midnightGlowSong = getSongById(101)!
const electricBloomSong = getSongById(102)!
const neonTideSong = getSongById(103)!
const stupidSong = getSongById(100)!
const dandelionAlbum = getAlbumById(20)!

export const WRITTEN_REVIEWS: ProfileReview[] = [
  profileReviewOf(
    dandelionAlbum,
    "Album",
    4,
    'A really consistent listen front to back — "stupid song" and "comedown" are the standouts for me.',
    15
  ),
  profileReviewOf(
    midnightGlowSong,
    "Song",
    5,
    "This has been on repeat since it dropped, the synth work in the last chorus completely sells it.",
    9
  ),
  profileReviewOf(
    electricBloomSong,
    "Song",
    4,
    "Perfect summer single, the hook is impossible to get out of your head.",
    5
  ),
]

export const LIKED_REVIEWS: LikedReview[] = [
  likedReviewOf(dandelionAlbum, "Album", getReviews("album", 20)[0]!),
  likedReviewOf(neonTideSong, "Song", getReviews("song", 103)[0]!),
  likedReviewOf(electricBloomSong, "Song", getReviews("song", 102)[0]!),
  likedReviewOf(stupidSong, "Song", getReviews("song", 100)[1]!),
]

export const PLAYLISTS: Playlist[] = [
  {
    id: "late-night-drive",
    name: "Late Night Drive",
    description:
      "Slow-burning synths and low-key basslines for empty highways after midnight.",
    visibility: "public",
    user: { id: CURRENT_USER.id, name: CURRENT_USER.name },
    songCount: 24,
    isSaved: false,
    songs: ALL_SONGS.slice(0, 6),
  },
  {
    id: "workout-mix",
    name: "Workout Mix",
    description: "High-tempo tracks to keep the energy up through every set.",
    visibility: "public",
    user: { id: "alex-rivera", name: "Alex Rivera" },
    songCount: 32,
    isSaved: false,
    songs: ALL_SONGS.slice(6, 12),
  },
  {
    id: "chill-study-session",
    name: "Chill Study Session",
    description:
      "Mellow, unobtrusive tracks built for long stretches of focus.",
    visibility: "public",
    user: { id: "maya-chen", name: "Maya Chen" },
    songCount: 18,
    isSaved: false,
    songs: ALL_SONGS.slice(12, 18),
  },
  {
    id: "sunday-morning",
    name: "Sunday Morning",
    description: "Easygoing tracks for slow starts and second cups of coffee.",
    visibility: "private",
    user: { id: CURRENT_USER.id, name: CURRENT_USER.name },
    songCount: 12,
    isSaved: false,
    songs: ALL_SONGS.slice(24, 26),
  },
]

export function getPlaylistById(id: string): Playlist | undefined {
  return PLAYLISTS.find((playlist) => playlist.id === id)
}

const [yingyangman, waveridr, kaiCodes, sundeckstereo, nightowlfm] =
  FOLLOWING as [UserRef, UserRef, UserRef, UserRef, UserRef]

export const FEED_ITEMS: FeedItem[] = [
  {
    id: "1",
    member: waveridr,
    time: "2h",
    kind: "review",
    review: profileReviewOf(
      midnightGlowSong,
      "Song",
      4.5,
      "The synth pads on this one are so lush, this is easily going in my late night driving playlist.",
      12
    ),
  },
  {
    id: "2",
    member: kaiCodes,
    time: "3h",
    kind: "review",
    review: profileReviewOf(
      midnightGlowSong,
      "Song",
      4,
      "Solid production, love the vocal layering in the bridge.",
      3
    ),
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

const USER_DESCRIPTIONS: Record<string, string> = {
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
  const index = MEMBERS.findIndex((member) => member.id === id)
  const isOwnProfile = id === CURRENT_USER.id
  const user = isOwnProfile ? CURRENT_USER : MEMBERS[index]
  if (!user) return undefined

  const reviewed = [...SONGS, ...ALBUMS].flatMap((media) => {
    const type = "tracks" in media ? "album" : "song"
    return getReviews(type, media.id)
      .filter((review) => review.user.id === id)
      .map((review) => ({
        type: type as "song" | "album",
        id: media.id,
        title: media.title,
        artist: media.artists[0]!.name,
        imageUrl: media.imageUrl,
        rating: review.rating,
      }))
  })

  return {
    ...user,
    description: isOwnProfile
      ? "Collecting songs worth a second listen."
      : (USER_DESCRIPTIONS[id] ?? ""),
    isFollowing: FOLLOWING.some((member) => member.id === id),
    isPrivate: false,
    followerCount: FOLLOWERS.length,
    followingCount: FOLLOWING.length,
    interests: USER_INTERESTS[id] ?? [],
    listened: isOwnProfile
      ? LISTENED_MEDIA
      : songItemsOf(ALL_SONGS.slice(index, index + 8)),
    liked: isOwnProfile
      ? LIKED_MEDIA
      : songItemsOf(ALL_SONGS.slice(index + 20, index + 26)),
    reviewed: isOwnProfile
      ? WRITTEN_REVIEWS.map((review) => ({
          type: review.mediaType === "Album" ? "album" : "song",
          id: review.mediaId,
          title: review.mediaTitle,
          artist: review.mediaArtist,
          imageUrl: review.imageUrl,
          rating: review.rating,
        }))
      : reviewed,
  }
}
