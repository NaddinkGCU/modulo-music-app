export interface Track {
    id: number;
    albumId: number;
    title: string;
    number: number;
    video: string;
    lyrics: string;
}

export interface Album {
    id: number;
    title: string;
    artist: string;
    year: number;
    image: string;
    description: string;
    tracks: Track[]
}


export interface Artist {
    artist: string;
}

export interface Playlist {
    id: number;
    name: string;
    userId: number;
    image: string;
    tracks: Track[]
}

export interface User {
    id: number;
    name: string;
    password: string;
    email: string;
}