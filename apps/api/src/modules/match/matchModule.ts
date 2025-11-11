import { createModule, gql } from "graphql-modules";
import { PubSub } from "graphql-subscriptions";
import { Pool } from "pg";

// TODO: For production real-time across multiple server instances,
// replace with Redis-based PubSub or use Socket.IO.
// Yoga supports subscriptions via WebSocket; for now PubSub will
// function for a single instance (dev).
const pubsub = new PubSub();

const MATCH_EVENTS = {
  MATCH_UPDATED: "MATCH_UPDATED",
  MATCH_STARTED: "MATCH_STARTED",
  ROUND_STARTED: "ROUND_STARTED",
  ROUND_RESULT: "ROUND_RESULT",
  MATCH_ENDED: "MATCH_ENDED",
};

// TODO: These are the basic match lifecycle; it can still be expanded further to include
// round timers, word generation, fairness checks, etc.
export const MatchModule = createModule({
  id: "match-module",
  dirname: __dirname,
  typeDefs: gql`
    extend type Query {
      matches(status: String): [Match!]!
      match(id: ID!): Match
    }

    type Mutation {
      createMatch(maxPlayers: Int, level: Int, category: String): Match!
      joinMatch(matchId: ID!): Match!
      startMatch(matchId: ID!): Match!
      submitRoundResult(
        matchId: ID!
        roundIndex: Int!
        correctUserId: ID!
        wordId: ID!
      ): Boolean!
    }

    type Subscription {
      matchUpdated(matchId: ID!): Match
      roundStarted(matchId: ID!): Round
      roundResult(matchId: ID!): RoundResult
    }

    type Match {
      id: ID!
      hostUserID: ID
      status: String
      maxPlayers: Int
      category: String
      level: Int
      createdAt: String
      endedAt: String
      participants: [Participant!]
    }

    type Participant {
      userId: String!
      score: Int
      joinedAt: String
    }

    type Round {
      roundIndex: Int!
      wordId: ID
      startAt: String
    }

    type RoundResult {
      roundIndex: Int!
      wordID: ID
      correctUserId: ID
    }
  `,
  resolvers: {
    Query: {
      matches: async (_: any, args: { status: string }, ctx: { db: Pool }) => {
        const params: any[] = [];
        const where: string[] = [];

        if (args.status) {
          params.push(args.status);
          where.push(`m.status = $${params.length}`);
        }

        const whereSQL = where.length ? `WHERE ${where.join(" AND ")}` : "";

        const sql = `SELECT m.* COALESCE(json_agg(json_build_object('userId', mp.user_id, 'score', mp.score, 'joinedAt', mp.joined_at))
                FILTER (WHERE mp.user_id IS NOT NULL), '[]') AS participants
                FROM matches m 
                LEFT JOIN match_paticipants mp ON mp.match_id = m.id
                ${whereSQL}
                GROUP BY m.id 
                ORDER BY m.created_at DESC 
                LIMIT 100`;

        const result = await ctx.db.query(sql, params);
        return result.rows.map((r: any) => ({
          id: r.id,
          hostUserId: r.host_user_id,
          status: r.status,
          maxPlayer: r.max_player,
          category: r.category,
          level: r.level,
          createdAt: r.created_at,
          startedAt: r.started_at,
          endedAt: r.ended_at,
          participants: r.participants || [],
        }));
      },
      match: async (_: any, args: { id: string }, ctx: { db: Pool }) => {
        const result = await ctx.db.query(
          `SELECT m.*, COALESCE(json_agg(json_build_object('userId', mp.user_id, 'score', mp.score, 'joinedAt', mp.joined_at)) FILTER
                        (WHERE mp.user_id IS NOT NULL), '[]') AS participants
                        FROM matches m 
                        LEFT JOIN match_paticipants mp ON mp.match_id = m.id 
                        WHERE m.id = $1 
                        GROUP BY m.id 
                        LIMIT 1`,
          [args.id]
        );

        const r = result.rows[0];
        if (!r) return null;

        return {
          id: r.id,
          hostUserId: r.host_user_id,
          status: r.status,
          maxPlayers: r.max_players,
          category: r.category,
          level: r.level,
          createdAt: r.created_at,
          startedAt: r.started_at,
          endedAt: r.ended_at,
          participants: r.participants || [],
        };
      },
    },
    Mutation: {
      createMatch: async (
        _: any,
        { maxPlayers = 6, level, category }: any,
        ctx: { db: Pool; currentUser?: any }
      ) => {
        if (!ctx.currentUser) throw new Error("Unauthenticated!");

        const result = await ctx.db.query(
          `INSERT INTO matches (host_user_id, max_players, category, level)
                    VALUES ($1,$2,$3,$4) RETURNING *`,
          [ctx.currentUser.id, maxPlayers, category || null, level || null]
        );

        const m = result.rows[0];
        pubsub.publish(MATCH_EVENTS.MATCH_UPDATED, {
          matchUpdated: { ...m, participants: [] },
        });

        return {
          id: m.id,
          hostUserId: m.host_user_id,
          status: m.status,
          maxPlayers: m.max_players,
          category: m.category,
          level: m.level,
          createdAt: m.created_at,
          participants: [],
        };
      },
      joinMatch: async (
        _: any,
        args: { matchId: string },
        ctx: { db: Pool; currentUser?: any }
      ) => {
        if (!ctx.currentUser) throw new Error("Unauthenticated!");

        // insert participant if not exists
        await ctx.db.query(
          `SELECT INTO match_paticipants (match_id, user_id, score)
            VALUES ($1, $2, 0) ON CONFLICT (match_id, user_id) DO NOTHING`,
          [args.matchId, ctx.currentUser.id]
        );

        // return match
        const result = await ctx.db.query(
          `SELECT m.*, COALESCE(json_agg(json_build_object('userId', mp.user_id, 'score', mp.score, 'joinAt', mp.joined_at))
        FILTER *(WHERE mp.user_id IS NOT NULL) , '[]') AS participants
        FROM matches m 
        LEFT JOIN match_paticipants mp ON mp.match_id = m.id 
        WHERE m.id = $1 
        GROUP BY m.id 
        LIMIT 1`,
          [args.matchId]
        );

        const m = result.rows[0];
        pubsub.publish(MATCH_EVENTS.MATCH_UPDATED, {
          matchUpdated: { ...m, participants: m.participants || [] },
        });

        return {
          id: m.id,
          hostUserId: m.host_user_id,
          statu: m.status,
          maxPlayers: m.max_players,
          category: m.category,
          level: m.level,
          createdAt: m.created_at,
          participants: m.participants || [],
        };
      },
      startMatch: async (
        _: any,
        { matchId }: any,
        ctx: { db: Pool; currentUser?: any }
      ) => {
        if (!ctx.currentUser) throw new Error("Unauthenticated");
        // set status to running and started_at
        await ctx.db.query(
          `UPDATE matches SET status = 'running', started_at = now() WHERE id = $1`,
          [matchId]
        );
        const { rows } = await ctx.db.query(
          `SELECT * FROM matches WHERE id = $1`,
          [matchId]
        );
        const match = rows[0];
        pubsub.publish(MATCH_EVENTS.MATCH_STARTED, { matchStarted: match });
        pubsub.publish(MATCH_EVENTS.MATCH_UPDATED, { matchUpdated: match });
        return {
          id: match.id,
          hostUserId: match.host_user_id,
          status: match.status,
          maxPlayers: match.max_players,
          category: match.category,
          level: match.level,
          createdAt: match.created_at,
          startedAt: match.started_at,
          participants: [],
        };
      },
      submitRoundResult: async (
        _: any,
        { matchId, roundIndex, correctUserId, wordId }: any,
        ctx: { db: Pool; currentUser?: any }
      ) => {
        if (!ctx.currentUser) throw new Error("Unauthenticated");

        // insert a round record
        const { rows } = await ctx.db.query(
          `INSERT INTO match_rounds (match_id, round_index, word_id, correct_user_id, started_at, ended_at) VALUES ($1, $2, $3, $4, now(), now()) RETURNING id, match_id, round_index, word_id, correct_user_id`,
          [matchId, roundIndex, wordId, correctUserId]
        );
        // increase score for correct user if present in participants
        if (correctUserId) {
          await ctx.db.query(
            `UPDATE match_participants SET score = score + 1 WHERE match_id = $1 AND user_id = $2`,
            [matchId, correctUserId]
          );
        }

        const round = rows[0];
        pubsub.publish(MATCH_EVENTS.ROUND_RESULT, {
          roundResult: {
            roundIndex: round.round_index,
            wordId: round.word_id,
            correctUserId: round.correct_user_id,
          },
        });
        return true;
      },
    },
    Subscription: {
      matchUpdated: {
        subscribe: (_: any, { matchId }: any) =>
          pubsub.subscribe(MATCH_EVENTS.MATCH_UPDATED, () => [matchId]),
      },
      roundStarted: {
        subscribe: (_: any, { matchId }: any) =>
          pubsub.subscribe(MATCH_EVENTS.ROUND_STARTED, () => [matchId]),
      },
      roundResult: {
        subscribe: (_: any, { matchId }: any) =>
          pubsub.subscribe(MATCH_EVENTS.ROUND_RESULT, () => [matchId]),
      },
    },
  },
});
