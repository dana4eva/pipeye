export type MaterialType =
  | 'CAST_IRON'
  | 'DUCTILE_IRON'
  | 'STEEL'
  | 'PVC'
  | 'HDPE'
  | 'ASBESTOS_CEMENT';

export type SoilType = 'clay' | 'sandy loam' | 'loess' | 'floodplain silt';
export type SurfaceType = 'highway' | 'arterial' | 'residential' | 'unpaved';
export type CPStatus = 'NONE' | 'GALVANIC' | 'IMPRESSED_CURRENT';
export type EventType =
  | 'Flood'
  | 'Soil pH Change'
  | 'New Road Construction'
  | 'New Inspection Reading'
  | 'Repair Performed'
  | 'Pressure Surge/Water Hammer Event'
  | 'Cathodic Protection Change'
  | 'Other';

export interface Coordinate {
  lat: number;
  lng: number;
}

export interface RepairRecord {
  date: string;
  repairType: string;
  locationMeters: number;
  notes?: string;
}

export interface ConditionEvent {
  id: string;
  eventDate: string;
  eventType: EventType;
  details: Record<string, unknown>;
}

export interface PipeSegment {
  pipeNodeId: string;
  streetName: string;
  district: string;
  startCoordinate: Coordinate;
  endCoordinate: Coordinate;
  lengthMeters: number;
  materialType: MaterialType;
  nominalDiameterMm: number;
  nominalWallThicknessMm: number;
  installationYear: number;
  jointType: string;
  liningType: string;
  liningConditionPct: number;
  soilType: SoilType;
  soilResistivityOhmCm: number;
  soilPh: number;
  redoxPotentialMv: number;
  moistureClass: 'poor drainage' | 'fair' | 'good';
  groundwaterDepthM: number;
  depthOfCoverM: number;
  freezeThawCyclesPerYear: number;
  beddingAngleDeg: number;
  surfaceType: SurfaceType;
  roadsCrossingCount: number;
  adt: number;
  heavyVehiclePct: number;
  designAxleLoadKn: number;
  operatingPressureKpa: number;
  flowVelocityMs: number;
  internalPh: number;
  operatingTemperatureC: number;
  cpStatus: CPStatus;
  instantOffPotentialMv?: number;
  priorFailureCount: number;
  lastInspectionDate: string;
  repairs: RepairRecord[];
  conditionEvents: ConditionEvent[];
}

export interface CalculatedMetrics {
  corrosionRateAnnualMm: number;
  rossumPoints: number;
  pitDepthMm: number;
  sigmaHoopMpa: number;
  sigmaYieldDeratedMpa: number;
  deltaXmm: number;
  S_corrosion: number;
  S_structural: number;
  S_pressure: number;
  S_age: number;
  S_history: number;
  S_environment: number;
  CI: number;
  tier: 'Excellent' | 'Good' | 'Fair' | 'Poor' | 'Critical';
  tierColor: string;
  RUL_years: number;
  P10_years: number;
  P50_years: number;
  P90_years: number;
  ageYears: number;
  summary: string;
  forecastSeries: Array<{ year: number; condition: number }>;
}
