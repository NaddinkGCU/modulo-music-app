import { Playlist } from "@/lib/types";
import { useSession } from "next-auth/react";



interface PlaylistCardProps {
    playlist: Playlist;

    onClick: (playlistId: number, uri: string) => void;
}

export default function PlaylistCard({ playlist, onClick}: PlaylistCardProps){
    const { data: session } = useSession();
    const isAdmin = session?.user?.role === "admin";
    const isUser = session?.user?.role === "user";
    
    return (
    
        <div className="grid grid-cols-1 justify-items-center bg-gray-500 m-3 shadow-gray-700 hover:shadow-xl hover:scale-102 ease-in-out duration-200" style={{maxWidth: "12vw"}}>
            <img src={playlist.image} className="p-2" style={{height: "25vh"}} alt={playlist.name}/>
            <div className="w-full text-center mx-2">
                <h5 className=""><strong>{playlist.name}</strong></h5>
                {isAdmin && (<h6>Created by user {playlist.userId}</h6>)}
                <p>{playlist.tracks.length} songs</p>
                
                
                {/* Show button only visible when logged in, as user or admin */}
                {(isAdmin || isUser) &&
                (<button
                    className="w-4/5 rounded border border-black my-2 bg-green-700 text-white cursor-pointer"
                    onClick={() => onClick(playlist.id, '/show/playlist/')}
                >
                    Show
                </button>)}
                                    

            </div>
        </div>
        
    );
}