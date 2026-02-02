import { performance } from 'node:perf_hooks';
import { RawLidarToCleanPointSchema } from './schemas';
import type { CleanLidarPoint, TransformError, TransformInput, TransformOutput } from './types';
import { formatZodErrors } from './util/strings';

//In real world scenarios, this should be a finite number
const DEFAULT_MAX_ERRORS = Infinity;

export const transformLidarData = (input: TransformInput): TransformOutput => {
  const { rawData, options } = input;
  const continueOnError = options?.continueOnError ?? true;
  //Added 1 here as quick solution to avoid 0 or less max errors
  const maxErrors = Math.max(options?.maxErrors ?? DEFAULT_MAX_ERRORS, 1);

  const points: CleanLidarPoint[] = [];
  const errors: TransformError[] = [];
  const start = performance.now();

  for (let i = 0; i < rawData.length; i++) {
    const result = RawLidarToCleanPointSchema.safeParse(rawData[i]);

    if (result.success) {
      points.push(result.data);
    } else {
      const errorMessage = formatZodErrors(result.error.issues);

      errors.push({ index: i, data: rawData[i], error: errorMessage });
    }

    options?.onProgress?.(i + 1, rawData.length);

    if (!result.success && (!continueOnError || errors.length >= maxErrors)) {
      break;
    }
  }

  return {
    points,
    errors,
    stats: {
      total: rawData.length,
      successful: points.length,
      failed: errors.length,
      processingTimeMs: performance.now() - start,
    },
  };
};
