'use client';

import { useSession } from "next-auth/react";
import Link from "next/link";
import { useState } from "react";

export default function NavBar() {
    const { data: session } = useSession();
    const isAdmin = session?.user?.role === "admin";
    const isUser = session?.user?.role === "user";
    const userName = session?.user?.email;


    return (
        <div>
        <nav className="bg-gray-800 px-4 py-3 shadow-sm">
            <div className="flex justify-around mt-3">
                <ul className="flex flex-row gap-6 text-2xl">
                    
                    <img 
                        src="/images/Modulo.png" 
                        className="w-6 h-7"
                    />
                
                    <Link href="/" className="text-white hover:text-blue-600">
                        Albums
                    </Link>

                    
                    <Link href="/tracks" className="text-white hover:text-blue-600">
                        Explore
                    </Link>
                    

                    {(isUser || isAdmin) && (
                        <Link href="/playlists" className="text-white hover:text-blue-600">
                            Playlists
                        </Link>
                    )}

                    {(!isAdmin && !isUser) && (
                        <Link href="/api/auth/signin" className="text-white hover:text-blue-600">
                            Sign In
                        </Link>
                    )}

                    {(isAdmin || isUser) && (
                        <Link href="/api/auth/signout" className="text-white hover:text-blue-600">
                            Sign Out
                        </Link>
                    )}

                    <img 
                        src="/images/Modulo.png" 
                        className="w-6 h-7"
                    />
                    
                </ul>

            </div>
            
                
        </nav>
            <div>
            {(isAdmin || isUser) && (
                <p className="text-xs italic text-gray-300 text-center mt-4">
                    Logged in as {userName}!
                </p>         
            )}
            </div>
        </div>
    );
    
}
