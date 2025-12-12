"use client";
import NavBar from "@/app/components/Shared/NavBar";
import OnePlaylist from "@/app/components/Playlists/OnePlaylist";
import { del, get } from "@/lib/apiClient";
import { Playlist, Track } from "@/lib/types";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { useState, useEffect } from "react";
export default function ShowPlaylistPage() {
    const router = useRouter();
    // Next.js params hook replaces useParams from react-router
    const params = useParams();
    const playlistId = params?.playlistId; // undefined under /new
    const defaultPlaylist: Playlist = {
        id: -1,
        name: "",
        userId: -1,
        image: "",
        tracks: [] as Track[],
    };


    const [playlist, setPlaylist] = useState(defaultPlaylist);

    useEffect(() => {
        if (!playlistId) return;

        fetchPlaylist();

    }, [playlistId]);

    const fetchPlaylist = async () => {
        const res = await get<Playlist[]>(`/playlists/${playlistId}`);
        if (res.length > 0) setPlaylist(res[0]);
        console.log(res);
    }


    const onePlaylistClick = async (action: { type: "delete-track" | "delete-playlist", trackId?: number }) => {
        if (action.type === "delete-track") {
            if (action.trackId) {
                try {
                    const response = await del<Track>(`/playlists/${playlist.id}/tracks?trackId=${action.trackId}`);
                    console.log(`Removed track ${action.trackId} from playlist ${playlistId}`, response);
                    fetchPlaylist(); // refresh playlist to update tracks


                } catch (error) {
                    console.error("Failed to delete track: ", error)
                }
            }
            else {
                console.error("No track id given to delete track");
            }
        }
        if (action.type === "delete-playlist") {
            try {
                const response = await del<Track>(`/playlists/${playlist.id}`);
                console.log(`Deleted playlist with ID: ${playlistId}`, response);
                router.push("/playlists")
            } catch (error) {
                console.error("Failed to delete track: ", error)
            }
        }
    }

    return (
        <div>
            <NavBar />
            <OnePlaylist playlist={playlist} onClick={onePlaylistClick} />
        </div>
    );
}