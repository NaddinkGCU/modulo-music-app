// app/edit/[albumId]/page.tsx
"use client";
import NavBar from "@/app/components/Shared/NavBar";
import { get, post, put } from "@/lib/apiClient";
import { Album, Track } from "@/lib/types";
import { useParams, useRouter } from "next/navigation";
import { useState, useEffect } from "react";
export default function EditAlbumPage() {
    const router = useRouter();
    // Next.js params hook replaces useParams from react-router
    const params = useParams();
    const albumId = params?.albumId; // undefined under /new
    const defaultAlbum: Album = {
        id: -1,
        title: "",
        artist: "",
        description: "",
        year: 0,
        image: "",
        tracks: [] as Track[],
    };
    // Type safe use of defaultAlbum to initialize state
    // Rather than the ad hoc album object used previously, this ensures correct typing and calms TypeScript
    const [album, setAlbum] = useState(defaultAlbum);
    // Load album only when editing
    useEffect(() => {
        if (!albumId) return; // creation mode
        (async () => {
            const res = await get<Album[]>(`/albums/?albumId=${albumId}`);
            if (res.length > 0) setAlbum(res[0]);
            console.log(res);
        })();
    }, [albumId]);
    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        const method = albumId ? "PUT" : "POST";
        const url = albumId ? `/api/albums/` : `/api/albums`;
        if(method === "POST")
        {
            try {
                const newAlbum = await post<Album, Partial<Album>>(
                "/albums",
                { title: album.title, artist: album.artist, year: album.year, image: album.image, description: album.description, tracks: album.tracks}
                );
                console.log("Album created:", newAlbum);
            } catch (error) {
                console.error("Failed to create album:", error);
            }
        }
        if(method === "PUT")
        {
            try {
                const newAlbum = await put<Album, Partial<Album>>(
                "/albums",
                {id: album.id, title: album.title, artist: album.artist, year: album.year, image: album.image, description: album.description, tracks: album.tracks}
                );
                console.log("Album created:", newAlbum);
            } catch (error) {
                console.error("Failed to create album:", error);
            }
        }
        router.push("/");
    };
    const onChange = (key: string) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) =>
        setAlbum((prev) => ({ ...prev, [key]: e.target.value }));
    return (
        <div>
            <NavBar />
            <div className="w-9/10 m-auto my-8">
                <div className="bg-gray-500 rounded px-8 pt-6 pb-8 mb-4">
                    <h1 className="mb-8 text-center text-3xl">{albumId ? "Edit Album" : "Create Album"}</h1>
                    <form className="flex flex-col items-center" onSubmit={handleSubmit}>
                        <div className="bg-gray-300 shadow-lg text-xl rounded mb-8 flex w-8/10">
                            <label className="text-center w-2/10 border-r py-4" htmlFor="title">Title</label>
                            <input id="title" className="w-8/10 px-10 py-4" placeholder="Title" value={album.title} onChange={onChange("title")} />
                        </div>
                        <div className="bg-gray-300 shadow-lg text-xl rounded mb-8 flex w-8/10"> 
                            <label className="text-center w-2/10 border-r py-4" htmlFor="artist">Artist</label>
                            <input id="artist" className="w-8/10 px-10 py-4" placeholder="Artist" value={album.artist} onChange={onChange("artist")} />
                        </div>
                        <div className="bg-gray-300 shadow-lg text-xl rounded mb-8 flex w-8/10"> 
                            <label className="text-center w-2/10 border-r py-4" htmlFor="year">Year</label>
                            <input id="year" className="w-8/10 px-10 py-4" placeholder="Year" value={album.year} onChange={onChange("year")} />
                        </div>
                        <div className="bg-gray-300 shadow-lg text-xl rounded mb-8 flex w-8/10"> 
                            <label className="text-center w-2/10 border-r py-8" htmlFor="description">Description</label>
                            <textarea id="description" className="w-8/10 px-10 py-4" placeholder="Description" value={album.description} onChange={onChange("description")} />
                        </div>
                        <div className="bg-gray-300 shadow-lg text-xl rounded mb-8 flex w-8/10"> 
                            <label className="text-center w-2/10 border-r py-4" htmlFor="image">Image</label>
                            <input id="image" className="w-8/10 px-10 py-4" placeholder="Image URL" value={album.image} onChange={onChange("image")} />
                        </div>
                        <button className="btn btn-primary" type="submit">{albumId ? "Update" : "Save"}</button>
                    </form>
                </div>
            </div>
        </div>
    );
}