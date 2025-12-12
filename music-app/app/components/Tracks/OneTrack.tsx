import { Track } from '@/lib/types';
import Link from 'next/link';
import React from 'react';


interface OneTrackProps {
    track: Track,
    imageUrl: string
}

const OneTrack = ({ track, imageUrl }: OneTrackProps) => {
    return (
    
        <div className='grid grid-cols-2'>
            <div>
                

                <div className='bg-gray-500 m-4 shadow-xl shadow-gray-700 p-4 '>
                    { track.video ? (<iframe
                        className='m-auto w-full h-100'
                        src={track.video}>
                    </iframe>)

                    :

                    <p>No video</p>
                    }
                    
                </div>

                <div className='bg-gray-500 p-4 m-4'>
                    {imageUrl &&
                        (<img 
                            src={imageUrl}
                            className='w-full'  
                        />)
                    }
                </div>

            </div>
            <div className='bg-gray-500 m-4 flex flex-col items-center text-center'>
                <h5 className='text-3xl text-center '>{track.title}</h5>
                <div className='bg-gray-400 m-4 shadow-xl shadow-gray-700 w-5/6 p-4 max-h-[100vh] overflow-y-auto'>
                    {track.lyrics ? 
                    (<ol type="1">
                            {track.lyrics.split("\n").map((lyric, index) => (
                                <li key={index}>{lyric}</li>
                    ))}</ol>) 

                    : 

                    <p>No lyrics</p>
                    }
                </div>
                <Link href='/#' className='rounded border border-black text-3xl my-2 bg-blue-600 text-white cursor-pointer w-1/6 text-center'>
                    Back
                </Link>
            </div>
        </div>
        
    );
};

export default OneTrack;