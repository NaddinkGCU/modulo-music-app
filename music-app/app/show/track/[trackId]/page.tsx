// app/edit/[albumId]/page.tsx
"use client";
import NavBar from "@/app/components/Shared/NavBar";
import OneAlbum from "@/app/components/Albums/OneAlbum";
import { get } from "@/lib/apiClient";
import { Album, Track } from "@/lib/types";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { useState, useEffect } from "react";
import OneTrack from "@/app/components/Tracks/OneTrack";
export default function EditAlbumPage() {
    const router = useRouter();
    // Next.js params hook replaces useParams from react-router
    const params = useParams();
    const trackId = params?.trackId; // undefined under /new
    
    const [track, setTrack] = useState<Track>();
    const [albumImg, setAlbumImg] = useState<string>("");

    useEffect(() => {
        if (!trackId) return; 
        
        getData();

        
        
    }, [trackId]);

    const getData = async () => {
        const trackRes = await get<Track[]>(`/tracks/${trackId}`);
        if (trackRes.length > 0) {
            // We confirm trackRes[0] exists here.
            const firstTrack = trackRes[0];

            // Use the local variable firstTrack consistently
            setTrack(firstTrack); 
            
            console.log("Track data received:", firstTrack); 

            // Make the second call safely using the available data point
            const albumRes = await get<Album[]>(`/albums/?albumId=${firstTrack.albumId}`);

            if (albumRes.length > 0) {
            // Note: You are setting the 'track' state variable to an album object here, 
            // which might be a type mismatch if setTrack expects a Track type.
            setAlbumImg(albumRes[0].image); 
            }
            console.log("Album data received:", albumRes);
        } else {
            console.log("No track data found for the given trackId.");
        }
        
    }
    
    return (
        <div>
            <NavBar/>
            { track && <OneTrack track={track} imageUrl={albumImg} /> }
        </div>
    );
}