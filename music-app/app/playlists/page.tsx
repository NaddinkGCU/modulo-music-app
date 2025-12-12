"use client";

import Image from "next/image";
import styles from "./page.module.css";
import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import dynamic from "next/dynamic";
import { Playlist, User } from "@/lib/types";
import { get } from "@/lib/apiClient";
import NavBar from "../components/Shared/NavBar";
import { useSession } from "next-auth/react";
import PlaylistList from "../components/Playlists/PlaylistList";
import SearchForm from "../components/Shared/SearchForm";

export default function Page(){
    const [searchPhrase, setSearchPhrase] = useState("");
    const [playlistList, setPlaylistList] = useState<Playlist[]>([]);
    const [currentlySelectedPlaylistId, setCurrentlySelectedPlaylistId] = useState(0);
    const [error, setError] = useState("");

    const { data: session } = useSession();
    const isAdmin = session?.user?.role === "admin";
    const isUser = session?.user?.role === "user";
    const sessionEmail = session?.user?.email;


    const router = useRouter();

    // Only loads playlists belonging to the current logged in user
    const loadPlaylists = async () => {

        // Need session email to determine user
        if (!sessionEmail) {
            console.log("sessionEmail is missing, aborting playlist load. Method will re-run when session updates.");
            return; 
        }

        // If user is admin return all playlists. 
        console.log("IS ADMIN: " + isAdmin);
        if(isAdmin){
            try{
                const response = await get<Playlist[]>(`/playlists/`);
                // console.log("Fetched playlists:", response);
                setPlaylistList(response);
            }catch(error){
                console.error("Failed to load playlists: ", error)
                setError(`Failed to load tracks: ${error}`)
            }
        }
        else{
            // if there is a session email
            try{
                // get user of current email
                const users = await get<User[]>(`/users?email=${sessionEmail?.trim()}`)
                console.log(users);
                console.log("USER ID: " + users[0].id);
                // get playlists by user Id
                const response = await get<Playlist[]>(`/playlists?userId=${users[0].id}`);
                // console.log("Fetched playlists:", response);
                setPlaylistList(response);
            }catch(error){
                console.error("Failed to load playlists: ", error)
                setError(`Failed to load tracks: ${error}`)
            }

        }

    };

    // once session is retrieved, load playlists
    // only need to load once
    useEffect(() => {
        if(session != null && playlistList.length === 0){
            loadPlaylists();
        }
    }, [session]);

    const updateSearchResults = async (phrase: string) => {
        console.log("phrase is" + phrase);
        setSearchPhrase(phrase);
    }

    const updateSinglePlaylist = (playlistId: number, uri: string) => {
        console.log("Update Single Playlist = ", playlistId);
        setCurrentlySelectedPlaylistId(playlistId);
        const path = `${uri}${playlistId}`
        console.log("path", path);
        router.push(path);
    };

    const renderedList = playlistList.filter((playlist) => {
        if(
            (playlist.name ?? "").toLowerCase().includes(searchPhrase.toLowerCase()) ||
            searchPhrase === ""
        ){
            return true;
        }
        return false;
    });

    const onEditPlaylist = () => {
        loadPlaylists();
        router.push("/");
    }


    return (
        <main>
            <NavBar />
            
            <SearchForm onSubmit={updateSearchResults} />
            
            <h1>{error}</h1>
            
            {playlistList.length > 0 && 
            (<div>
                <PlaylistList playlistList={renderedList} onClick={(playlistId: number, uri: string) => updateSinglePlaylist(playlistId, uri)} />
                <br />
            </div>)
            }
                        
        </main>
        
        
    )

}