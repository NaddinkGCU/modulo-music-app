import { NextRequest, NextResponse } from 'next/server';
import { getPool } from '@/lib/db';
import { Album, Playlist, Track } from '@/lib/types';
import { QueryResult, QueryResultRow } from 'pg';

export const runtime = 'nodejs';

export async function GET(request: NextRequest, context: { params: Promise<{ trackId: string }>}) {
    try {
        const pool = getPool();
        const trackIdParam = (await context.params).trackId;

        console.log(`Playlist playlistId- id given is ${trackIdParam}`);

        const idNum = parseInt(trackIdParam, 10);
        if (isNaN(idNum)) {
            // id arg exists but is invalid
            return NextResponse.json({ error: 'Invalid trackId parameter' }, { status: 400 });
        }   

        const res = await pool.query(
        `SELECT
            id AS id,
            album_id AS "albumId",
            title AS title,
            number AS number,
            lyrics AS lyrics,
            video_url AS video
        FROM tracks
        WHERE id = $1`,
        [idNum]
        );

        // in res.rows, each track is in a row with the playlist info added.

        
        const tracks: Track[] = res.rows;


        return NextResponse.json(tracks);
    

        
    } catch (error) {
        console.error('GET /api/albums error:', error);
        return NextResponse.json({ error: 'Failed to fetch albums' }, { status: 500 });
    }
}
