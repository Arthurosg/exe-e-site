import 'server-only';

import { connection } from 'next/server'
import { verifySession } from '@/lib/dataAccessLayer';
import { redirect } from 'next/navigation';
import Login from './login/page';

export default async function DashboardPage() {
    try {
        const session = await verifySession()
        console.log('Session found');
        redirect('/dashboard')
    }catch(error: any) {
        if (error.type === 'NoSession') {
            await connection()
            return <Login/>
        } else{
            redirect('/dashboard')
        }
    }
}
