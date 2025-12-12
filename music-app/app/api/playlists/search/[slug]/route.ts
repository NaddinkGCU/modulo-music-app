import { NextRequest, NextResponse } from 'next/server';
import { getPool } from '@/lib/db';
import { Album, Playlist, Track } from '@/lib/types';
import { QueryResult, QueryResultRow } from 'pg';

export const runtime = 'nodejs';

export async function GET(request: NextRequest, context: { params: Promise<{ slug: string }>}) {
    try {
        const pool = getPool();
        const searchString = (await context.params).slug;

        console.log(`Playlist/search slug- searchString given is ${searchString}`);


        const res = await pool.query(`
            SELECT 
                playlists.id AS playlist_id,
                playlists.name AS playlist_name,
                playlists.user_id,
                playlists.image,

                tracks.id AS track_id,
                tracks.title AS track_title,
                tracks.number AS track_number,
                tracks.video_url,
                tracks.lyrics
            FROM playlists
            LEFT JOIN playlist_tracks pt ON pt.playlist_id = playlists.id
            LEFT JOIN tracks ON tracks.id = pt.track_id
            WHERE playlists.name ILIKE $1
            ORDER BY playlists.id, tracks.number;
        `, [`%${searchString}%`]);

        // in res.rows, each track is in a row with the playlist info added.

        const playlists: Playlist[] = processPlaylists(res);
        return NextResponse.json(playlists);

        
    } catch (error) {
        console.error('GET /api/albums error:', error);
        return NextResponse.json({ error: 'Failed to fetch albums' }, { status: 500 });
    }
}


function processPlaylists(res: QueryResult<QueryResultRow>){
    
    const playlists: Playlist[] = [];
    for (const row of res.rows) {
        // since there are multiple entries for each playlist only create playlist once
        let playlist = playlists.find(playlist => playlist.id === row.playlist_id);

        if (!playlist) {
            playlist = {
                id: row.playlist_id,
                name: row.playlist_name,
                userId: row.user_id,
                image: row.image,
                tracks: []
            };
            playlists.push(playlist);
        }

        // Always add a track, not just once like the playlist
        if (row.track_id) {
            playlist.tracks.push({
                id: row.track_id,
                albumId: row.album_id,
                title: row.track_title,
                number: row.track_number,
                video: row.video_url,
                lyrics: row.lyrics
            });
        }
    }

    return playlists;
}