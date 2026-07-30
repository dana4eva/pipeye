import { useMemo, useState } from 'react';
import { PipeSegment, CalculatedMetrics, MaterialType, SoilType, SurfaceType, CPStatus } from '../types';

interface Props {
  pipes: PipeSegment[];
  metricsMap: Record<string, CalculatedMetrics>;
  selectedId: string | null;
  onSelect: (id: string) => void;
  onSave: (pipe: PipeSegment) => void;
}

const materialOptions: MaterialType[] = ['CAST_IRON', 'DUCTILE_IRON', 'STEEL', 'PVC', 'HDPE', 'ASBESTOS_CEMENT'];
const soilOptions: SoilType[] = ['clay', 'sandy loam', 'loess', 'floodplain silt'];
const surfaceOptions: SurfaceType[] = ['highway', 'arterial', 'residential', 'unpaved'];
const cpOptions: CPStatus[] = ['NONE', 'GALVANIC', 'IMPRESSED_CURRENT'];
const moistureOptions = ['poor drainage', 'fair', 'good'] as const;

const blankPipe: PipeSegment = {
  pipeNodeId: '',
  streetName: '',
  district: '',
  startCoordinate: { lat: 51.2300, lng: 51.3800 },
  endCoordinate: { lat: 51.2310, lng: 51.3820 },
  lengthMeters: 100,
  materialType: 'CAST_IRON',
  nominalDiameterMm: 300,
  nominalWallThicknessMm: 12,
  installationYear: 1975,
  jointType: 'Bell-and-spigot',
  liningType: 'None',
  liningConditionPct: 100,
  soilType: 'clay',
  soilResistivityOhmCm: 2000,
  soilPh: 7.0,
  redoxPotentialMv: 50,
  moistureClass: 'fair',
  groundwaterDepthM: 2,
  depthOfCoverM: 2,
  freezeThawCyclesPerYear: 55,
  beddingAngleDeg: 8,
  surfaceType: 'residential',
  roadsCrossingCount: 0,
  adt: 1000,
  heavyVehiclePct: 5,
  designAxleLoadKn: 90,
  operatingPressureKpa: 350,
  flowVelocityMs: 1.0,
  internalPh: 7.2,
  operatingTemperatureC: 6,
  cpStatus: 'NONE',
  instantOffPotentialMv: undefined,
  priorFailureCount: 0,
  lastInspectionDate: new Date().toISOString().slice(0, 10),
  repairs: [],
  conditionEvents: []
};

