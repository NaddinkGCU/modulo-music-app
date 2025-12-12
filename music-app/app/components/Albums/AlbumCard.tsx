import { Album } from "@/lib/types";
import { useSession } from "next-auth/react";



interface AlbumCardProps {
    album: Album;

    onClick: (albumId: number, uri: string) => void;
}

export default function AlbumCard({ album, onClick}: AlbumCardProps){
    const { data: session } = useSession();
    const isAdmin = session?.user?.role === "admin";
    const isUser = session?.user?.role === "user";
    
    return (
        <div >
            <div className="grid grid-cols-1 justify-items-center m-3 shadow-gray-700 hover:shadow-xl hover:scale-102 ease-in-out duration-200">
                <div className="w-full">
                    <img src={album.image} className="w-full h-full object-cover" alt={album.title}/>
                </div>
                <div className="bg-gray-500">
                    <strong><h5 className="text-3xl text-center bold border py-2 text-white border-black">{album.title}</h5></strong>
                    <p className="card-text border p-2">{album.description}</p>
                    
                    {/* Buttons */}
                    <div className="border flex justify-around">
                        {/* Show button only visible when logged in, as user or admin */}
                        <div>
                            
                            <button
                                className="rounded border border-black text-3xl my-2 bg-green-700 text-white cursor-pointer"
                                onClick={() => onClick(album.id, '/show/')}
                            >
                                Show
                            </button>
                        </div>
                        
                        {isAdmin &&
                        <div>
                            {/* Edit button only visible to admins */}
                            
                            <button
                                className="rounded border border-black text-3xl my-2 bg-blue-700 text-white cursor-pointer"
                                onClick = {() => onClick(album.id, '/edit/')}
                            >  
                                Edit
                            </button>
                        </div>}
                    </div>
                    

                </div>
            </div>
        </div>
    );
}