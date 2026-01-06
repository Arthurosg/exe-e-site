import { deleteSession } from '@/lib/session';
import { NextResponse, NextRequest } from 'next/server';

export async function GET(req : NextRequest) {
    try {
        await deleteSession();
        
        return new NextResponse('Deleted', { status: 200 });
    } catch (error) {
        console.error('Error during logout:', error);
        return new NextResponse('Error during logout', { status: 500 });
    }
}
