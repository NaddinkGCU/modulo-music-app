// app/edit/[albumId]/page.tsx
"use client";
import NavBar from "@/app/components/Shared/NavBar";
import { get, post, put } from "@/lib/apiClient";
import { Album, Playlist, Track, User } from "@/lib/types";
import { useSession } from "next-auth/react";
import { useParams, useRouter } from "next/navigation";
import { useState, useEffect } from "react";
export default function NewPlaylistPage() {
    const router = useRouter();
    // Next.js params hook replaces useParams from react-router
    const params = useParams();
    const defaultPlaylist: Playlist = {
        id: -1,
        name: "",
        userId: -1,
        image: "",
        tracks: [] as Track[],
    };
    // Type safe use of defaultAlbum to initialize state
    // Rather than the ad hoc album object used previously, this ensures correct typing and calms TypeScript
    const [playlist, setPlaylist] = useState(defaultPlaylist);
    // Load album only when editing


    // user info from session
    const { data: session } = useSession();
    const isAdmin = session?.user?.role === "admin";
    const isUser = session?.user?.role === "user";
    const sessionEmail = session?.user?.email;

    const [userId, setUserId] = useState(-1);
 
    // First time session updates, load the userId from the session email
    useEffect(() => {
        if(userId === -1){
            loadUserId();
        }
    }, [session])

    const loadUserId = async () => {
        if(session){
            // get user of current email
            const users = await get<User[]>(`/users?email=${sessionEmail?.trim()}`)
            console.log("USER ID: " + users[0].id);
            setUserId(users[0].id);
        }
    }
    
    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        
        if(userId === -1){
            // no userId loaded yet
            return;
        }
        try {
            const newPlaylist = await post<Playlist>(
            "/playlists",
            { name: playlist.name, user_id: userId, image: playlist.image, tracks: playlist.tracks}
            );
            console.log("Playlist created:", newPlaylist);
        } catch (error) {
            console.error("Failed to create playlist:", error);
        }
    
        
        router.push("/playlists");
    };

    const onChange = (key: string) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) =>
        setPlaylist((prev) => ({ ...prev, [key]: e.target.value }));

    return (
        <div>
            <NavBar />
            <div className="w-9/10 m-auto my-8">
                <div className="bg-gray-500 rounded px-8 pt-6 pb-8 mb-4">
                    <h1 className="mb-8 text-center text-3xl">Create Playlist</h1>
                    <form onSubmit={handleSubmit} className="flex flex-col items-center">
                        <div className="bg-gray-300 shadow-lg text-xl rounded mb-8 flex w-8/10">
                            <label htmlFor="name" className="text-center w-2/10 border-r py-4">Name</label>
                            <input id="name" className="w-8/10 px-10 py-4" placeholder="Name" value={playlist.name} onChange={onChange("name")} />
                        </div>
                        <div className="bg-gray-300 shadow-lg text-xl rounded mb-8 flex w-8/10"> 
                            <label htmlFor="image" className="text-center w-2/10 border-r py-4">Image</label>
                            <input id="image" className="w-8/10 px-10 py-4" placeholder="Image URL" value={playlist.image} onChange={onChange("image")} />
                        </div>
                        <button className="rounded border border-black text-3xl bg-green-700 text-white cursor-pointer w-2/5" type="submit">Save</button>
                    </form>
                </div>
            </div>
        </div>
    );
}