export type MockArtist = {
  name: string
  initials: string
  gradient: string
}

export type MockSong = {
  title: string
  artist: string
  gradient: string
  plays?: number
  releaseDate?: string
  rating?: number
}

export type Credit = {
  name: string
  role: string
  initials: string
  gradient: string
}

export type Review = {
  reviewer: string
  initials: string
  gradient: string
  rating: number
  text: string
  moreLink?: boolean
  likes: number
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
  reviews: Review[]
}

export type AlbumTrack = {
  number: number
  title: string
}

export type Album = {
  id: string
  title: string
  artist: string
  releaseDate: string
  gradient: string
  rating: number
  ratingCount: number
  tracks: AlbumTrack[]
  reviews: Review[]
}

export type ArtistRole = {
  role: string
  count: number
  songs: MockSong[]
}

export type Artist = {
  id: string
  name: string
  initials: string
  gradient: string
  description: string
  roles: ArtistRole[]
  crossoverArtists: MockArtist[]
}

export type Playlist = {
  id: string
  title: string
  description: string
  gradient: string
  creator: string
  songCount: number
  songs: MockSong[]
}

export type MediaRef = {
  mediaId: string
  mediaType: "Song" | "Album"
  mediaTitle: string
  mediaArtist: string
  gradient: string
}

export type ProfileReview = MediaRef & {
  rating: number
  text: string
  likes: number
}

export type LikedReview = ProfileReview & {
  reviewer: string
}

export type MockLibraryMedia = {
  title: string
  artist: string
  gradient: string
  releaseDate: string
  plays: number
  mediaType: "Song" | "Album"
}

export type CommunityMember = {
  id: string
  name: string
  initials: string
  gradient: string
}

export type UserProfile = CommunityMember & {
  bio: string
  interests: string[]
  listened: MockSong[]
  liked: MockSong[]
  reviewed: MockSong[]
}

export type FeedItem = {
  id: string
  member: CommunityMember
  time: string
} & (
  | { kind: "review"; review: ProfileReview }
  | { kind: "like" | "listen"; media: MediaRef }
  | { kind: "follow"; followed: CommunityMember }
)

export type NotificationItem = {
  id: string
  member: CommunityMember
  time: string
  isNew?: boolean
} & ({ kind: "follow" } | { kind: "like"; review: MediaRef })
