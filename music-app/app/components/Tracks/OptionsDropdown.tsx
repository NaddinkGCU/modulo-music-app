import { Playlist } from "@/lib/types";
import { useState } from "react";

interface PlaylistDropdownPanelProps {
    playlistOptions: Playlist[];
    onAdd: (playlist: Playlist) => void;
    onCancel: () => void;
}

export default function OptionsDropdown({ playlistOptions, onAdd, onCancel, }: PlaylistDropdownPanelProps) {

    const [selected, setSelected] = useState("");


    const handleSelectionChange = (event: React.ChangeEvent<HTMLSelectElement>) => {
        setSelected(event.target.value);
        console.log(playlistOptions)
    };

    // The 'selected' option is just the string name, get the actual playlist
    // object and return it to the parent
    const addHandler = (selected: string) => {
        const playlist = playlistOptions.find(p => p.name === selected);
        if(playlist){
            onAdd(playlist);
        }
    }

    return (
        <div className="mt-2 p-2 border rounded bg-gray-400 ">

            <div>
                <select className="block appearance-none w-full bg-white border border-gray-400 hover:border-gray-500 px-4 py-2 pr-8 rounded shadow leading-tight focus:outline-none focus:shadow-outline"
                value={selected}
                onChange={handleSelectionChange}
                >
                    <option disabled value="">
                        Select Playlist
                    </option>
                    {playlistOptions.map((playlist) => (
                        <option key={playlist.name} value={playlist.name}>
                            {playlist.name}
                        </option>
                    ))}
                </select>
            </div>

            <div className="flex justify-around">
                <button
                    className="rounded border border-black m-2 bg-blue-700 text-white cursor-pointer"
                    disabled={!selected}
                    onClick={() => addHandler(selected)}
                >
                    Add
                </button>

                <button className="rounded border border-black m-2 bg-red-700 text-white cursor-pointer" onClick={onCancel}>
                    Cancel
                </button>
            </div>
        </div>
    );
}
