import 'server-only';

import { verifySession } from '@/lib/dataAccessLayer';
import { redirect } from 'next/navigation';
import Board from './board/page';
export default async function DashboardPage() {
    try {
        const session = await verifySession()
        return <Board/>
    }catch(error: any) {
        if (error.type === 'NoSession') {
            return redirect('/signIn');
        } else {
            return redirect('/signIn');
        }
    }
}