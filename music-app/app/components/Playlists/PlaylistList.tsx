import React from 'react';
import { Playlist } from '@/lib/types';
import PlaylistCard from './PlaylistCard';

interface PlaylistListProps {
    playlistList: Playlist[];
    onClick: (playlistId: number, uri: string) => void;
}


const PlaylistList = ({ playlistList, onClick}: PlaylistListProps) => {
    

    const playlists = playlistList.map((playlist) => {
        return (
            <PlaylistCard key={playlist.id} playlist={playlist} onClick={(playlistId: number, uri: string) => onClick(playlistId, uri)} />
        );
    });


    return (
    <div className="flex justify-center">
        <div className="grid grid-cols-3 gap-8">
            {playlists}
        </div>
    </div>
    );

};

export default PlaylistList;