function PipeRegistry({ pipes, metricsMap, selectedId, onSelect, onSave }: Props) {
  const [search, setSearch] = useState('');
  const [filterDistrict, setFilterDistrict] = useState('');
  const [filterMaterial, setFilterMaterial] = useState('');
  const [filterTier, setFilterTier] = useState('');
  const [editPipe, setEditPipe] = useState<PipeSegment>(blankPipe);

  const districts = useMemo(() => Array.from(new Set(pipes.map((p) => p.district))), [pipes]);

  const filtered = useMemo(() => {
    return pipes.filter((pipe) => {
      const metrics = metricsMap[pipe.pipeNodeId];
      const searchMatch = [pipe.pipeNodeId, pipe.streetName, pipe.district].some((value) => value.toLowerCase().includes(search.toLowerCase()));
      const districtMatch = filterDistrict ? pipe.district === filterDistrict : true;
      const materialMatch = filterMaterial ? pipe.materialType === filterMaterial : true;
      const tierMatch = filterTier ? metrics?.tier === filterTier : true;
      return searchMatch && districtMatch && materialMatch && tierMatch;
    });
  }, [pipes, search, filterDistrict, filterMaterial, filterTier, metricsMap]);

  const handleField = <K extends keyof PipeSegment>(field: K, value: PipeSegment[K]) => {
    setEditPipe((current) => ({ ...current, [field]: value }));
  };

  const loadPipe = (pipe: PipeSegment) => {
    setEditPipe(pipe);
    onSelect(pipe.pipeNodeId);
  };

  const submitForm = (event: React.FormEvent) => {
    event.preventDefault();
    onSave(editPipe);
  };

  return (
    <div className="registry-card">
      <div className="registry-header">
        <h2>Pipe Registry</h2>
        <p>Browse Uralsk pipe segments and edit records in a single data-entry page.</p>
      </div>
      <div className="registry-controls">
        <input placeholder="Search by id, street, district" value={search} onChange={(e) => setSearch(e.target.value)} />
        <select value={filterDistrict} onChange={(e) => setFilterDistrict(e.target.value)}>
          <option value="">All districts</option>
          {districts.map((district) => (<option key={district} value={district}>{district}</option>))}
        </select>
        <select value={filterMaterial} onChange={(e) => setFilterMaterial(e.target.value)}>
          <option value="">All materials</option>
          {materialOptions.map((material) => (<option key={material} value={material}>{material}</option>))}
        </select>
        <select value={filterTier} onChange={(e) => setFilterTier(e.target.value)}>
          <option value="">All tiers</option>
          <option value="Excellent">Excellent</option>
          <option value="Good">Good</option>
          <option value="Fair">Fair</option>
          <option value="Poor">Poor</option>
          <option value="Critical">Critical</option>
        </select>
      </div>
      <div className="registry-list">
        <div className="registry-row header">
          <span>ID</span><span>Street</span><span>District</span><span>Material</span><span>CI</span><span>Tier</span>
        </div>
        {filtered.map((pipe) => {
          const metrics = metricsMap[pipe.pipeNodeId];
          return (
            <button key={pipe.pipeNodeId} className={`registry-row ${selectedId === pipe.pipeNodeId ? 'selected' : ''}`} onClick={() => loadPipe(pipe)}>
              <span>{pipe.pipeNodeId}</span>
              <span>{pipe.streetName}</span>
              <span>{pipe.district}</span>
              <span>{pipe.materialType}</span>
              <span>{metrics ? Math.round(metrics.CI) : '-'}</span>
              <span>{metrics?.tier || '-'}</span>
            </button>
          );
        })}
      </div>
      <form className="pipe-form" onSubmit={submitForm}>
        <div className="form-section">
          <h3>Physical / Material</h3>
          <div className="form-grid">
            <label>
              Pipe ID
              <input value={editPipe.pipeNodeId} onChange={(e) => handleField('pipeNodeId', e.target.value)} required />
              <small>Unique identifier for the pipe segment.</small>
            </label>
            <label>
              Street name
              <input value={editPipe.streetName} onChange={(e) => handleField('streetName', e.target.value)} required />
              <small>Main street or corridor served by the segment.</small>
            </label>
            <label>
              District
              <input value={editPipe.district} onChange={(e) => handleField('district', e.target.value)} required />
              <small>Neighborhood or administrative district.</small>
            </label>
            <label>
              Material
              <select value={editPipe.materialType} onChange={(e) => handleField('materialType', e.target.value as MaterialType)}>
                {materialOptions.map((option) => (<option key={option} value={option}>{option}</option>))}
              </select>
              <small>Pipe material determines service life and corrosion behavior.</small>
            </label>
            <label>
              Diameter (mm)
              <input type="number" value={editPipe.nominalDiameterMm} onChange={(e) => handleField('nominalDiameterMm', Number(e.target.value))} min={50} />
              <small>Nominal internal diameter of the segment.</small>
            </label>
            <label>
              Wall thickness (mm)
              <input type="number" value={editPipe.nominalWallThicknessMm} onChange={(e) => handleField('nominalWallThicknessMm', Number(e.target.value))} min={4} />
              <small>Used to compute hoop stress and remaining thickness after corrosion.</small>
            </label>
            <label>
              Installation year
              <input type="number" value={editPipe.installationYear} onChange={(e) => handleField('installationYear', Number(e.target.value))} min={1950} max={new Date().getFullYear()} />
              <small>Service age influences the age deterioration score.</small>
            </label>
            <label>
              Joint type
              <input value={editPipe.jointType} onChange={(e) => handleField('jointType', e.target.value)} />
              <small>Type of pipe joint or connection.</small>
            </label>
            <label>
              Lining type
              <input value={editPipe.liningType} onChange={(e) => handleField('liningType', e.target.value)} />
              <small>Interior lining protects against corrosion and abrasion.</small>
            </label>
            <label>
              Lining condition (%)
              <input type="number" value={editPipe.liningConditionPct} onChange={(e) => handleField('liningConditionPct', Number(e.target.value))} min={0} max={100} />
              <small>Condition of internal lining material.</small>
            </label>
          </div>
        </div>
        <div className="form-section">
          <h3>Geotechnical / Environmental</h3>
          <div className="form-grid">
            <label>
              Soil type
              <select value={editPipe.soilType} onChange={(e) => handleField('soilType', e.target.value as SoilType)}>
                {soilOptions.map((option) => (<option key={option} value={option}>{option}</option>))}
              </select>
              <small>Soil conditions determine corrosion and structural loading.</small>
            </label>
            <label>
              Soil resistivity (Ω·cm)
              <input type="number" value={editPipe.soilResistivityOhmCm} onChange={(e) => handleField('soilResistivityOhmCm', Number(e.target.value))} min={500} />
              <small>Lower resistivity accelerates corrosion.</small>
            </label>
            <label>
              Soil pH
              <input type="number" step="0.1" value={editPipe.soilPh} onChange={(e) => handleField('soilPh', Number(e.target.value))} min={3} max={10} />
              <small>Acidic or alkaline soils influence corrosion rate.</small>
            </label>
            <label>
              Redox potential (mV)
              <input type="number" value={editPipe.redoxPotentialMv} onChange={(e) => handleField('redoxPotentialMv', Number(e.target.value))} />
              <small>Low redox indicates more corrosive anaerobic soils.</small>
            </label>
            <label>
              Moisture class
              <select value={editPipe.moistureClass} onChange={(e) => handleField('moistureClass', e.target.value as PipeSegment['moistureClass'])}>
                {moistureOptions.map((option) => (<option key={option} value={option}>{option}</option>))}
              </select>
              <small>Poor drainage increases corrosion and deterioration.</small>
            </label>
            <label>
              Groundwater depth (m)
              <input type="number" step="0.1" value={editPipe.groundwaterDepthM} onChange={(e) => handleField('groundwaterDepthM', Number(e.target.value))} />
              <small>Shallow groundwater keeps soils wetter around the pipe.</small>
            </label>
            <label>
              Depth of cover (m)
              <input type="number" step="0.1" value={editPipe.depthOfCoverM} onChange={(e) => handleField('depthOfCoverM', Number(e.target.value))} />
              <small>Cover depth affects live load and freeze protection.</small>
            </label>
            <label>
              Freeze/thaw cycles per year
              <input type="number" value={editPipe.freezeThawCyclesPerYear} onChange={(e) => handleField('freezeThawCyclesPerYear', Number(e.target.value))} min={0} />
              <small>Seasonal stress from frost-heave cycles.</small>
            </label>
            <label>
              Bedding angle (deg)
              <input type="number" value={editPipe.beddingAngleDeg} onChange={(e) => handleField('beddingAngleDeg', Number(e.target.value))} min={0} max={90} />
              <small>Bedding geometry affects deflection behavior.</small>
            </label>
          </div>
        </div>
        <div className="form-section">
          <h3>Traffic / Operational</h3>
          <div className="form-grid">
            <label>
              Surface type
              <select value={editPipe.surfaceType} onChange={(e) => handleField('surfaceType', e.target.value as SurfaceType)}>
                {surfaceOptions.map((option) => (<option key={option} value={option}>{option}</option>))}
              </select>
              <small>Road type above the pipe influences traffic loading.</small>
            </label>
            <label>
              Roads crossing count
              <input type="number" value={editPipe.roadsCrossingCount} onChange={(e) => handleField('roadsCrossingCount', Number(e.target.value))} min={0} max={4} />
              <small>Number of overlaying road crossings.</small>
            </label>
            <label>
              ADT
              <input type="number" value={editPipe.adt} onChange={(e) => handleField('adt', Number(e.target.value))} min={0} />
              <small>Average daily traffic over the pipe location.</small>
            </label>
            <label>
              Heavy vehicle %
              <input type="number" value={editPipe.heavyVehiclePct} onChange={(e) => handleField('heavyVehiclePct', Number(e.target.value))} min={0} max={100} />
              <small>Percentage of heavy axles that increase load.</small>
            </label>
            <label>
              Design axle load (kN)
              <input type="number" value={editPipe.designAxleLoadKn} onChange={(e) => handleField('designAxleLoadKn', Number(e.target.value))} min={20} />
              <small>Design load used for live load calculations.</small>
            </label>
            <label>
              Operating pressure (kPa)
              <input type="number" value={editPipe.operatingPressureKpa} onChange={(e) => handleField('operatingPressureKpa', Number(e.target.value))} min={100} />
              <small>Pressure inside the pipe for hoop stress analysis.</small>
            </label>
            <label>
              Flow velocity (m/s)
              <input type="number" step="0.1" value={editPipe.flowVelocityMs} onChange={(e) => handleField('flowVelocityMs', Number(e.target.value))} />
              <small>Internal flow velocity affects erosion and hydraulic stress.</small>
            </label>
          </div>
        </div>
        <div className="form-section">
          <h3>Flow / Internal</h3>
          <div className="form-grid">
            <label>
              Internal pH
              <input type="number" step="0.1" value={editPipe.internalPh} onChange={(e) => handleField('internalPh', Number(e.target.value))} />
              <small>Water chemistry inside the pipe can influence corrosion.</small>
            </label>
            <label>
              Operating temperature (°C)
              <input type="number" value={editPipe.operatingTemperatureC} onChange={(e) => handleField('operatingTemperatureC', Number(e.target.value))} />
              <small>Temperature influences material stress and aging.</small>
            </label>
            <label>
              Cathodic protection
              <select value={editPipe.cpStatus} onChange={(e) => handleField('cpStatus', e.target.value as CPStatus)}>
                {cpOptions.map((option) => (<option key={option} value={option}>{option}</option>))}
              </select>
              <small>Active CP suppresses corrosion when functioning correctly.</small>
            </label>
            <label>
              Instant-off potential (mV)
              <input type="number" value={editPipe.instantOffPotentialMv ?? ''} onChange={(e) => handleField('instantOffPotentialMv', e.target.value ? Number(e.target.value) : undefined)} />
              <small>Measured CP potential for performance evaluation.</small>
            </label>
          </div>
        </div>
        <div className="form-section">
          <h3>History / Inspection</h3>
          <div className="form-grid">
            <label>
              Prior failure count
              <input type="number" value={editPipe.priorFailureCount} onChange={(e) => handleField('priorFailureCount', Number(e.target.value))} min={0} />
              <small>Past failures reduce the history score.</small>
            </label>
            <label>
              Last inspection date
              <input type="date" value={editPipe.lastInspectionDate} onChange={(e) => handleField('lastInspectionDate', e.target.value)} />
              <small>Most recent inspection or maintenance check.</small>
            </label>
            <label>
              Start latitude
              <input type="number" step="0.0001" value={editPipe.startCoordinate.lat} onChange={(e) => handleField('startCoordinate', { ...editPipe.startCoordinate, lat: Number(e.target.value) })} />
              <small>Latitude of the segment start point.</small>
            </label>
            <label>
              Start longitude
              <input type="number" step="0.0001" value={editPipe.startCoordinate.lng} onChange={(e) => handleField('startCoordinate', { ...editPipe.startCoordinate, lng: Number(e.target.value) })} />
              <small>Longitude of the segment start point.</small>
            </label>
            <label>
              End latitude
              <input type="number" step="0.0001" value={editPipe.endCoordinate.lat} onChange={(e) => handleField('endCoordinate', { ...editPipe.endCoordinate, lat: Number(e.target.value) })} />
              <small>Latitude of the segment end point.</small>
            </label>
            <label>
              End longitude
              <input type="number" step="0.0001" value={editPipe.endCoordinate.lng} onChange={(e) => handleField('endCoordinate', { ...editPipe.endCoordinate, lng: Number(e.target.value) })} />
              <small>Longitude of the segment end point.</small>
            </label>
            <label>
              Length (m)
              <input type="number" value={editPipe.lengthMeters} onChange={(e) => handleField('lengthMeters', Number(e.target.value))} min={10} />
              <small>Pipe segment length for inventory and mapping.</small>
            </label>
          </div>
        </div>
        <button type="submit" className="save-button">Save pipe record</button>
      </form>
    </div>
  );
}

export default PipeRegistry;
