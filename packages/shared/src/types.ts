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
