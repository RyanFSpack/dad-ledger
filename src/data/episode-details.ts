export type EpisodeKeyNumber = {
  label: string;
  value: string;
  note?: string;
};

export type EpisodeSource = {
  label: string;
  url: string;
};

export type EpisodeClip = {
  name: string;
  startSeconds: number;
  endSeconds?: number;
};

export type EpisodeDetails = {
  directAnswer?: string;
  keyNumbers?: EpisodeKeyNumber[];
  asOf?: string;
  sources?: EpisodeSource[];
  transcript?: string;
  clips?: EpisodeClip[];
  description?: string;
};

// Keyed by YouTube video id (e.g. "dQw4w9WgXcQ").
export const episodeDetails: Record<string, EpisodeDetails> = {};
