import type { z } from 'zod';
import { RawLidarToCleanPointSchema } from './schemas';

export type RawLidarReading = z.input<typeof RawLidarToCleanPointSchema>;
export type CleanLidarPoint = z.output<typeof RawLidarToCleanPointSchema>;

export type TransformOptions = {
  continueOnError?: boolean;
  maxErrors?: number;
  onProgress?: (processed: number, total: number) => void;
};

export type TransformInput = {
  rawData: RawLidarReading[];
  options?: TransformOptions;
};

export type TransformError = {
  index: number;
  data: RawLidarReading;
  error: string;
};

export type TransformOutput = {
  points: CleanLidarPoint[];
  errors: TransformError[];
  stats: {
    total: number;
    successful: number;
    failed: number;
    processingTimeMs: number;
  };
};
