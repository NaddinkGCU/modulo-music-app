"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { Album, Playlist, Track, User } from "@/lib/types";
import NavBar from "../components/Shared/NavBar";
import { get, post } from "@/lib/apiClient";
import { useSession } from "next-auth/react";
import SearchForm from "../components/Shared/SearchForm";
import TrackCard from "../components/Tracks/TrackCard";

export default function Page(){
    const [searchPhrase, setSearchPhrase] = useState("");
    const [albumList, setAlbumList] = useState<Album[]>([]);
    const [playlistList, setPlaylistList] = useState<Playlist[]>([]);
    const [currentlySelectedTrackId, setCurrentlySelectedTrackId] = useState(0);
    const [error, setError] = useState("");


    // user info
    const { data: session } = useSession();
    const isAdmin = session?.user?.role === "admin";
    const isUser = session?.user?.role === "user";
    const sessionEmail = session?.user?.email;


    const loadAlbums = async () => {
        try{
            const response = await get<Album[]>("/albums/");
            // console.log("Fetched albums:", response);
            setAlbumList(response);
        }catch(error){
            console.error("Failed to load tracks: ", error)
            setError(`Failed to load tracks: ${error}`)
        }
    };

    const loadPlaylists = async () => {

        if (!sessionEmail) {
            console.log("sessionEmail is missing, aborting playlist load. Method will re-run when session updates.");
            return; 
        }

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
    };



    useEffect(() => {
        loadAlbums();
    }, [session]);

    useEffect(() => {
        loadPlaylists();
    }, [sessionEmail])

    const updateSearchResults = async (phrase: string) => {
        console.log("phrase is" + phrase);
        setSearchPhrase(phrase);
    }


    const renderedList = albumList.filter((album) => {
        const albumTitleMatch = album.title.toLowerCase().includes(searchPhrase.toLowerCase());

        const trackMatch = album.tracks.some((track) => {
            return track.title.toLowerCase().includes(searchPhrase.toLowerCase());
        });


        return albumTitleMatch || trackMatch || searchPhrase === "";
    });

    const trackClick = async (trackId: number, playlist: Playlist) => {
        if(playlist){
            console.log(`Add track id ${trackId} to playlist ${playlist.name} with id ${playlist.id}`)
            // Everything worked correctly and we have a playlist to add to and a track id to get

            const response = await post<Track>(
                `/playlists/${playlist.id}/tracks`,
                { track_id: trackId}
            );

            console.log("Track added to playlist:", response);

            await loadPlaylists(); 
        }
    };

    return (
        <main>
            <NavBar />
            <SearchForm onSubmit={updateSearchResults} />

            <h1>{error}</h1>
            {albumList.length > 0 && 
            (
            <div className="grid grid-cols-3">

                {renderedList.map((album, albumIndex) => (
                    
                    <div className="border relative rounded-4xl my-6 mx-6 justify-items-center bg-cover bg-center" style={{ backgroundImage: `url(${album.image})` }} key={albumIndex}>
                        <div className="absolute inset-0 bg-gray-500/50 rounded-4xl backdrop-blur-2xl"></div>
                        <div className="relative">
                            <h1 className="text-center text-2xl">
                                <img src={album.image} width={100} className="mx-auto my-4"></img>
                                <strong>{album.title}</strong>
                                
                            </h1>
                            <h6 className="text-center italic">{album.artist}</h6>
                            <hr className="mx-10 my-2 border-dotted border-2"></hr>
                            {album.tracks.map((track, index) => (
                                <TrackCard key={index} track={track} onClick={trackClick} playlistOptions={playlistList}></TrackCard>
                            ))}
                        </div>

                    </div>
                    

                ))}

                <br />
                
            </div>
            )
            }
            {/* {albumList.length > 0 && <AlbumCard album={albumList[0]} onClick={updateSingleAlbum}/>}         */}
            {/* {albumList.length > 0 && JSON.stringify(albumList, null, 2)}         */}

            {albumList.length === 0 && <p className="text-center">Loading Tracks...</p>}
            
        </main>
        
        
    )

}