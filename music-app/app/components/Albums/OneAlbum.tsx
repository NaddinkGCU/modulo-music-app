import { Album } from '@/lib/types';
import Link from 'next/link';
import React from 'react';


const OneAlbum = (album: Album) => {
    return (
        
        <div className='items-center justify-center flex'>
            {album.image &&
                (<img 
                    src={album.image}
                    className='w-full'
                    alt={album.title}
                />)
            }
            <div className='bg-gray-500 m-3 flex flex-col items-center'>
                <h5 className='text-3xl text-center '>{album.title}</h5>
                <p className='m-4 bg-gray-400 shadow-xl shadow-gray-700'>{album.description}</p>
                <div className='bg-gray-400 m-4 shadow-xl shadow-gray-700 w-5/6 text-center py-4'>
                    <ol type="1">
                            {album.tracks.map((track, index) => (
                                <li key={index}><a href={`/show/track/${track.id}`}>{track.title}</a></li>
                            ))}
                    </ol>
                </div>
                <Link href='/#' className='rounded border border-black text-3xl my-2 bg-blue-600 text-white cursor-pointer w-1/6 text-center'>
                    Back
                </Link>
            </div>
        </div>
    
    );
};

export default OneAlbum;