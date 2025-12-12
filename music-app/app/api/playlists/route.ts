import { NextRequest, NextResponse } from 'next/server';
import { getPool } from '@/lib/db';
import { Album, Playlist, Track } from '@/lib/types';
import { QueryResult, QueryResultRow } from 'pg';

export const runtime = 'nodejs';

export async function GET(request: NextRequest) {
    try {
        const pool = getPool();
        const url = new URL(request.url);
        const playlistIdParam = url.searchParams.get('id');
        const userIdParam = url.searchParams.get('userId');

        if (playlistIdParam) {
            const idNum = parseInt(playlistIdParam, 10);
            if (isNaN(idNum)) {
                // id arg exists but is invalid
                return NextResponse.json({ error: 'Invalid playlistIdParam parameter' }, { status: 400 });
            }

            console.log(`Playlists- param id given: id is ${idNum}`);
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
                WHERE playlists.id = $1
                ORDER BY playlists.id, tracks.number;
            `, [idNum]);

            // in res.rows, each track is in a row with the playlist info added.


            const playlists: Playlist[] = processPlaylists(res);


            return NextResponse.json(playlists);
        } else if (userIdParam) {
            // get by user id
            const idNum = parseInt(userIdParam, 10);
            if (isNaN(idNum)) {
                // id arg exists but is invalid
                return NextResponse.json({ error: 'Invalid userIdParam parameter' }, { status: 400 });
            }

            console.log(`Playlists- param userId given: userId is ${idNum}`);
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
                WHERE playlists.user_id = $1
                ORDER BY playlists.id, tracks.number;
            `, [idNum]);

            // in res.rows, each track is in a row with the playlist info added.

            const playlists: Playlist[] = processPlaylists(res);


            return NextResponse.json(playlists);
        }
        else {
            // no id given, return all
            // same query as above just no WHERE id = part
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
                ORDER BY playlists.id, tracks.number;
                `);

            const playlists: Playlist[] = processPlaylists(res);
            return NextResponse.json(playlists);
        }


    } catch (error) {
        console.error('GET /api/albums error:', error);
        return NextResponse.json({ error: 'Failed to fetch albums' }, { status: 500 });
    }
}

export async function POST(request: NextRequest) {
    try {
        const body = await request.json();
        const { name, user_id, image, tracks } = body;
        if (!name || user_id == null) {
            return NextResponse.json({ error: 'Missing required playlist fields' }, { status: 400 });
        }

        const pool = getPool();
        const client = await pool.connect();
        try {
            await client.query('BEGIN');
            const playlisRes = await client.query(
                `INSERT INTO playlists (name, user_id, image)
         VALUES ($1, $2, $3) RETURNING id`,
                [name, user_id, image ?? null]
            );
            const playlistId: number = playlisRes.rows[0].id;

            if (Array.isArray(tracks)) {
                for (const t of tracks as Track[]) {
                    if (t.id == null) continue;
                    await client.query(
                        `INSERT INTO playlist_tracks (playlist_id, track_id)
             VALUES ($1, $2)`,
                        [playlistId, t.id]
                    );
                }
            }

            await client.query('COMMIT');
            return NextResponse.json({ id: playlistId }, { status: 201 });
        } catch (err) {
            await client.query('ROLLBACK');
            console.error('POST /api/playlists transaction error:', err);
            return NextResponse.json({ error: 'Error creating album' }, { status: 500 });
        } finally {
            client.release();
        }
    } catch (error) {
        console.error('POST /api/playlists parse error:', error);
        return NextResponse.json({ error: 'Invalid JSON body' }, { status: 400 });
    }
}

export async function PUT(request: NextRequest) {
    try {
        const body = await request.json();
        const url = new URL(request.url);
        const id = url.searchParams.get('id');
        const { name, user_id, image, tracks } = body;
        if (!id || !name || user_id == null) {
            return NextResponse.json({ error: 'Missing required playlist fields' }, { status: 400 });
        }

        const pool = getPool();
        const client = await pool.connect();
        try {
            await client.query('BEGIN');
            const playlistRes = await client.query(
                `UPDATE playlists SET name = $1, user_id = $2, image = $3
                WHERE id = $4`,
                [name, user_id, image ?? null, id]
            );

            if (playlistRes.rowCount === 0) {
                await client.query('ROLLBACK');
                return NextResponse.json({ error: 'Playlist not found' }, { status: 404 });
            }

            if (Array.isArray(tracks)) {

                await client.query(`DELETE FROM playlist_tracks WHERE playlist_id = $1`, [id]);

                for (const t of tracks as Track[]) {
                    if (t.id == null) continue;
                    await client.query(
                        `INSERT INTO playlist_tracks (playlist_id, track_id)
             VALUES ($1, $2)`,
                        [id, t.id]
                    );
                }
            }

            await client.query('COMMIT');
            return NextResponse.json({ id: id }, { status: 201 });
        } catch (err) {
            await client.query('ROLLBACK');
            console.error('PUT /api/playlists transaction error:', err);
            return NextResponse.json({ error: 'Error updating album' }, { status: 500 });
        } finally {
            client.release();
        }
    } catch (error) {
        console.error('PUT /api/playlists parse error:', error);
        return NextResponse.json({ error: 'Invalid JSON body' }, { status: 400 });
    }
}

export async function DELETE(request: NextRequest) {
    try {
        const url = new URL(request.url);
        const id = url.searchParams.get('id');
        if (!id) {
            return NextResponse.json({ error: 'Missing required playlist id' }, { status: 400 });
        }

        const pool = getPool();
        const client = await pool.connect();
        try {
            await client.query('BEGIN');
            const result = await client.query(
                `DELETE FROM playlists WHERE id = $1`,
                [id]
            );

            await client.query('COMMIT');

            if (result.rowCount === 0) {
                return NextResponse.json({ error: 'Playlist not found' }, { status: 404 });
            }

            return NextResponse.json({ success: true });
        } catch (err) {
            await client.query('ROLLBACK');
            console.error('DELETE /api/playlists transaction error:', err);
            return NextResponse.json({ error: 'Error deleting album' }, { status: 500 });
        } finally {
            client.release();
        }
    } catch (error) {
        console.error('POST /api/playlists parse error:', error);
        return NextResponse.json({ error: 'Invalid JSON body' }, { status: 400 });
    }
}



function processPlaylists(res: QueryResult<QueryResultRow>) {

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