import { Playlist, Track } from "@/lib/types";
import { useSession } from "next-auth/react";
import { useEffect, useState } from "react";
import PlaylistDropdownPanel from "./OptionsDropdown";



interface TrackCardProps {
    track: Track;
    playlistOptions: Playlist[];

    onClick: (trackId: number, option: Playlist) => void;
}

export default function TrackCard({ track, playlistOptions, onClick }: TrackCardProps) {
    const { data: session } = useSession();
    const isAdmin = session?.user?.role === "admin";
    const isUser = session?.user?.role === "user";

    const [showDropdown, setShowDropdown] = useState(false);

    // playlistOptions are all playlists by current user, availablePlaylists
    // excludes playlists the current song is already in
    const [availablePlaylists, setAvailablePlaylists] = useState<Playlist[]>();

    // Re-filter anytime playlistOptions or track changes
    useEffect(() => {
        const filteredOptions = playlistOptions.filter(playlist => {
            return !playlist.tracks.some(t => t.id === track.id);
        });

        setAvailablePlaylists(filteredOptions);
    }, [playlistOptions, track]);

    // When add button is pressed, display dropdown
    const addButtonClick = () => {
        setShowDropdown(true);
    }

    const handleAdd = (playlist: Playlist) => {
        onClick(track.id, playlist); // send to /tracks/page.tsx
        setShowDropdown(false);// hide panel again
    };




    return (
        <div>
            <div className="flex items-center justify-center">
                <h5 className="text-center mx-5">{track.title}</h5>

                {/* Show button only visible when logged in, as user or admin */}
                {(isAdmin || isUser) &&
                (   <button
                        className="rounded border border-black text-xl my-2 bg-blue-700 text-white cursor-pointer"
                        onClick={addButtonClick}
                    >
                        Add
                    </button>
                )}
            </div>
            

            {showDropdown && availablePlaylists != null && (
                <PlaylistDropdownPanel
                    playlistOptions={availablePlaylists}
                    onAdd={handleAdd}
                    onCancel={() => setShowDropdown(false)}
                />
            )}
            

        </div>
    );
}