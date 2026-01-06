'use server';

import { PrismaClient } from '@/generated/prisma/client';
import crypto from "crypto";

const prisma = new PrismaClient();

export async function depositUserWallet(amount: string) {
    try{
        const userId = 1; 

        const deposit = {
            amount: amount,
            provider: '...',
            transactionCode: `DEP-${Date.now()}-${crypto.randomBytes(6).toString("hex")}`,
            metadata: { info: 'Depósito inicial' },
            createdAt: new Date(),
            updatedAt: new Date(),
        } 

        const wallet = await prisma.usersWallet.findUnique({
            where: { id: userId }
        });

        if (!wallet) {
            throw new Error('Carteira não encontrada');
        }
        if (wallet.is_locked) {
            throw new Error('Carteira bloqueada');
        }

        const walletDeposit = await prisma.walletDeposit.create({
            data: {
                amount: deposit.amount,
                provider: deposit.provider,
                transactionCode: deposit.transactionCode,
                metadata: deposit.metadata,
                wallet: {
                    connect: { id: wallet.id }
                }
            }
        });

        //Atomicidade
        await prisma.$transaction(async (tx) => {
            
            const response = await fetch ('http://localhost:3000/api/transactions/deposit', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify(deposit.amount)
            });

            if (!response.ok) {
                throw new Error('Failed to process deposit');
            }


            const newBalance = wallet.balance.add(deposit.amount)

            
            await tx.walletDeposit.update({
                where: { id: walletDeposit.id },
                data: { 
                    status: 'completed',
                }
            });
            
            await tx.usersWallet.update({
                where: { 
                    id: wallet.id,
                    version: wallet.version,
                    is_locked: false
                },
                data: { 
                    balance: newBalance,
                    version: { increment: 1 }
                }
            });
            
            await tx.walletTransaction.create({
                data: {
                    type: 'deposit',
                    amount: deposit.amount,
                    balanceBefore: wallet.balance,
                    balanceAfter: newBalance,
                    referenceId: walletDeposit.id,
                    referenceType: 'deposit',
                    metadata: deposit.metadata,
                    wallet: {   
                        connect: { id: wallet.id }
                    }
                }
            });
            
        }, { 
            timeout: 20000,  
            maxWait: 5000,   
        });
    } catch (error) {
        console.error('Error during deposit process:', error);
        throw error;
    }
}
// model WalletTransaction {
//   id            BigInt             @id @default(autoincrement())
//   walletId      BigInt
//   type          TransactionType
//   amount        Decimal            @db.Decimal(18, 2)
//   balanceBefore Decimal            @db.Decimal(18, 2)
//   balanceAfter  Decimal            @db.Decimal(18, 2)
//   referenceId   BigInt?
//   referenceType String?            @db.VarChar(50)
//   metadata      Json?
//   createdAt     DateTime           @default(now())

//   wallet        UsersWallet        @relation(fields: [walletId], references: [id], onDelete: Cascade)
// }

// enum TransactionType {
//   deposit
//   withdraw
//   bet_debit
//   bet_win
//   bonus
//   adjustment
// }