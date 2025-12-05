import { v4 as uuidv4 } from 'uuid';
import { GameSession, PlayerState, TurnLog, AIResponse } from '../types';
import { INITIAL_PLAYER_STATE, MAX_TURNS } from '../constants';
import { generateTurnResult, generateSceneImage } from './geminiService';

// In-memory storage simulation (Client-side ONLY for MVP)
const sessions: Record<string, GameSession> = {};

export const startGame = async (): Promise<GameSession> => {
  const sessionId = uuidv4();
  const session: GameSession = {
    sessionId,
    player: { ...INITIAL_PLAYER_STATE },
    logs: [],
    result: null,
  };
  sessions[sessionId] = session;
  return session;
};

export const processTurn = async (
  sessionId: string,
  userInput: string
): Promise<GameSession> => {
  const session = sessions[sessionId];
  if (!session) throw new Error("Session not found");
  if (session.player.isFinished) return session;

  // 1. Get AI Response (Text & Logic)
  const aiResponse: AIResponse = await generateTurnResult(session.player, userInput);

  // 2. Generate Image (Parallel or Sequential)
  // We do this after getting the description so the image matches the event.
  let imageUrl: string | undefined = undefined;
  try {
    const imageResult = await generateSceneImage(aiResponse.description);
    if (imageResult) {
      imageUrl = imageResult;
    }
  } catch (e) {
    console.warn("Failed to generate image for turn", e);
  }

  // 3. Update Player State logic (Simulating backend logic)
  let newHp = session.player.hp + aiResponse.hpChange;
  let newSan = session.player.san + aiResponse.sanChange;
  
  // Clamp values
  if (newHp > 100) newHp = 100;
  if (newSan > 100) newSan = 100;
  
  // Force death check override if AI didn't catch it but values dropped
  let isDead = aiResponse.death;
  if (newHp <= 0 || newSan <= 0) {
    newHp = Math.max(0, newHp);
    newSan = Math.max(0, newSan);
    isDead = true;
  }

  // Check Turn Limit
  const nextTurn = session.player.turn + 1;
  let isFinished = aiResponse.finished || isDead;
  
  // Force finish if max turns reached and not already finished
  if (!isFinished && nextTurn >= MAX_TURNS) {
     // Usually we would need another AI call here to generate the "Time Over" ending
     // For MVP, we might rely on the AI realizing turn 20 is the end.
  }
  
  const updatedPlayer: PlayerState = {
    ...session.player,
    hp: newHp,
    san: newSan,
    turn: nextTurn,
    statusLabels: aiResponse.newStatus,
    items: aiResponse.newItems,
    currentTime: session.player.currentTime, // Ideally AI updates this or we append timePassed
    isDead: isDead,
    isEscaped: aiResponse.escaped,
    isFinished: isFinished,
  };

  // Create Log
  const newLog: TurnLog = {
    turn: nextTurn,
    userInput,
    description: aiResponse.description,
    hpChange: aiResponse.hpChange,
    sanChange: aiResponse.sanChange,
    newStatus: aiResponse.newStatus,
    newItems: aiResponse.newItems,
    timePassed: aiResponse.timePassed,
    interruptEvent: false,
    death: isDead,
    imageUrl: imageUrl 
  };

  // Update Session
  session.player = updatedPlayer;
  session.logs.push(newLog);
  
  if (isFinished && aiResponse.result) {
    session.result = aiResponse.result;
  } else if (isFinished && !aiResponse.result) {
      // Fallback if AI forgot result object on death
      session.result = {
          score: "f",
          endingTitle: "野垂れ死に",
          endingDescription: "あなたは島で力尽きた……誰もその最期を知ることはない。",
          scoreReason: "生存に必要なパラメータを維持できなかった。"
      };
  }

  return { ...session };
};

export const getSession = (sessionId: string): GameSession | null => {
  return sessions[sessionId] || null;
};