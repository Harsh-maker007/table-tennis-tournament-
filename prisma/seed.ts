import { PrismaClient } from "@prisma/client";
import { calculateEloDelta, TOURNAMENT_POINTS } from "../src/lib/tt-rules";

const prisma = new PrismaClient();

const INDIAN_PLAYERS = [
  { name: "Aarav Sharma", city: "Bengaluru", state: "Karnataka", affiliation: "Razorpay", dept: "Engineering", level: "ADVANCED", elo: 1580, gender: "MALE" },
  { name: "Rohan Deshmukh", city: "Pune", state: "Maharashtra", affiliation: "Infosys", dept: "Product", level: "PROFESSIONAL", elo: 1640, gender: "MALE" },
  { name: "Vikram Nair", city: "Bengaluru", state: "Karnataka", affiliation: "Flipkart", dept: "Data Science", level: "ADVANCED", elo: 1520, gender: "MALE" },
  { name: "Siddharth Iyer", city: "Chennai", state: "Tamil Nadu", affiliation: "Zoho", dept: "Engineering", level: "ADVANCED", elo: 1495, gender: "MALE" },
  { name: "Kabir Malhotra", city: "Gurugram", state: "Haryana", affiliation: "Swiggy", dept: "Operations", level: "INTERMEDIATE", elo: 1410, gender: "MALE" },
  { name: "Aditya Kulkarni", city: "Bengaluru", state: "Karnataka", affiliation: "Zerodha", dept: "Platform", level: "ADVANCED", elo: 1550, gender: "MALE" },
  { name: "Pranav Menon", city: "Kochi", state: "Kerala", affiliation: "TCS", dept: "Cloud", level: "INTERMEDIATE", elo: 1380, gender: "MALE" },
  { name: "Karthik Reddy", city: "Hyderabad", state: "Telangana", affiliation: "Microsoft India", dept: "Engineering", level: "ADVANCED", elo: 1510, gender: "MALE" },
  { name: "Nikhil Verma", city: "Delhi", state: "Delhi", affiliation: "Prestige Shantiniketan", dept: "Community", level: "INTERMEDIATE", elo: 1360, gender: "MALE" },
  { name: "Arjun Joshi", city: "Bengaluru", state: "Karnataka", affiliation: "Cred", dept: "Design", level: "ADVANCED", elo: 1475, gender: "MALE" },
  { name: "Devansh Patel", city: "Ahmedabad", state: "Gujarat", affiliation: "Razorpay", dept: "Finance", level: "INTERMEDIATE", elo: 1340, gender: "MALE" },
  { name: "Saurabh Chatterjee", city: "Kolkata", state: "West Bengal", affiliation: "Bengaluru TT Academy", dept: "Academy", level: "PROFESSIONAL", elo: 1615, gender: "MALE" },
  { name: "Varun Krishnan", city: "Bengaluru", state: "Karnataka", affiliation: "Flipkart", dept: "Engineering", level: "INTERMEDIATE", elo: 1390, gender: "MALE" },
  { name: "Manish Tiwari", city: "Lucknow", state: "Uttar Pradesh", affiliation: "Infosys", dept: "Consulting", level: "BEGINNER", elo: 1210, gender: "MALE" },
  { name: "Harshvardhan Rao", city: "Bengaluru", state: "Karnataka", affiliation: "Atlassian", dept: "Engineering", level: "ADVANCED", elo: 1485, gender: "MALE" },
  { name: "Tanmay Gokhale", city: "Pune", state: "Maharashtra", affiliation: "Zerodha", dept: "Trading", level: "INTERMEDIATE", elo: 1355, gender: "MALE" },
  { name: "Yashwant Singh", city: "Jaipur", state: "Rajasthan", affiliation: "Brigade Gateway", dept: "Community", level: "INTERMEDIATE", elo: 1310, gender: "MALE" },
  { name: "Abhishek Bansal", city: "Noida", state: "Uttar Pradesh", affiliation: "Paytm", dept: "Product", level: "ADVANCED", elo: 1460, gender: "MALE" },
  { name: "Gaurav Shetty", city: "Mangaluru", state: "Karnataka", affiliation: "Swiggy", dept: "Engineering", level: "INTERMEDIATE", elo: 1330, gender: "MALE" },
  { name: "Kunal Kapoor", city: "Mumbai", state: "Maharashtra", affiliation: "Cred", dept: "Growth", level: "ADVANCED", elo: 1445, gender: "MALE" },
  { name: "Rishabh Jain", city: "Indore", state: "Madhya Pradesh", affiliation: "IIT Alumni Club", dept: "Alumni", level: "INTERMEDIATE", elo: 1325, gender: "MALE" },
  { name: "Shreyas Hegde", city: "Bengaluru", state: "Karnataka", affiliation: "Koramangala Club", dept: "Club", level: "ADVANCED", elo: 1505, gender: "MALE" },
  { name: "Deepak Chauhan", city: "Chandigarh", state: "Chandigarh", affiliation: "TCS", dept: "QA", level: "BEGINNER", elo: 1240, gender: "MALE" },
  { name: "Vivek Subramanian", city: "Chennai", state: "Tamil Nadu", affiliation: "Freshworks", dept: "Engineering", level: "INTERMEDIATE", elo: 1370, gender: "MALE" },
  { name: "Anirudh Bose", city: "Kolkata", state: "West Bengal", affiliation: "Bengaluru TT Academy", dept: "Academy", level: "ADVANCED", elo: 1530, gender: "MALE" },
  { name: "Nitin Agarwal", city: "Bengaluru", state: "Karnataka", affiliation: "Razorpay", dept: "Product", level: "INTERMEDIATE", elo: 1345, gender: "MALE" },
  { name: "Prashant Mishra", city: "Patna", state: "Bihar", affiliation: "Flipkart", dept: "Supply Chain", level: "BEGINNER", elo: 1225, gender: "MALE" },
  { name: "Sandeep Bhat", city: "Bengaluru", state: "Karnataka", affiliation: "Infosys", dept: "Engineering", level: "INTERMEDIATE", elo: 1365, gender: "MALE" },
  { name: "Tarun Venkatesh", city: "Bengaluru", state: "Karnataka", affiliation: "Koramangala Club", dept: "Club", level: "ADVANCED", elo: 1490, gender: "MALE" },
  { name: "Omkar Sawant", city: "Mumbai", state: "Maharashtra", affiliation: "Meesho", dept: "Engineering", level: "INTERMEDIATE", elo: 1385, gender: "MALE" },
  { name: "Lakshay Gupta", city: "Delhi", state: "Delhi", affiliation: "Zomato", dept: "Product", level: "ADVANCED", elo: 1455, gender: "MALE" },
  { name: "Chinmay Joshi", city: "Bengaluru", state: "Karnataka", affiliation: "Zerodha", dept: "Engineering", level: "INTERMEDIATE", elo: 1400, gender: "MALE" },
];

