
export type AspectRatio = '1:1' | '9:16' | '16:9';

export interface StylizeRequest {
  image: string; // base64
  mimeType: string;
  ratio: AspectRatio;
}

export interface StylizeResult {
  imageUrl: string;
  caption?: string;
}
