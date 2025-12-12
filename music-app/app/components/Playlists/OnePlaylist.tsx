import { Playlist } from '@/lib/types';
import Link from 'next/link';
import React, { useState } from 'react';

interface OnePlaylistProps {
    playlist: Playlist;

    onClick: (action: { type: "delete-track" | "delete-playlist", trackId?: number }) => void;
}

const OnePlaylist = ({ playlist, onClick}: OnePlaylistProps) => {

    const [deletingId, setDeletingId] = useState<number | null>(null);

    // Little middle layer method to show deletion in progress
    const deleteTrack = async (id: number) => {
        setDeletingId(id);

        await onClick({
            type: "delete-track",
            trackId: id
        });

        setDeletingId(null);
    };

    return (
        <div className='items-center justify-center flex'>
            {playlist.image &&
                (<img 
                    src={playlist.image}
                    className='w-1/3'
                    alt={playlist.name}
                />)
            }
            <div className='bg-gray-500 m-3 flex flex-col items-center w-2/3'>
                <h5 className='text-3xl text-center '>{playlist.name}</h5>
                <div className='bg-gray-400 m-4 shadow-xl shadow-gray-700 w-5/6 text-center py-4'>
                    <div>
                        {playlist.tracks.map((track, index) => (
                            <div key={index} className="flex justify-between m-4">
                                <p>
                                    <a href={`/show/track/${track.id}`}>
                                    {deletingId === track.id ? "Deleting..." : track.title}
                                    </a>
                                </p>

                                <button className=" m-8 text-xs rounded border border-black my-2 bg-red-600 text-white cursor-pointer text-center" onClick={() => deleteTrack(track.id)}>
                                    Remove
                                </button>
                            </div>
                        ))}
                    </div>
                </div>
                <Link href='/#' className='rounded border border-black text-3xl my-2 bg-blue-600 text-white cursor-pointer text-center'>
                    Back
                </Link>
                <div>
                    <button className='rounded border border-black text-xs my-4 bg-red-600 text-white cursor-pointer text-center' onClick={() => onClick({ type: "delete-playlist"})}>
                        Delete Playlist
                    </button>
                </div>
            </div>
        </div>
    );
};

export default OnePlaylist;