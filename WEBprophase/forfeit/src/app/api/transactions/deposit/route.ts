import { NextResponse, NextRequest } from "next/server";

function sleep(ms: number) {
    return new Promise(resolve => setTimeout(resolve, ms));
}

export async function POST(req: NextRequest) {
    try{
        await sleep(10000);
        return NextResponse.json({ status: 'Deposit processed' }, { status: 200 });
    } catch(error){
        return NextResponse.json({ error: 'Failed to process deposit' }, { status: 500 });
    }
}