//example for data from csv file
export type RawLidarReading = {
    // Timestamp from sensor (inconsistent format)
    timestamp: string;              // "2024-01-15T14:32:01.123Z" or "1705329121123"
    
    // GPS coordinates (strings)
    latitude: string;               // "42.3601"
    longitude: string;              // "-71.0589"
    elevation: string;              // "15.7" (meters above sea level)
    
    // LiDAR measurements
    range: string;                  // "12.45" (distance in meters)
    intensity: string;              // "0.87" (return signal strength, must be 0-1)
    
    // Classification (optional, inconsistent format)
    class?: string;                 // "2" or "vegetation" or undefined
    
    // RGB if sensor has camera (optional)
    r?: string;                     // "245"
    g?: string;                     // "201"  
    b?: string;                     // "178"
    
    // Sensor metadata (optional)
    scanAngle?: string;             // "15.3" (degrees)
    returnNumber?: string;          // "1" (first return, second return, etc.)
    gpsQuality?: string;            // "4" (quality indicator 0-9)
  };

 export type CleanLidarPoint = {
    timestamp: Date;                // Parsed Date object
    
    location: {
      latitude: number;             // -90 to 90
      longitude: number;            // -180 to 180
      elevation: number;            // meters
    };
    
    measurement: {
      range: number;                // meters, must be positive
      intensity: number;            // 0-1 (validated)
      scanAngle: number;            // degrees (default 0 if missing)
    };
    
    classification: number;         // Normalized: 0=unclassified, 1=ground, 2=vegetation, 3=building
    
    color?: {                       // Optional, only if all RGB present
      r: number;                    // 0-255
      g: number;                    // 0-255
      b: number;                    // 0-255
    };
    
    metadata: {
      returnNumber: number;         // Default 1 if missing
      gpsQuality: number;           // 0-9, default 0 if missing
    };
  };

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
    success: CleanLidarPoint[];
    errors: TransformError[];
    stats: {
      total: number;
      successful: number;
      failed: number;
      processingTimeMs: number;
    };
  };