const WOMEN_PLAYERS = [
  { name: "Ananya Rao", city: "Bengaluru", state: "Karnataka", affiliation: "Bengaluru TT Academy", dept: "Academy", level: "PROFESSIONAL", elo: 1590, gender: "FEMALE" },
  { name: "Meera Krishnan", city: "Chennai", state: "Tamil Nadu", affiliation: "Infosys", dept: "Design", level: "ADVANCED", elo: 1490, gender: "FEMALE" },
  { name: "Diya Sen", city: "Kolkata", state: "West Bengal", affiliation: "Razorpay", dept: "Engineering", level: "ADVANCED", elo: 1465, gender: "FEMALE" },
  { name: "Pooja Deshpande", city: "Pune", state: "Maharashtra", affiliation: "Flipkart", dept: "Product", level: "INTERMEDIATE", elo: 1380, gender: "FEMALE" },
  { name: "Nandini Nair", city: "Bengaluru", state: "Karnataka", affiliation: "Cred", dept: "Marketing", level: "INTERMEDIATE", elo: 1350, gender: "FEMALE" },
  { name: "Riya Malhotra", city: "Delhi", state: "Delhi", affiliation: "Swiggy", dept: "Analytics", level: "ADVANCED", elo: 1440, gender: "FEMALE" },
  { name: "Kavya Iyer", city: "Bengaluru", state: "Karnataka", affiliation: "Koramangala Club", dept: "Club", level: "INTERMEDIATE", elo: 1320, gender: "FEMALE" },
  { name: "Shruti Kulkarni", city: "Mumbai", state: "Maharashtra", affiliation: "Zerodha", dept: "Operations", level: "ADVANCED", elo: 1415, gender: "FEMALE" },
];

