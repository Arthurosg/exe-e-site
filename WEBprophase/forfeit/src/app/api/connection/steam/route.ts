import { PrismaClient } from '@/generated/prisma/client';
import { NextRequest, NextResponse } from 'next/server';
import { saveSteamConnection } from './model/db';

const prisma = new PrismaClient();

export async function GET(req: NextRequest) {
    try{
        const url = new URL(req.url);
        const openId = url.searchParams.get('openid.claimed_id');
        const steamId = openId!.split('/').pop();
        const sessionId = req.cookies.get('sessionId')!.value;

        const getSteamPlayerSummariesUrl = `https://api.steampowered.com/ISteamUser/GetPlayerSummaries/v0002/?key=${process.env.STEAM_WEB_API_KEY}&steamids=${steamId}`
        const getSteamPlayerBansUrl = `https://api.steampowered.com/ISteamUser/GetPlayerBans/v1/?key=${process.env.STEAM_WEB_API_KEY}&steamids=${steamId}`

        const responseSummaries = await fetch(getSteamPlayerSummariesUrl)
        const dataSummaries = await responseSummaries.json();

        const responseBans = await fetch(getSteamPlayerBansUrl)
        const dataBans = await responseBans.json();

        console.log('Steam OpenID:', openId);
        console.log('Session ID:', sessionId);
        


        await saveSteamConnection(sessionId!, openId!, dataSummaries!, dataBans!);

        return NextResponse.redirect(`${req.nextUrl.origin}/dashboard`);

    } catch (error) {
    console.error('Error connecting Steam account:', error);
    return NextResponse.json({ error: 'Failed to connect Steam account.' }, { status: 500 });
    }
}