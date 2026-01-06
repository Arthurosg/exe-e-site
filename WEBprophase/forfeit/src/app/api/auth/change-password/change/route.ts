import { NextResponse, NextRequest } from "next/server";
import { recoverTokenCPC } from "@/lib/dataAccessLayer";
import { updatePasswordAndTokenCPC } from "@/lib/dataAccessLayer";
import crypto from "crypto";

export async function POST(req: NextRequest) {
    try {
        const { token, newPassword } = await req.json();

        const salt = crypto.randomBytes(16).toString('hex');
        const passwordHashed = crypto.pbkdf2Sync(newPassword, salt, 100000, 64, 'sha512').toString('hex');
        const passwordToUpdate = `${salt}:${passwordHashed}`;

        if (!token) {
            return NextResponse.json({ error: 'Token is required.' }, { status: 400 });
        }

        const tokenHashed = crypto.createHash("sha256").update(token).digest("hex");

        const dataTokenCPC = await recoverTokenCPC(tokenHashed);

        if (await updatePasswordAndTokenCPC(dataTokenCPC, passwordToUpdate)) {
            return NextResponse.json({ status: 'Password updated successfully.', email: dataTokenCPC.user.email }, { status: 200 });
        } else {
            return NextResponse.json({ error: 'Failed to update password.' }, { status: 500 });
        }

    } catch (error: any) {
        return NextResponse.json({ error: error.message }, { status: 400 });
    }
}