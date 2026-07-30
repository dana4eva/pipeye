"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.calculateMetrics = void 0;
const tierMap = [
    { min: 81, tier: 'Excellent', color: '#2ecc71', action: 'Routine inspection every 5–10 yrs' },
    { min: 61, tier: 'Good', color: '#9acd32', action: 'Inspect every 3–5 yrs, monitor CP' },
    { min: 41, tier: 'Fair', color: '#f1c40f', action: 'Inspect every 1–2 yrs, evaluate CP retrofit, lining' },
    { min: 21, tier: 'Poor', color: '#e67e22', action: 'Spot repair or CIPP lining, plan replacement in 2–5 yrs' },
    { min: 0, tier: 'Critical', color: '#c0392b', action: 'Immediate isolation/pressure reduction, emergency replacement' }
];
const soilModulusMap = {
    clay: 3000,
    'sandy loam': 7000,
    loess: 7000,
    'floodplain silt': 3000
};
const cpEffectiveness = (cpStatus, potential) => {
    if (cpStatus === 'IMPRESSED_CURRENT' && potential !== undefined && potential < -850)
        return 0.85;
    if (cpStatus === 'GALVANIC' && potential !== undefined && potential < -850)
        return 0.5;
    return 0;
};
const getRossumPoints = (pipe) => {
    let points = 0;
    const r = pipe.soilResistivityOhmCm;
    if (r < 1500)
        points += 10;
    else if (r <= 1800)
        points += 8;
    else if (r <= 2100)
        points += 5;
    else if (r <= 2500)
        points += 2;
    else if (r <= 3000)
        points += 1;
    const pH = pipe.soilPh;
    if (pH <= 2)
        points += 5;
    else if (pH <= 4)
        points += 3;
    else if (pH > 8.5)
        points += 3;
    const redox = pipe.redoxPotentialMv;
    if (redox > 100)
        points += 0;
    else if (redox >= 50)
        points += 3.5;
    else if (redox >= 0)
        points += 4;
    else
        points += 5;
    const sulfides = pipe.soilType === 'floodplain silt' ? 3.5 : 0;
    if (pipe.moistureClass === 'poor drainage')
        points += 2;
    else if (pipe.moistureClass === 'fair')
        points += 1;
    return points;
};
const corrosionRateAnnual = (pipe, rossumPoints) => {
    const base = 0.02 + rossumPoints * 0.005;
    const cp = cpEffectiveness(pipe.cpStatus, pipe.instantOffPotentialMv);
    return base * (1 - cp);
};
const pipeAgeYears = (pipe) => new Date().getFullYear() - pipe.installationYear;
const pittingDepth = (age, rateCoefficient, n = 0.65) => rateCoefficient * Math.pow(age, n);
const hoopStressMpa = (pipe, wallThicknessMm, surgeMultiplier = 1.2) => {
    const P = (pipe.operatingPressureKpa * surgeMultiplier) / 1000;
    const D = pipe.nominalDiameterMm / 1000;
    const t = wallThicknessMm / 1000;
    return (P * D) / (2 * t);
};
const structuralDeflectionMm = (pipe, wallThicknessMm) => {
    const D_L = 1.5;
    const K = 0.1 * Math.max(0.5, 1 - pipe.beddingAngleDeg / 90);
    const r = pipe.nominalDiameterMm / 2000;
    const t = wallThicknessMm / 1000;
    const I = Math.pow(t, 3) / 12;
    const E = 4000000;
    const soilE = soilModulusMap[pipe.soilType] || 7000;
    const Eprime = soilE * 1;
    const deltaX = (D_L * K * pipe.designAxleLoadKn * Math.pow(r, 3)) / (E * I + 0.061 * Eprime * Math.pow(r, 3));
    return deltaX * 1000;
};
const pressureScore = (sigmaHoop, sigmaYield) => {
    const ratio = sigmaHoop / sigmaYield;
    return 100 * (1 - Math.min(1, ratio));
};
const survivalCurve = (age, expectedServiceLife) => {
    if (expectedServiceLife <= 0)
        return 0;
    return Math.max(0, 1 - age / expectedServiceLife);
};
const expectedServiceLife = (pipe) => {
    switch (pipe.materialType) {
        case 'CAST_IRON':
            return 80;
        case 'DUCTILE_IRON':
            return 90;
        case 'STEEL':
            return 70;
        case 'PVC':
            return 100;
        case 'HDPE':
            return 100;
        case 'ASBESTOS_CEMENT':
            return 60;
        default:
            return 75;
    }
};
const qualityBound = (value) => Math.max(0, Math.min(100, value));
const computeTier = (CI) => {
    const entry = tierMap.find((item) => CI >= item.min) || tierMap[tierMap.length - 1];
    return { tier: entry.tier, tierColor: entry.color, action: entry.action };
};
const weibullEta = (currentAge, CI, beta = 2.0) => {
    const reliability = CI / 100;
    if (reliability <= 0)
        return 1;
    return currentAge / Math.pow(-Math.log(reliability), 1 / beta);
};
const WeibullTime = (eta, beta, targetR) => {
    return eta * Math.pow(-Math.log(targetR), 1 / beta);
};
const calculateMetrics = (pipe) => {
    const ageYears = pipeAgeYears(pipe);
    const rossumPoints = getRossumPoints(pipe);
    const annualCorrosion = corrosionRateAnnual(pipe, rossumPoints);
    const currentPitDepth = pittingDepth(ageYears, annualCorrosion);
    const currentWallThickness = Math.max(1, pipe.nominalWallThicknessMm - currentPitDepth);
    const sigmaHoop = hoopStressMpa(pipe, currentWallThickness);
    const sigmaYield = 250 / 3;
    const deltaX = structuralDeflectionMm(pipe, currentWallThickness);
    const allowableDeflection = pipe.nominalDiameterMm * 0.05;
    const S_corrosion = qualityBound(100 * (1 - currentPitDepth / pipe.nominalWallThicknessMm));
    const S_structural = qualityBound(100 * (1 - deltaX / allowableDeflection));
    const S_pressure = qualityBound(pressureScore(sigmaHoop, sigmaYield));
    const S_age = qualityBound(100 * survivalCurve(ageYears, expectedServiceLife(pipe)));
    const S_history = qualityBound(100 - 20 * Math.min(pipe.priorFailureCount, 5));
    const S_environment = Math.max(0, 100 - rossumPoints * 5);
    const CI = qualityBound(0.3 * S_corrosion +
        0.2 * S_structural +
        0.15 * S_pressure +
        0.1 * S_age +
        0.15 * S_history +
        0.1 * S_environment);
    const { tier, tierColor, action } = computeTier(CI);
    const tCritical = pipe.nominalWallThicknessMm / 3;
    const RUL_years = Math.max(0, (currentWallThickness - tCritical) / annualCorrosion);
    const beta = 2.0;
    const eta = weibullEta(ageYears || 0.1, CI, beta);
    const P10_years = Math.max(0, WeibullTime(eta, beta, 0.9) - ageYears);
    const P50_years = Math.max(0, WeibullTime(eta, beta, 0.5) - ageYears);
    const P90_years = Math.max(0, WeibullTime(eta, beta, 0.1) - ageYears);
    const forecastSeries = Array.from({ length: 31 }, (_, idx) => {
        const futureAge = ageYears + idx;
        const futurePitDepth = pittingDepth(futureAge, annualCorrosion);
        const futureWall = Math.max(1, pipe.nominalWallThicknessMm - futurePitDepth);
        const futureSigma = hoopStressMpa(pipe, futureWall);
        const futureS_corrosion = qualityBound(100 * (1 - futurePitDepth / pipe.nominalWallThicknessMm));
        const futureS_structural = qualityBound(100 * (1 - structuralDeflectionMm(pipe, futureWall) / allowableDeflection));
        const futureS_pressure = qualityBound(pressureScore(futureSigma, sigmaYield));
        const futureS_age = qualityBound(100 * survivalCurve(futureAge, expectedServiceLife(pipe)));
        const futureCI = qualityBound(0.3 * futureS_corrosion +
            0.2 * futureS_structural +
            0.15 * futureS_pressure +
            0.1 * futureS_age +
            0.15 * S_history +
            0.1 * S_environment);
        return { year: idx, condition: futureCI };
    });
    const summary = `This pipe is in ${tier} condition (${Math.round(CI)}/100).`;
    return {
        corrosionRateAnnualMm: annualCorrosion,
        rossumPoints,
        pitDepthMm: currentPitDepth,
        sigmaHoopMpa: sigmaHoop,
        sigmaYieldDeratedMpa: sigmaYield,
        deltaXmm: deltaX,
        S_corrosion,
        S_structural,
        S_pressure,
        S_age,
        S_history,
        S_environment,
        CI,
        tier,
        tierColor,
        RUL_years,
        P10_years,
        P50_years,
        P90_years,
        ageYears,
        summary: `${summary} ${action}.`,
        forecastSeries
    };
};
exports.calculateMetrics = calculateMetrics;