async function main() {
  console.log("Seeding Table Tennis Tournament Manager database...");

  // Clear existing data in reverse dependency order
  await prisma.auditLog.deleteMany();
  await prisma.announcement.deleteMany();
  await prisma.notification.deleteMany();
  await prisma.certificate.deleteMany();
  await prisma.ratingHistory.deleteMany();
  await prisma.rating.deleteMany();
  await prisma.refund.deleteMany();
  await prisma.payment.deleteMany();
  await prisma.bracket.deleteMany();
  await prisma.standing.deleteMany();
  await prisma.score.deleteMany();
  await prisma.game.deleteMany();
  await prisma.match.deleteMany();
  await prisma.registration.deleteMany();
  await prisma.team.deleteMany();
  await prisma.player.deleteMany();
  await prisma.category.deleteMany();
  await prisma.table.deleteMany();
  await prisma.venue.deleteMany();
  await prisma.tournament.deleteMany();
  await prisma.subscription.deleteMany();
  await prisma.plan.deleteMany();
  await prisma.organization.deleteMany();
  await prisma.user.deleteMany();

  // 1. Plans
  const proPlan = await prisma.plan.create({
    data: {
      name: "Pro Club",
      priceMonthlyInr: 1999,
      maxTournaments: 20,
      maxPlayers: 500,
      featuresJson: JSON.stringify(["Live Scoring", "Auto Brackets", "UPI Payments", "WhatsApp Alerts", "Certificates"]),
    },
  });

  await prisma.plan.create({
    data: {
      name: "Starter",
      priceMonthlyInr: 0,
      maxTournaments: 2,
      maxPlayers: 32,
      featuresJson: JSON.stringify(["Live Scoring", "Single Elimination", "Public Page"]),
    },
  });

  // 2. Core Users (Super Admin, Organizer, Scorekeeper)
  await prisma.user.create({
    data: {
      name: "Platform Super Admin",
      email: "admin@ttmanager.in",
      phone: "+919000000001",
      role: "SUPER_ADMIN",
      isVerified: true,
    },
  });

  const organizerUser = await prisma.user.create({
    data: {
      name: "Rajesh Menon",
      email: "rajesh@apexsports.in",
      phone: "+919845012345",
      role: "ORGANIZER",
      isVerified: true,
    },
  });

  const scorekeeperUser = await prisma.user.create({
    data: {
      name: "Suresh Babu",
      email: "referee@apexsports.in",
      phone: "+919845099999",
      role: "REFEREE",
      isVerified: true,
    },
  });

  // 3. Organization & Subscription
  const org = await prisma.organization.create({
    data: {
      name: "Apex Corporate & Club Sports",
      slug: "apex-sports-bengaluru",
      type: "CLUB",
      city: "Bengaluru",
      state: "Karnataka",
      contactName: "Rajesh Menon",
      contactPhone: "+919845012345",
      contactEmail: "rajesh@apexsports.in",
      ownerId: organizerUser.id,
    },
  });

  await prisma.subscription.create({
    data: {
      organizationId: org.id,
      planId: proPlan.id,
      status: "ACTIVE",
    },
  });

  // 4. Tournament
  const now = new Date();
  const startDate = new Date(now);
  startDate.setHours(9, 0, 0, 0);
  const endDate = new Date(now);
  endDate.setDate(endDate.getDate() + 1);
  endDate.setHours(20, 0, 0, 0);

  const tournament = await prisma.tournament.create({
    data: {
      slug: "bengaluru-tech-open-2026",
      name: "Bengaluru Tech & Club Open 2026",
      description:
        "Bengaluru's premier weekend table tennis championship bringing together corporate tech teams, academies, and apartment communities on 6 Stag International tables.",
      rules:
        "ITTF 11-point scoring system. Best of 5 games in Knockout, Best of 3 in Group Stage. Non-marking shoes mandatory. Players must report 15 mins prior to scheduled table time.",
      organizationId: org.id,
      createdById: organizerUser.id,
      venueName: "Koramangala Indoor TT Arena",
      venueAddress: "80 Feet Road, 4th Block, Koramangala, Bengaluru 560034",
      venueMapLink: "https://maps.google.com/?q=Koramangala+Indoor+Stadium+Bengaluru",
      city: "Bengaluru",
      state: "Karnataka",
      startDate,
      endDate,
      regOpenDate: new Date(now.getTime() - 14 * 86400000),
      regCloseDate: new Date(now.getTime() + 2 * 86400000),
      feeType: "CATEGORY_BASED",
      defaultFeeInr: 500,
      prizePool: "₹1,00,000 + Trophies & ELO Points",
      contactName: "Rajesh Menon",
      contactPhone: "+91 98450 12345",
      contactEmail: "rajesh@apexsports.in",
      status: "LIVE",
      allowMultiCategory: true,
      useEloRatings: true,
    },
  });

  // 5. Venue & 6 Tables
  const venue = await prisma.venue.create({
    data: {
      tournamentId: tournament.id,
      name: "Koramangala Indoor TT Arena",
      address: "4th Block, Koramangala, Bengaluru",
      tableCount: 6,
    },
  });

  const tables = [];
  for (let i = 1; i <= 6; i++) {
    tables.push(
      await prisma.table.create({
        data: {
          tournamentId: tournament.id,
          venueId: venue.id,
          tableNumber: i,
          label: i === 1 ? "Table 1 • Center Show Court" : `Table ${i} • Arena`,
          isActive: true,
        },
      })
    );
  }

  // 6. Categories
  const mensSingles = await prisma.category.create({
    data: {
      tournamentId: tournament.id,
      name: "Men's Singles Open",
      code: "MS",
      format: "GROUP_KNOCKOUT",
      bestOf: 5,
      pointsPerGame: 11,
      entryFeeInr: 600,
      maxParticipants: 32,
      minParticipants: 8,
      groupCount: 8,
      advancePerGroup: 2,
      status: "LIVE",
    },
  });

  const womensSingles = await prisma.category.create({
    data: {
      tournamentId: tournament.id,
      name: "Women's Singles Open",
      code: "WS",
      format: "SINGLE_ELIM",
      bestOf: 5,
      pointsPerGame: 11,
      entryFeeInr: 500,
      maxParticipants: 16,
      minParticipants: 4,
      groupCount: 2,
      advancePerGroup: 2,
      status: "LIVE",
    },
  });

  const corporateSingles = await prisma.category.create({
    data: {
      tournamentId: tournament.id,
      name: "Corporate Singles",
      code: "CS",
      format: "SINGLE_ELIM",
      bestOf: 3,
      pointsPerGame: 11,
      entryFeeInr: 750,
      maxParticipants: 32,
      minParticipants: 4,
      groupCount: 4,
      advancePerGroup: 2,
      status: "OPEN",
    },
  });

  // 7. Create 32 Male Players + Ratings + Registrations + Payments
  const malePlayers = [];
  for (let i = 0; i < INDIAN_PLAYERS.length; i++) {
    const p = INDIAN_PLAYERS[i];
    const phone = `+91980001${String(i + 10).padStart(4, "0")}`;
    const user = await prisma.user.create({
      data: {
        name: p.name,
        email: `${p.name.toLowerCase().replace(/\s+/g, ".")}@example.in`,
        phone,
        role: "PLAYER",
        isVerified: true,
      },
    });
    const player = await prisma.player.create({
      data: {
        userId: user.id,
        fullName: p.name,
        gender: p.gender,
        city: p.city,
        state: p.state,
        affiliation: p.affiliation,
        department: p.dept,
        playingLevel: p.level,
        badgesJson: JSON.stringify(i < 4 ? ["Top Seed", "Verified Club"] : ["Active Player"]),
      },
    });
    await prisma.rating.create({
      data: {
        playerId: player.id,
        elo: p.elo,
        peakElo: p.elo + 25,
        matches: 14 + (i % 10),
        wins: 9 + (i % 7),
      },
    });
    malePlayers.push({ player, elo: p.elo });

    const groupLetter = "ABCDEFGH"[Math.floor(i / 4)];
    const reg = await prisma.registration.create({
      data: {
        tournamentId: tournament.id,
        categoryId: mensSingles.id,
        playerId: player.id,
        seedNumber: i + 1,
        groupName: `Group ${groupLetter}`,
        status: "CONFIRMED",
        paymentStatus: "PAID",
      },
    });

    await prisma.payment.create({
      data: {
        tournamentId: tournament.id,
        registrationId: reg.id,
        amountInr: 600,
        method: i % 3 === 0 ? "CARD" : "UPI",
        providerRef: `pay_RZP${100000 + i}`,
        upiId: i % 3 === 0 ? null : `${p.name.split(" ")[0].toLowerCase()}@okicici`,
        status: "SUCCESS",
        receiptNo: `TT-2026-${String(i + 1).padStart(4, "0")}`,
      },
    });

    // Also register first 8 corporate players into Corporate Singles
    if (i < 8) {
      const cReg = await prisma.registration.create({
        data: {
          tournamentId: tournament.id,
          categoryId: corporateSingles.id,
          playerId: player.id,
          seedNumber: i + 1,
          status: "CONFIRMED",
          paymentStatus: "PAID",
        },
      });
      await prisma.payment.create({
        data: {
          tournamentId: tournament.id,
          registrationId: cReg.id,
          amountInr: 750,
          method: "UPI",
          providerRef: `pay_CORP${2000 + i}`,
          upiId: `${p.name.split(" ")[0].toLowerCase()}@ybl`,
          status: "SUCCESS",
          receiptNo: `TT-CORP-${String(i + 1).padStart(4, "0")}`,
        },
      });
    }
  }

  // 8. Create 8 Women Players
  const femalePlayers = [];
  for (let i = 0; i < WOMEN_PLAYERS.length; i++) {
    const p = WOMEN_PLAYERS[i];
    const phone = `+91990002${String(i + 10).padStart(4, "0")}`;
    const user = await prisma.user.create({
      data: {
        name: p.name,
        email: `${p.name.toLowerCase().replace(/\s+/g, ".")}@example.in`,
        phone,
        role: "PLAYER",
        isVerified: true,
      },
    });
    const player = await prisma.player.create({
      data: {
        userId: user.id,
        fullName: p.name,
        gender: p.gender,
        city: p.city,
        state: p.state,
        affiliation: p.affiliation,
        department: p.dept,
        playingLevel: p.level,
        badgesJson: JSON.stringify(i === 0 ? ["Top Seed", "State Ranker"] : ["Active Player"]),
      },
    });
    await prisma.rating.create({
      data: { playerId: player.id, elo: p.elo, peakElo: p.elo + 20, matches: 12, wins: 8 },
    });
    femalePlayers.push(player);

    const reg = await prisma.registration.create({
      data: {
        tournamentId: tournament.id,
        categoryId: womensSingles.id,
        playerId: player.id,
        seedNumber: i + 1,
        status: "CONFIRMED",
        paymentStatus: "PAID",
      },
    });
    await prisma.payment.create({
      data: {
        tournamentId: tournament.id,
        registrationId: reg.id,
        amountInr: 500,
        method: "UPI",
        providerRef: `pay_WS${3000 + i}`,
        status: "SUCCESS",
        receiptNo: `TT-WS-${String(i + 1).padStart(4, "0")}`,
      },
    });
  }

  // 9. Populate Group Stage Standings & Matches for Men's Singles (8 groups x 4 players)
  let matchNum = 1;
  const baseTime = new Date(startDate);

  for (let g = 0; g < 8; g++) {
    const groupName = `Group ${"ABCDEFGH"[g]}`;
    const gSlice = malePlayers.slice(g * 4, g * 4 + 4);

    // Initialize standings map
    const stats = gSlice.map((item) => ({
      playerId: item.player.id,
      elo: item.elo,
      mp: 0,
      w: 0,
      l: 0,
      gw: 0,
      gl: 0,
      ps: 0,
      pc: 0,
      pts: 0,
    }));

    const pairs = [
      [0, 1],
      [2, 3],
      [0, 2],
      [1, 3],
      [0, 3],
      [1, 2],
    ];

    for (let pIdx = 0; pIdx < pairs.length; pIdx++) {
      const [i1, i2] = pairs[pIdx];
      const p1 = stats[i1];
      const p2 = stats[i2];
      const slotTime = new Date(baseTime.getTime() + (matchNum % 8) * 25 * 60000);
      const table = tables[(matchNum - 1) % tables.length];

      // Complete first 4 matches of every group, leave 1 live in Group A & B, rest upcoming
      const isLiveMatch = (g === 0 || g === 1) && pIdx === 4;
      const isCompleted = pIdx < 4;

      if (isCompleted) {
        const p1Wins = p1.elo >= p2.elo;
        const winnerId = p1Wins ? p1.playerId : p2.playerId;
        const gScores = p1Wins
          ? [
              [11, 7],
              [9, 11],
              [11, 6],
              [11, 8],
            ]
          : [
              [8, 11],
              [11, 9],
              [7, 11],
              [6, 11],
            ];

        const m = await prisma.match.create({
          data: {
            tournamentId: tournament.id,
            categoryId: mensSingles.id,
            roundName: groupName,
            roundOrder: 1,
            matchNumber: matchNum++,
            stage: "GROUP",
            groupName,
            player1Id: p1.playerId,
            player2Id: p2.playerId,
            winnerId,
            tableId: table.id,
            scorekeeperId: scorekeeperUser.id,
            scheduledAt: slotTime,
            status: "COMPLETED",
            bestOf: 5,
            p1GamesWon: p1Wins ? 3 : 1,
            p2GamesWon: p1Wins ? 1 : 3,
            completedAt: new Date(slotTime.getTime() + 20 * 60000),
          },
        });

        for (let gn = 0; gn < gScores.length; gn++) {
          await prisma.game.create({
            data: {
              matchId: m.id,
              gameNumber: gn + 1,
              p1Points: gScores[gn][0],
              p2Points: gScores[gn][1],
              winnerSlot: gScores[gn][0] > gScores[gn][1] ? 1 : 2,
              isComplete: true,
            },
          });
          p1.ps += gScores[gn][0];
          p1.pc += gScores[gn][1];
          p2.ps += gScores[gn][1];
          p2.pc += gScores[gn][0];
        }

        p1.mp++;
        p2.mp++;
        if (p1Wins) {
          p1.w++;
          p2.l++;
          p1.gw += 3;
          p1.gl += 1;
          p2.gw += 1;
          p2.gl += 3;
          p1.pts += TOURNAMENT_POINTS.WIN;
          p2.pts += TOURNAMENT_POINTS.LOSS;
        } else {
          p2.w++;
          p1.l++;
          p2.gw += 3;
          p2.gl += 1;
          p1.gw += 1;
          p1.gl += 3;
          p2.pts += TOURNAMENT_POINTS.WIN;
          p1.pts += TOURNAMENT_POINTS.LOSS;
        }

        // Record ELO delta
        const eloRes = calculateEloDelta(p1Wins ? p1.elo : p2.elo, p1Wins ? p2.elo : p1.elo);
        await prisma.ratingHistory.create({
          data: {
            playerId: winnerId,
            matchId: m.id,
            oldElo: p1Wins ? p1.elo : p2.elo,
            newElo: eloRes.winnerNew,
            delta: eloRes.winnerDelta,
          },
        });
      } else if (isLiveMatch) {
        const liveM = await prisma.match.create({
          data: {
            tournamentId: tournament.id,
            categoryId: mensSingles.id,
            roundName: groupName,
            roundOrder: 1,
            matchNumber: matchNum++,
            stage: "GROUP",
            groupName,
            player1Id: p1.playerId,
            player2Id: p2.playerId,
            tableId: tables[g].id, // Table 1 & Table 2
            scorekeeperId: scorekeeperUser.id,
            scheduledAt: new Date(),
            status: "LIVE",
            bestOf: 5,
            p1GamesWon: 1,
            p2GamesWon: 1,
            currentGame: 3,
            servingPlayer: 1,
            startedAt: new Date(),
          },
        });
        await prisma.game.createMany({
          data: [
            { matchId: liveM.id, gameNumber: 1, p1Points: 11, p2Points: 8, winnerSlot: 1, isComplete: true },
            { matchId: liveM.id, gameNumber: 2, p1Points: 9, p2Points: 11, winnerSlot: 2, isComplete: true },
            { matchId: liveM.id, gameNumber: 3, p1Points: 9, p2Points: 8, isComplete: false },
          ],
        });
      } else {
        await prisma.match.create({
          data: {
            tournamentId: tournament.id,
            categoryId: mensSingles.id,
            roundName: groupName,
            roundOrder: 1,
            matchNumber: matchNum++,
            stage: "GROUP",
            groupName,
            player1Id: p1.playerId,
            player2Id: p2.playerId,
            tableId: table.id,
            scheduledAt: new Date(now.getTime() + 45 * 60000),
            status: "UPCOMING",
            bestOf: 5,
          },
        });
      }
    }

    // Save sorted standings for group
    stats.sort((a, b) => b.pts - a.pts || b.gw - b.gl - (a.gw - a.gl) || b.ps - b.pc - (a.ps - a.pc));
    for (let r = 0; r < stats.length; r++) {
      await prisma.standing.create({
        data: {
          tournamentId: tournament.id,
          categoryId: mensSingles.id,
          playerId: stats[r].playerId,
          groupName,
          rank: r + 1,
          matchesPlayed: stats[r].mp,
          wins: stats[r].w,
          losses: stats[r].l,
          gamesWon: stats[r].gw,
          gamesLost: stats[r].gl,
          pointsScored: stats[r].ps,
          pointsConceded: stats[r].pc,
          tournamentPts: stats[r].pts,
          streak: stats[r].w > 0 ? stats[r].w : 0,
          qualified: r < 2,
        },
      });
    }
  }

  // 10. Create Knockout Bracket (Round of 16 -> QF -> SF -> Final) for Men's Singles
  const r16Ids: string[] = [];
  const qfIds: string[] = [];
  const sfIds: string[] = [];

  const finalMatch = await prisma.match.create({
    data: {
      tournamentId: tournament.id,
      categoryId: mensSingles.id,
      roundName: "Final",
      roundOrder: 5,
      matchNumber: matchNum++,
      stage: "KNOCKOUT",
      tableId: tables[0].id,
      scheduledAt: new Date(endDate.getTime() - 2 * 3600000),
      status: "UPCOMING",
      bestOf: 7,
    },
  });
  await prisma.bracket.create({
    data: { tournamentId: tournament.id, categoryId: mensSingles.id, roundOrder: 5, position: 1, matchId: finalMatch.id, label: "Final" },
  });

  for (let i = 0; i < 2; i++) {
    const m = await prisma.match.create({
      data: {
        tournamentId: tournament.id,
        categoryId: mensSingles.id,
        roundName: "Semi-Final",
        roundOrder: 4,
        matchNumber: matchNum++,
        stage: "KNOCKOUT",
        tableId: tables[i].id,
        scheduledAt: new Date(endDate.getTime() - 4 * 3600000),
        status: "UPCOMING",
        bestOf: 5,
        nextMatchId: finalMatch.id,
        nextMatchSlot: i + 1,
      },
    });
    sfIds.push(m.id);
    await prisma.bracket.create({
      data: { tournamentId: tournament.id, categoryId: mensSingles.id, roundOrder: 4, position: i + 1, matchId: m.id, label: "Semi-Final" },
    });
  }

  for (let i = 0; i < 4; i++) {
    const m = await prisma.match.create({
      data: {
        tournamentId: tournament.id,
        categoryId: mensSingles.id,
        roundName: "Quarter-Final",
        roundOrder: 3,
        matchNumber: matchNum++,
        stage: "KNOCKOUT",
        tableId: tables[i % 4].id,
        scheduledAt: new Date(endDate.getTime() - 6 * 3600000),
        status: "UPCOMING",
        bestOf: 5,
        nextMatchId: sfIds[Math.floor(i / 2)],
        nextMatchSlot: (i % 2) + 1,
      },
    });
    qfIds.push(m.id);
    await prisma.bracket.create({
      data: { tournamentId: tournament.id, categoryId: mensSingles.id, roundOrder: 3, position: i + 1, matchId: m.id, label: "Quarter-Final" },
    });
  }

  for (let i = 0; i < 8; i++) {
    const m = await prisma.match.create({
      data: {
        tournamentId: tournament.id,
        categoryId: mensSingles.id,
        roundName: "Round of 16",
        roundOrder: 2,
        matchNumber: matchNum++,
        stage: "KNOCKOUT",
        player1Id: malePlayers[i * 4].player.id,
        player2Id: malePlayers[((i + 1) % 8) * 4 + 1].player.id,
        tableId: tables[i % 6].id,
        scheduledAt: new Date(endDate.getTime() - 8 * 3600000),
        status: "UPCOMING",
        bestOf: 5,
        nextMatchId: qfIds[Math.floor(i / 2)],
        nextMatchSlot: (i % 2) + 1,
      },
    });
    r16Ids.push(m.id);
    await prisma.bracket.create({
      data: { tournamentId: tournament.id, categoryId: mensSingles.id, roundOrder: 2, position: i + 1, matchId: m.id, label: "Round of 16" },
    });
  }

  // 11. Women's Singles Bracket (8-player QF -> SF -> Final, with 1 Live SF!)
  const wsFinal = await prisma.match.create({
    data: {
      tournamentId: tournament.id,
      categoryId: womensSingles.id,
      roundName: "Final",
      roundOrder: 3,
      matchNumber: matchNum++,
      stage: "KNOCKOUT",
      tableId: tables[0].id,
      scheduledAt: new Date(endDate.getTime() - 3 * 3600000),
      status: "UPCOMING",
      bestOf: 5,
    },
  });
  await prisma.bracket.create({
    data: { tournamentId: tournament.id, categoryId: womensSingles.id, roundOrder: 3, position: 1, matchId: wsFinal.id, label: "Final" },
  });

  const wsSf1 = await prisma.match.create({
    data: {
      tournamentId: tournament.id,
      categoryId: womensSingles.id,
      roundName: "Semi-Final",
      roundOrder: 2,
      matchNumber: matchNum++,
      stage: "KNOCKOUT",
      player1Id: femalePlayers[0].id,
      player2Id: femalePlayers[2].id,
      tableId: tables[2].id,
      scorekeeperId: scorekeeperUser.id,
      scheduledAt: new Date(),
      status: "LIVE",
      bestOf: 5,
      p1GamesWon: 2,
      p2GamesWon: 1,
      currentGame: 4,
      servingPlayer: 2,
      nextMatchId: wsFinal.id,
      nextMatchSlot: 1,
      startedAt: new Date(),
    },
  });
  await prisma.game.createMany({
    data: [
      { matchId: wsSf1.id, gameNumber: 1, p1Points: 11, p2Points: 5, winnerSlot: 1, isComplete: true },
      { matchId: wsSf1.id, gameNumber: 2, p1Points: 8, p2Points: 11, winnerSlot: 2, isComplete: true },
      { matchId: wsSf1.id, gameNumber: 3, p1Points: 12, p2Points: 10, winnerSlot: 1, isComplete: true },
      { matchId: wsSf1.id, gameNumber: 4, p1Points: 7, p2Points: 6, isComplete: false },
    ],
  });
  await prisma.bracket.create({
    data: { tournamentId: tournament.id, categoryId: womensSingles.id, roundOrder: 2, position: 1, matchId: wsSf1.id, label: "Semi-Final" },
  });

  const wsSf2 = await prisma.match.create({
    data: {
      tournamentId: tournament.id,
      categoryId: womensSingles.id,
      roundName: "Semi-Final",
      roundOrder: 2,
      matchNumber: matchNum++,
      stage: "KNOCKOUT",
      player1Id: femalePlayers[1].id,
      player2Id: femalePlayers[5].id,
      tableId: tables[3].id,
      scheduledAt: new Date(now.getTime() + 30 * 60000),
      status: "UPCOMING",
      bestOf: 5,
      nextMatchId: wsFinal.id,
      nextMatchSlot: 2,
    },
  });
  await prisma.bracket.create({
    data: { tournamentId: tournament.id, categoryId: womensSingles.id, roundOrder: 2, position: 2, matchId: wsSf2.id, label: "Semi-Final" },
  });

  // 12. Sample Certificates, Announcements, Notifications & Audit Log
  await prisma.certificate.create({
    data: {
      tournamentId: tournament.id,
      categoryId: mensSingles.id,
      playerId: malePlayers[0].player.id,
      awardTitle: "Group A Top Qualifier",
      verifyCode: "TT-BLR-2026-AARAV",
    },
  });

  await prisma.announcement.createMany({
    data: [
      {
        tournamentId: tournament.id,
        title: "Knockout Round of 16 Schedule Live",
        body: "All Group A–H qualifiers please report to the check-in desk 15 minutes before your assigned table slot.",
        audience: "ALL",
      },
      {
        tournamentId: tournament.id,
        title: "Free Hydration & Physio Booth Open",
        body: "Electrolyte station and physio taping are available near Table 1 Center Court.",
        audience: "ALL",
      },
    ],
  });

  await prisma.notification.create({
    data: {
      userId: organizerUser.id,
      channel: "IN_APP",
      title: "32 Players Confirmed in Men's Singles",
      message: "All 32 slots filled and UPI payments reconciled for Bengaluru Tech & Club Open 2026.",
    },
  });

  await prisma.auditLog.create({
    data: {
      actorId: organizerUser.id,
      action: "DRAW_GENERATED",
      details: "Seeded 32 players into 8 balanced groups (Group A–H) + Round of 16 knockout bracket.",
    },
  });

  console.log("Seed completed: 32 Men's Singles + 8 Women's Singles players, 8 groups, knockout brackets, 3 LIVE matches.");
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
