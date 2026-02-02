import { z } from 'zod';
import { isUnsignedIntegerString } from './util/strings';

const classificationMap: Record<string, number> = {
  unclassified: 0,
  ground: 1,
  vegetation: 2,
  building: 3,
};

const VALID_CLASSIFICATION_CODES = new Set(Object.values(classificationMap));

// Zod 4 does not catch thrown errors inside .transform(), so we use
// context.addIssue() and return z.NEVER to signal validation failure.
const safeParseNumericString = (value: string, context: z.RefinementCtx): number => {
  const trimmed = value.trim();

  if (trimmed === '') {
    context.addIssue({ code: 'custom', message: 'Expected a numeric value but received an empty string' });
    return z.NEVER;
  }

  const parsed = Number(trimmed);

  if (isNaN(parsed)) {
    context.addIssue({ code: 'custom', message: `Expected a numeric value but received: "${trimmed}"` });
    return z.NEVER;
  }

  return parsed;
};

const parseClassification = (rawClassification: string | undefined): number => {
  if (rawClassification === undefined || rawClassification === '') {
    return 0;
  }

  if (isUnsignedIntegerString(rawClassification)) {
    const numericCode = Number(rawClassification);

    return VALID_CLASSIFICATION_CODES.has(numericCode) ? numericCode : 0;
  }

  const mappedClassification = classificationMap[rawClassification.toLowerCase()];

  return mappedClassification ?? 0;
};

// CSV parsers produce "" for blank cells rather than undefined,
// so normalize empty/whitespace strings to undefined for optional numeric fields.
// Accepts string | undefined on input so z.input<> correctly types these as optional.
const optionalNumericString = z
  .string()
  .optional()
  .transform((value) => {
    if (value === undefined || value.trim() === '') {
      return undefined;
    }
    return value;
  })
  .pipe(z.string().transform(safeParseNumericString).optional());

export const RawLidarToCleanPointSchema = z
  .object({
    timestamp: z.string().transform((value, context) => {
      const trimmed = value.trim();
      if (isUnsignedIntegerString(trimmed)) {
        return new Date(Number(trimmed));
      }
      const parsedDate = new Date(trimmed);
      if (isNaN(parsedDate.getTime())) {
        context.addIssue({ code: 'custom', message: `Invalid timestamp: ${trimmed}` });
        return z.NEVER;
      }
      return parsedDate;
    }),
    latitude: z.string().transform(safeParseNumericString).pipe(z.number().min(-90).max(90)),
    longitude: z.string().transform(safeParseNumericString).pipe(z.number().min(-180).max(180)),
    elevation: z.string().transform(safeParseNumericString).pipe(z.number()),
    range: z.string().transform(safeParseNumericString).pipe(z.number().positive()),
    intensity: z.string().transform(safeParseNumericString).pipe(z.number().min(0).max(1)),
    class: z.string().optional().transform(parseClassification),
    r: optionalNumericString.pipe(z.number().int().min(0).max(255).optional()),
    g: optionalNumericString.pipe(z.number().int().min(0).max(255).optional()),
    b: optionalNumericString.pipe(z.number().int().min(0).max(255).optional()),
    scanAngle: optionalNumericString.pipe(z.number().optional()),
    returnNumber: optionalNumericString.pipe(z.number().int().positive().optional()),
    gpsQuality: optionalNumericString.pipe(z.number().int().min(0).max(9).optional()),
  })
  .superRefine((reading, context) => {
    const rgbEntries = [
      { field: 'r', value: reading.r },
      { field: 'g', value: reading.g },
      { field: 'b', value: reading.b },
    ];
    const presentFields = rgbEntries.filter((entry) => entry.value !== undefined);
    const missingFields = rgbEntries.filter((entry) => entry.value === undefined);

    if (presentFields.length > 0 && missingFields.length > 0) {
      for (const missing of missingFields) {
        context.addIssue({
          code: 'custom',
          message: `RGB values must be all present or all absent; '${missing.field}' is missing`,
          path: [missing.field],
        });
      }
    }
  })
  .transform((parsedReading) => ({
    timestamp: parsedReading.timestamp,
    location: {
      latitude: parsedReading.latitude,
      longitude: parsedReading.longitude,
      elevation: parsedReading.elevation,
    },
    measurement: {
      range: parsedReading.range,
      intensity: parsedReading.intensity,
      scanAngle: parsedReading.scanAngle ?? 0,
    },
    classification: parsedReading.class,
    color:
      parsedReading.r !== undefined && parsedReading.g !== undefined && parsedReading.b !== undefined
        ? { r: parsedReading.r, g: parsedReading.g, b: parsedReading.b }
        : undefined,
    metadata: {
      returnNumber: parsedReading.returnNumber ?? 1,
      gpsQuality: parsedReading.gpsQuality ?? 0,
    },
  }));
