// src/types/mint.ts
export interface Emotion {
    name: string;
    value: number;
    description: string;
    color: string; // For UI styling
  }
  
  export interface EmotionNFTMetadata {
    name: string;
    description: string;
    imageUri: string;
    emotions: Emotion[];
  }