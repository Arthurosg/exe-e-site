import { PrismaClient } from '@/generated/prisma/client';

const prisma = new PrismaClient();

export async function saveSteamConnection(sessionId: string, openId: string, dataSummaries: any, bansData: any) {
  try {
    const session = await prisma.userSessions.findUnique({
      where: { sessionId }
    });

    await prisma.steamConnections.create({
      data: {
        steamId: dataSummaries.response.players[0].steamid,
        personaName: dataSummaries.response.players[0].personaname,
        realName: dataSummaries.response.players[0].realname ?? '',
        profileUrl: dataSummaries.response.players[0].profileurl,
        avatarSmall: dataSummaries.response.players[0].avatar,
        avatarMedium: dataSummaries.response.players[0].avatarmedium,
        avatarFull: dataSummaries.response.players[0].avatarfull,
        openId: openId,
        timeLastLogoff: dataSummaries.response.players[0].lastlogoff ?? 0,
        timeCreated: dataSummaries.response.players[0].timecreated ?? 0,
        userId: session!.userId,
        isActive: true
      }
    });

    await prisma.steamBansAccount.create({
      data: {
        steamId: dataSummaries.response.players[0].steamid,
        communityBanned: bansData.players[0].CommunityBanned,
        vacBanned: bansData.players[0].VACBanned,
        numberOfVACBans: bansData.players[0].NumberOfVACBans,
        daysSinceLastBan: bansData.players[0].DaysSinceLastBan,
        numberOfGameBans: bansData.players[0].NumberOfGameBans,
        economyBan: bansData.players[0].EconomyBan,
        isBanned: bansData.players[0].VACBanned || bansData.players[0].CommunityBanned,
      }
    });

    return;
  } catch (error) {
    throw error;
  }
}