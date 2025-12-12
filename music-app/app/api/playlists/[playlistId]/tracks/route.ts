import { NextRequest, NextResponse } from 'next/server';
import { getPool } from '@/lib/db';

// Add track to playlist
export async function POST(request: NextRequest, context: { params: Promise<{ playlistId: string }> }) {
    try {

        const playlistId = parseInt((await context.params).playlistId, 10);

        // playlist id is also required in the slug
        if (isNaN(playlistId)) {
            return NextResponse.json({ error: "Invalid playlist id" }, { status: 400 });
        }

        // get trackId and make sure it exists and is a number
        const body = await request.json();
        const { track_id } = body;

        if (!track_id) {
            return NextResponse.json({ error: "track_id is required" }, { status: 400 });
        }

        const pool = getPool();
        const client = await pool.connect();


        try {
            await client.query(
                `INSERT INTO playlist_tracks (playlist_id, track_id)
                 VALUES ($1, $2)
                 ON CONFLICT DO NOTHING`, // prevent duplicates (shouldn't be duplicates though)
                [playlistId, track_id]
            );

            return NextResponse.json({ success: true }, { status: 201 });

        } finally {
            client.release();
        }
    } catch (error) {
        console.error('POST /api/playlists/[playlistId]/tracks parse error:', error);
        return NextResponse.json({ error: 'Invalid JSON body' }, { status: 400 });
    }
}

// Remove track from playlist by ID
export async function DELETE(request: NextRequest, context: { params: Promise<{ playlistId: string }> }) {
    try {

        const playlistId = parseInt((await context.params).playlistId, 10);

        // playlist id is also required in the slug
        if (isNaN(playlistId)) {
            return NextResponse.json({ error: "Invalid playlist id" }, { status: 400 });
        }

        // get trackId and make sure it exists and is a number
        const url = new URL(request.url);
        const trackId = url.searchParams.get('trackId');


        if (!trackId) {
            return NextResponse.json({ error: "track_id is required" }, { status: 400 });
        }

        const pool = getPool();
        const client = await pool.connect();


        try {
            await client.query(`DELETE FROM playlist_tracks WHERE playlist_id = $1 AND track_id = $2`, [playlistId, trackId]);

            return NextResponse.json({ success: true }, { status: 201 });

        } finally {
            client.release();
        }
    } catch (error) {
        console.error('DELETE /api/playlists/[playlistId]/tracks parse error:', error);
        return NextResponse.json({ error: 'Invalid JSON body' }, { status: 400 });
    }
}