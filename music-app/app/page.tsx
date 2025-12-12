"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { Album } from "@/lib/types";
import NavBar from "./components/Shared/NavBar";
import { get } from "@/lib/apiClient";
import SearchForm from "./components/Shared/SearchForm";
import AlbumList from "./components/Albums/AlbumList";

export default function Page(){
    const [searchPhrase, setSearchPhrase] = useState("");
    const [albumList, setAlbumList] = useState<Album[]>([]);
    const [currentlySelectedAlbumId, setCurrentlySelectedAlbumId] = useState(0);
    const [error, setError] = useState("");


    const router = useRouter();

    const loadAlbums = async () => {
        try{
            const response = await get<Album[]>("/albums/");
            console.log("Fetched albums:", response);
            setAlbumList(response);
        }catch(error){
            console.error("Failed to load albums: ", error)
            setError(`Failed to load albums: ${error}`)
        }
    };


    useEffect(() => {
        loadAlbums();
    }, []);

    const updateSearchResults = async (phrase: string) => {
        console.log("phrase is" + phrase);
        setSearchPhrase(phrase);
    }

    const updateSingleAlbum = (albumId: number, uri: string) => {
        console.log("Update Single Album = ", albumId);
        setCurrentlySelectedAlbumId(albumId);
        const path = `${uri}${albumId}`
        console.log("path", path);
        router.push(path);
    };

    const renderedList = albumList.filter((album) => {
        if(
            (album.description ?? "").toLowerCase().includes(searchPhrase.toLowerCase()) ||
            searchPhrase === ""
        ){
            return true;
        }
        return false;
    });

    const onEditAlbum = () => {
        loadAlbums();
        router.push("/");
    }


    return (
        <main>
            <NavBar />
            
            {/* SearchForm separate from albumlist so it loads first */}
            <SearchForm onSubmit={updateSearchResults} />
            
            <h1>{error}</h1>

            {albumList.length > 0 && 
            (<div>
                <AlbumList albumList={renderedList} onClick={(albumId: number, uri: string) => updateSingleAlbum(albumId, uri)} />
            </div>)
            }
           
            {albumList.length === 0 && <p className="text-center">Loading Albums...</p>}
            
        </main>
        
        
    )

}