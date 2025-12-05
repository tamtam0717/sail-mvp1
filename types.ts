export type AreaId = string;

export interface PlayerState {
  hp: number;
  san: number;
  statusLabels: string[];
  items: string[];
  currentAreaId: AreaId;
  turn: number;
  maxTurns: number;
  currentTime: string;
  isDead: boolean;
  isEscaped: boolean;
  isFinished: boolean;
}

export interface TurnLog {
  turn: number;
  userInput: string;
  description: string;
  hpChange: number;
  sanChange: number;
  newStatus: string[];
  newItems: string[];
  timePassed: string;
  interruptEvent: boolean;
  death: boolean;
  imageUrl?: string;
}

export type FinalScore =
  | "f" | "c-" | "c" | "c+" | "b-" | "b" | "b+"
  | "a-" | "a" | "a+" | "s-" | "s" | "s+" | "s++";

export interface GameResult {
  score: FinalScore;
  endingTitle: string;
  endingDescription: string;
  scoreReason: string;
}

export interface GameSession {
  sessionId: string;
  player: PlayerState;
  logs: TurnLog[];
  result: GameResult | null;
}

// AI API Response Schema
export interface AIResponse {
  description: string;
  hpChange: number;
  sanChange: number;
  newStatus: string[];
  newItems: string[];
  timePassed: string;
  finished: boolean;
  death: boolean;
  escaped: boolean;
  // Fields present only if finished
  result?: {
    score: FinalScore;
    endingTitle: string;
    endingDescription: string;
    scoreReason: string;
  };
}