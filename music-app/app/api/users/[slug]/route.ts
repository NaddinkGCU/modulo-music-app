import { NextRequest, NextResponse } from 'next/server';
import { getPool } from '@/lib/db';
import { Album, Playlist, Track } from '@/lib/types';
import { QueryResult } from 'pg';

export const runtime = 'nodejs';

export async function GET(request: NextRequest, context: { params: Promise<{ slug: string }>}) {
    try {
        const pool = getPool();
        const playlistIdParam = (await context.params).slug;

        console.log(`Playlist slug- id given is ${playlistIdParam}`);

        const idNum = parseInt(playlistIdParam, 10);
        if (isNaN(idNum)) {
            // id arg exists but is invalid
            return NextResponse.json({ error: 'Invalid playlistIdParam parameter' }, { status: 400 });
        }   

        const res = await pool.query(`SELECT * FROM users WHERE users.id = $1`, [idNum]);

        return NextResponse.json(res.rows);
    
        
    } catch (error) {
        console.error('GET /api/albums error:', error);
        return NextResponse.json({ error: 'Failed to fetch albums' }, { status: 500 });
    }
}


export async function PUT(request: NextRequest, context: { params: Promise<{ slug: string }>}) {
    try {
        const body = await request.json();
        const { name, password, email } = body;
        
        const userIdParam = (await context.params).slug;

        const id = parseInt(userIdParam, 10);
        if (isNaN(id)) {
            // id arg exists but is invalid
            return NextResponse.json({ error: 'Invalid playlistIdParam parameter' }, { status: 400 });
        }   

        const pool = getPool();
        const client = await pool.connect();
        try {
            await client.query('BEGIN');
            const userRes = await client.query(
                `UPDATE users SET name = $1, password = $2, email = $3
                WHERE id = $4`,
                [name, password ?? null, email ?? null, id]
            );

            if (userRes.rowCount === 0) {
                await client.query('ROLLBACK');
                return NextResponse.json({ error: 'User not found' }, { status: 404 });
            }

            await client.query('COMMIT');
            return NextResponse.json({ id: id }, { status: 201 });
        } catch (err) {
            await client.query('ROLLBACK');
            console.error('PUT /api/users transaction error:', err);
            return NextResponse.json({ error: 'Error updating album' }, { status: 500 });
        } finally {
            client.release();
        }
    } catch (error) {
        console.error('PUT /api/users/[slug] parse error:', error);
        return NextResponse.json({ error: 'Invalid JSON body' }, { status: 400 });
    }
}

export async function DELETE(request: NextRequest, context: { params: Promise<{ slug: string }>}) {
    try {
        const userIdParam = (await context.params).slug;

        const id = parseInt(userIdParam, 10);
        if (isNaN(id)) {
            // id arg exists but is invalid
            return NextResponse.json({ error: 'Invalid playlistIdParam parameter' }, { status: 400 });
        }   

        const pool = getPool();
        const client = await pool.connect();
        try {
            await client.query('BEGIN');
            const result = await client.query(
                `DELETE FROM users WHERE id = $1`,
                [id]
            );

            await client.query('COMMIT');

            if (result.rowCount === 0) {
                return NextResponse.json({ error: 'User not found' }, { status: 404 });
            }

            return NextResponse.json({ success: true });
        } catch (err) {
            await client.query('ROLLBACK');
            console.error('DELETE /api/users transaction error:', err);
            return NextResponse.json({ error: 'Error deleting album' }, { status: 500 });
        } finally {
            client.release();
        }
    } catch (error) {
        console.error('POST /api/users/[slug] parse error:', error);
        return NextResponse.json({ error: 'Invalid JSON body' }, { status: 400 });
    }
}
