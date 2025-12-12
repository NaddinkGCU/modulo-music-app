import { useSession } from "next-auth/react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import React, { useState } from "react";

interface SearchFormProps {
    onSubmit: (searchTerm: string) => void;
}

const SearchForm = ({ onSubmit }: SearchFormProps) => {

    const pathname = usePathname();
    const base = pathname === "/" ? "" : pathname;

    const { data: session } = useSession();
    const isAdmin = session?.user?.role === "admin";
    const isUser = session?.user?.role === "user";

    const [inputText, setInputText] = useState("");
    
    const handleChangeInput = (event: React.ChangeEvent<HTMLInputElement>) => {
        setInputText(event.target.value);
        console.log(inputText);
        console.log(pathname)
    };

    const handleFormSubmit = (event: React.FormEvent<HTMLFormElement>) => {
        event.preventDefault();
        onSubmit(inputText);
    };

    
    return (
        <div>
            
            <form onSubmit={handleFormSubmit}>
                
                <div className="form-group flex justify-center items-center">
                    
                    <input
                        type="text"
                        className=" block w-full bg-gray-500 border rounded py-3 px-4 my-3 max-w-lg focus:outline-none focus:bg-gray-300"
                        placeholder="Enter search term here"
                        onChange={handleChangeInput}
                    />
                    {(
                        <div>
                            {/* Albums page */}
                            { pathname === "/" && isAdmin &&
                            <Link href={`${base}/new`} className="rounded border border-black text-3xl mx-8 my-2 bg-green-700 text-white cursor-pointer">
                                New
                            </Link>}

                            { pathname === "/playlists" && (isUser || isAdmin) &&
                            <Link href={`${base}/new`} className="rounded border border-black text-3xl mx-8 my-2 bg-green-700 text-white cursor-pointer">
                                New
                            </Link>}
                        </div>
                    )}
                </div>
            </form>
        </div>
    );
};
export default SearchForm;
