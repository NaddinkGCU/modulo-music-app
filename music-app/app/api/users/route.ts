import { NextRequest, NextResponse } from 'next/server';
import { getPool } from '@/lib/db';
import { Album, Playlist, Track, User } from '@/lib/types';
import { QueryResult } from 'pg';

export const runtime = 'nodejs';

export async function GET(request: NextRequest) {
    try {
        const pool = getPool();
        const url = new URL(request.url);
        const userIdParam = url.searchParams.get('id');
        const userEmailParam = url.searchParams.get('email');
        let userData: User[];


        if (userEmailParam){
            console.log(`Users- param email given: email is ${userEmailParam}`);
            const res = await pool.query(`SELECT * FROM users WHERE users.email = $1`, [userEmailParam]);

            userData = res.rows;
            return NextResponse.json(userData);
        }
        else if (userIdParam) {
            const idNum = parseInt(userIdParam);
            if (isNaN(idNum)) {
                // id arg exists but is invalid
                return NextResponse.json({ error: 'Invalid userIdParam parameter' }, { status: 400 });
            }

            console.log(`Users- param id given: id is ${idNum}`);
            const res = await pool.query(`SELECT * FROM users WHERE users.id = $1`, [idNum]);

            return NextResponse.json(res.rows);
        } else {
            // no id given, return all
            // same query as above just no WHERE id = part
            const res = await pool.query(`SELECT * FROM users`);

            return NextResponse.json(res.rows);
        }

        
    } catch (error) {
        console.error('GET /api/albums error:', error);
        return NextResponse.json({ error: 'Failed to fetch albums' }, { status: 500 });
    }
}

export async function POST(request: NextRequest) {
    try {
        const body = await request.json();
        const { name, password, email } = body;
        if (!name) {
            return NextResponse.json({ error: 'Missing required user fields' }, { status: 400 });
        }

        const pool = getPool();
        const client = await pool.connect();
        try {
            await client.query('BEGIN');
            const userRes = await client.query(
                `INSERT INTO users (name, password, email)
                VALUES ($1, $2, $3) RETURNING id`,
                [name, password ?? null, email ?? null]
            );
            const userId: number = userRes.rows[0].id;

            await client.query('COMMIT');
            return NextResponse.json({ id: userId }, { status: 201 });
        } catch (err) {
            await client.query('ROLLBACK');
            console.error('POST /api/users transaction error:', err);
            return NextResponse.json({ error: 'Error creating user' }, { status: 500 });
        } finally {
            client.release();
        }
    } catch (error) {
        console.error('POST /api/users parse error:', error);
        return NextResponse.json({ error: 'Invalid JSON body' }, { status: 400 });
    }
}

export async function PUT(request: NextRequest) {
    try {
        const body = await request.json();
        const url = new URL(request.url);
        const id = url.searchParams.get('id');
        const { name, password, email } = body;
        if (!id) {
            return NextResponse.json({ error: 'Missing required user fields' }, { status: 400 });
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
        console.error('PUT /api/users parse error:', error);
        return NextResponse.json({ error: 'Invalid JSON body' }, { status: 400 });
    }
}

export async function DELETE(request: NextRequest) {
    try {
        const url = new URL(request.url);
        const id = url.searchParams.get('id');
        if (!id) {
            return NextResponse.json({ error: 'Missing required user id' }, { status: 400 });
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
        console.error('POST /api/users parse error:', error);
        return NextResponse.json({ error: 'Invalid JSON body' }, { status: 400 });
    }
}
