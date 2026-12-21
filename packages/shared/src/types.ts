// These shapes follow the responses in docs/005-api-routes.md.
// `imageUrl` is null when there is no picture.

export type Visibility = "public" | "followers" | "only_me"

export type UserRef = {
  id: string
  name: string
  imageUrl: string | null
}

export type CommunityResponse = {
  users: UserRef[]
  hasMore: boolean
}

export type MembersResponse = {
  users: (UserRef & { isFollowing: boolean })[]
  hasMore: boolean
}

export type ArtistRef = {
  id: number
  name: string
  imageUrl: string | null
}

export type SongSummary = {
  id: number
  title: string
  artist: string
  imageUrl: string | null
  releaseDate?: string
}

export type MediaItem = SongSummary & {
  type: "song" | "album"
}

export type Credit = {
  artistId: number
  name: string
  imageUrl: string | null
  roles: string[]
}

export type Review = {
  id: string
  user: UserRef
  rating: number
  text: string
  likeCount: number
  isLiked: boolean
  createdAt: string
}

export type ReviewsResponse = {
  reviews: Review[]
  hasMore: boolean
}

// A review in the user's own lists, with the song or album it is about.
export type UserReview = {
  id: string
  media: {
    type: "song" | "album"
    id: number
    title: string
    artist: string
    imageUrl: string | null
  }
  user: { id: string; name: string }
  rating: number
  text: string
  visibility: Visibility
  likeCount: number
}

export type UserReviewsResponse = {
  reviews: UserReview[]
  hasMore: boolean
}

export type MyReview = {
  id: string
  rating: number
  text: string
  visibility: Visibility
}

export type MyDraft = {
  id: string
  rating: number | null
  text: string | null
  visibility: Visibility
}

export type UserDraft = MyDraft & {
  media: UserReview["media"]
  updatedAt: string
}

export type Song = {
  id: number
  title: string
  artists: { id: number; name: string }[]
  imageUrl: string | null
  releaseDate: string
  spotifyUrl: string | null
  appleMusicUrl: string | null
  rating: number | null
  ratingCount: number
  isLiked: boolean
  isListened: boolean
  credits: Credit[]
  myReview: MyReview | null
  myDraft: MyDraft | null
}

export type AlbumTrack = {
  id: number
  number: number
  title: string
  isLiked: boolean
}

export type Album = {
  id: number
  title: string
  artists: { id: number; name: string }[]
  imageUrl: string | null
  releaseDate: string
  spotifyUrl: string | null
  appleMusicUrl: string | null
  rating: number | null
  ratingCount: number
  isLiked: boolean
  isListened: boolean
  tracks: AlbumTrack[]
  myReview: MyReview | null
  myDraft: MyDraft | null
}

export type ArtistRole = {
  role: string
  count: number
  songs: SongSummary[]
}

export type Artist = ArtistRef & {
  description: string | null
  spotifyUrl: string | null
  appleMusicUrl: string | null
  roles: ArtistRole[]
  crossoverArtists: ArtistRef[]
}

export type Playlist = {
  id: string
  name: string
  description: string
  visibility: "public" | "private"
  user: { id: string; name: string }
  songCount: number
  isSaved: boolean
  songs: SongSummary[]
}

// A playlist in a card or list row. Only the mock ones carry the description.
export type ListedPlaylist = PlaylistsResponse["playlists"][number] & {
  description?: string
}

type PlaylistSummary = {
  id: string
  name: string
  user: { id: string; name: string }
  songCount: number
}

export type PlaylistsResponse = {
  playlists: (PlaylistSummary & { isSaved: boolean; songs: SongSummary[] })[]
  hasMore: boolean
}

export type MyPlaylist = PlaylistSummary & {
  hasSongs: boolean
  songs: SongSummary[]
}

export type MyPlaylistsResponse = { playlists: MyPlaylist[] }

export type PlaylistSettings = {
  id: string
  name: string
  description: string | null
  visibility: Visibility
}

export type PlaylistDetail = PlaylistSettings &
  PlaylistSummary & {
    isSaved: boolean
    songs: (SongSummary & { isLiked: boolean })[]
  }

export type MediaRef = {
  mediaId: number
  mediaType: "Song" | "Album"
  mediaTitle: string
  mediaArtist: string
  imageUrl: string | null
}

export type ProfileReview = MediaRef & {
  rating: number
  text: string
  likes: number
}

// `isFollowing` is only there for signed-in visitors.
export type UserProfile = UserRef & {
  description: string
  isFollowing?: boolean
} & (
    | { isPrivate: true }
    | {
        isPrivate: false
        followerCount: number
        followingCount: number
        interests: string[]
        listened: MediaItem[]
        liked: MediaItem[]
        reviewed: (MediaItem & { rating: number })[]
      }
  )

export type FeedItem = {
  user: UserRef
  createdAt: string
} & (
  | {
      type: "review"
      media: MediaItem
      review: Pick<Review, "id" | "rating" | "text" | "likeCount" | "isLiked">
    }
  | { type: "like" | "listen"; media: MediaItem }
  | { type: "follow"; followed: UserRef }
  | { type: "playlist"; playlist: SearchPlaylist }
)

export type FeedResponse = {
  items: FeedItem[]
  hasMore: boolean
}

export type NotificationItem = {
  id: string
  member: UserRef
  time: string
  isNew?: boolean
} & ({ kind: "follow" } | { kind: "like"; review: MediaRef })

export type SongListItem = SongSummary & {
  releaseDate: string
  isLiked: boolean
  isListened: boolean
}

export type SongsResponse = {
  songs: SongListItem[]
  hasMore: boolean
}

export type MarksResponse = {
  items: MediaItem[]
  hasMore: boolean
}

export type ArtistsResponse = {
  artists: ArtistRef[]
}

export type SearchArtist = ArtistRef & { roles: string[] }

export type SearchPlaylist = { id: string; name: string }

export type SearchResponse = {
  songs: SongListItem[]
  albums: SongListItem[]
  artists: SearchArtist[]
  playlists: SearchPlaylist[]
  hasMore: boolean
}

export type RecentSearch = {
  type: "song" | "album" | "artist" | "playlist"
  // Playlist IDs are text, the others are numbers.
  id: number | string
  title: string
  imageUrl: string | null
}

export type RecentSearchesResponse = { items: RecentSearch[] }

export type Me = {
  id: string
  email: string
  firstName: string | null
  lastName: string | null
  imageUrl: string | null
  description: string | null
  gender: "female" | "male" | "custom" | "prefer_not_to_say"
  customGender: string | null
  dateOfBirth: string | null
  language: "en" | "zh-Hant"
  visibility: Visibility
  notificationsEnabled: boolean
  interests: string[]
  termsAccepted: boolean
  signInMethods: ("password" | "google")[]
}
