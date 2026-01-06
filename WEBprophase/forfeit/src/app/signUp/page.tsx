import 'server-only';

import { connection } from 'next/server'
import { verifySession } from '@/lib/dataAccessLayer';
import { redirect } from 'next/navigation';
import Register from './register/page';

export default async function DashboardPage() {
    try {
        const session = await verifySession()
        console.log('Session found ');
        redirect('/dashboard')
    }catch(error: any) {
        if (error.type === 'NoSession') {
            await connection()
            return <Register/>
        } else{
            redirect('/dashboard')
        }
    }
}
