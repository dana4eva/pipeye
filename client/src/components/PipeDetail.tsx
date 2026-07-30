import { useEffect, useMemo, useState } from 'react';
import { MapContainer, TileLayer, Polyline, Popup } from 'react-leaflet';
import { LineChart, Line, XAxis, YAxis, Tooltip, ResponsiveContainer, BarChart, Bar, Cell } from 'recharts';
import { PipeSegment, CalculatedMetrics, ConditionEvent, EventType } from '../types';
import 'leaflet/dist/leaflet.css';

interface Props {
  pipe: PipeSegment;
  metrics: CalculatedMetrics;
  onEvent: (pipeId: string, event: ConditionEvent) => void;
}

const eventTypes: EventType[] = [
  'Flood',
  'Soil pH Change',
  'New Road Construction',
  'New Inspection Reading',
  'Repair Performed',
  'Pressure Surge/Water Hammer Event',
  'Cathodic Protection Change',
  'Other'
];

const tierRecommendations: Record<string, string> = {
  Excellent: 'Routine inspection every 5–10 yrs',
  Good: 'Inspect every 3–5 yrs, monitor CP',
  Fair: 'Inspect every 1–2 yrs, evaluate CP retrofit, lining',
  Poor: 'Spot repair or CIPP lining, plan replacement in 2–5 yrs',
  Critical: 'Immediate isolation/pressure reduction, emergency replacement'
};

function PipeDetail({ pipe, metrics, onEvent }: Props) {
  const [selectedEventType, setSelectedEventType] = useState<EventType>('Flood');
  const [details, setDetails] = useState<Record<string, string | number>>({});

  useEffect(() => {
    setDetails({});
    setSelectedEventType('Flood');
  }, [pipe.pipeNodeId]);

  const pipeCoordinates = useMemo(() => [pipe.startCoordinate, pipe.endCoordinate].map((coord) => [coord.lat, coord.lng] as [number, number]), [pipe]);
  const conditionValues = useMemo(() => [
    { name: 'Corrosion', value: metrics.S_corrosion },
    { name: 'Structural', value: metrics.S_structural },
    { name: 'Pressure', value: metrics.S_pressure },
    { name: 'Age', value: metrics.S_age },
    { name: 'History', value: metrics.S_history },
    { name: 'Environment', value: metrics.S_environment }
  ], [metrics]);

  const handleSubmit = (event: React.FormEvent) => {
    event.preventDefault();
    const newEvent: ConditionEvent = {
      id: `${pipe.pipeNodeId}-${Date.now()}`,
      eventDate: new Date().toISOString().slice(0, 10),
      eventType: selectedEventType,
      details
    };
    onEvent(pipe.pipeNodeId, newEvent);
  };

  const renderEventFields = () => {
    switch (selectedEventType) {
      case 'Flood':
        return (
          <>
            <label>
              Duration (days)
              <input type="number" value={details.durationDays ?? ''} onChange={(e) => setDetails({ ...details, durationDays: Number(e.target.value) })} />
            </label>
            <label>
              Water level (m)
              <input type="number" step="0.1" value={details.waterLevel ?? ''} onChange={(e) => setDetails({ ...details, waterLevel: Number(e.target.value) })} />
            </label>
            <label>
              Groundwater table changed
              <select value={details.groundwaterChanged ?? 'no'} onChange={(e) => setDetails({ ...details, groundwaterChanged: e.target.value })}>
                <option value="no">No</option>
                <option value="yes">Yes</option>
              </select>
            </label>
          </>
        );
      case 'Soil pH Change':
        return (
          <label>
            New measured pH
            <input type="number" step="0.1" value={details.newPh ?? ''} onChange={(e) => setDetails({ ...details, newPh: Number(e.target.value) })} />
          </label>
        );
      case 'New Road Construction':
        return (
          <>
            <label>
              New surface type
              <select value={details.newSurfaceType ?? 'residential'} onChange={(e) => setDetails({ ...details, newSurfaceType: e.target.value })}>
                <option value="highway">highway</option>
                <option value="arterial">arterial</option>
                <option value="residential">residential</option>
                <option value="unpaved">unpaved</option>
              </select>
            </label>
            <label>
              New ADT
              <input type="number" value={details.newAdt ?? ''} onChange={(e) => setDetails({ ...details, newAdt: Number(e.target.value) })} />
            </label>
            <label>
              New heavy vehicle %
              <input type="number" value={details.newHeavyVehiclePct ?? ''} onChange={(e) => setDetails({ ...details, newHeavyVehiclePct: Number(e.target.value) })} />
            </label>
            <label>
              New depth of cover (m)
              <input type="number" step="0.1" value={details.newDepthOfCover ?? ''} onChange={(e) => setDetails({ ...details, newDepthOfCover: Number(e.target.value) })} />
            </label>
          </>
        );
      case 'New Inspection Reading':
        return (
          <>
            <label>
              Wall loss (mm)
              <input type="number" step="0.1" value={details.wallLoss ?? ''} onChange={(e) => setDetails({ ...details, wallLoss: Number(e.target.value) })} />
            </label>
            <label>
              Deflection (%)
              <input type="number" step="0.1" value={details.deflection ?? ''} onChange={(e) => setDetails({ ...details, deflection: Number(e.target.value) })} />
            </label>
            <label>
              Method
              <select value={details.method ?? 'visual'} onChange={(e) => setDetails({ ...details, method: e.target.value })}>
                <option value="CCTV">CCTV</option>
                <option value="ultrasonic">Ultrasonic</option>
                <option value="visual">Visual</option>
              </select>
            </label>
          </>
        );
      case 'Repair Performed':
        return (
          <>
            <label>
              Repair type
              <input value={details.repairType ?? ''} onChange={(e) => setDetails({ ...details, repairType: e.target.value })} />
            </label>
            <label>
              Location along pipe (m)
              <input type="number" value={details.locationMeters ?? ''} onChange={(e) => setDetails({ ...details, locationMeters: Number(e.target.value) })} />
            </label>
          </>
        );
      case 'Cathodic Protection Change':
        return (
          <>
            <label>
              New CP status
              <select value={details.newCpStatus ?? 'NONE'} onChange={(e) => setDetails({ ...details, newCpStatus: e.target.value })}>
                <option value="NONE">NONE</option>
                <option value="GALVANIC">GALVANIC</option>
                <option value="IMPRESSED_CURRENT">IMPRESSED_CURRENT</option>
              </select>
            </label>
            <label>
              Instant-off potential (mV)
              <input type="number" value={details.newInstantOffPotential ?? ''} onChange={(e) => setDetails({ ...details, newInstantOffPotential: Number(e.target.value) })} />
            </label>
          </>
        );
      default:
        return (
          <label>
            Details
            <input value={details.notes ?? ''} onChange={(e) => setDetails({ ...details, notes: e.target.value })} />
          </label>
        );
    }
  };

  return (
    <div className="detail-card">
      <div className="detail-top">
        <div className="map-section">
          <MapContainer center={pipeCoordinates[0]} zoom={14} scrollWheelZoom={false} className="pipe-map">
            <TileLayer url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png" />
            <Polyline positions={pipeCoordinates} color={metrics.tierColor}>
              <Popup>
                <div>
                  <strong>{pipe.pipeNodeId}</strong>
                  <p>{pipe.streetName} / {pipe.district}</p>
                  <p>Material: {pipe.materialType}</p>
                  <p>Age: {metrics.ageYears} yrs</p>
                  <p>CI: {Math.round(metrics.CI)} / {metrics.tier}</p>
                </div>
              </Popup>
            </Polyline>
          </MapContainer>
        </div>
        <div className="event-section">
          <h3>Update Condition</h3>
          <form onSubmit={handleSubmit} className="event-form">
            <label>
              Event type
              <select value={selectedEventType} onChange={(e) => setSelectedEventType(e.target.value as EventType)}>
                {eventTypes.map((eventType) => (<option key={eventType} value={eventType}>{eventType}</option>))}
              </select>
            </label>
            {renderEventFields()}
            <button type="submit">Log event and recalculate</button>
          </form>
        </div>
      </div>
      <div className="forecast-section">
        <div className="forecast-summary">
          <h3>Condition Forecast</h3>
          <div className="condition-card" style={{ borderColor: metrics.tierColor }}>
            <div>
              <span>Condition index</span>
              <strong>{Math.round(metrics.CI)}</strong>
            </div>
            <div className="tier-badge" style={{ backgroundColor: metrics.tierColor }}>{metrics.tier}</div>
            <div>
              <span>RUL estimate</span>
              <strong>{metrics.RUL_years.toFixed(1)} yrs</strong>
            </div>
            <div>
              <span>P10 / P50 / P90</span>
              <strong>{metrics.P10_years.toFixed(1)} / {metrics.P50_years.toFixed(1)} / {metrics.P90_years.toFixed(1)} yrs</strong>
            </div>
          </div>
          <p className="summary-text">{metrics.summary}</p>
          <div className="recommendation">
            <strong>Recommended action:</strong> {tierRecommendations[metrics.tier]}
          </div>
        </div>
        <div className="forecast-charts">
          <div className="chart-card">
            <h4>Distress sub-scores</h4>
            <ResponsiveContainer width="100%" height={220}>
              <BarChart data={conditionValues} layout="vertical" margin={{ top: 10, right: 10, left: 0, bottom: 0 }}>
                <XAxis type="number" domain={[0, 100]} hide />
                <YAxis type="category" dataKey="name" width={100} />
                <Tooltip formatter={(value: number) => `${Math.round(value)} / 100`} />
                <Bar dataKey="value">
                  {conditionValues.map((entry) => (
                    <Cell key={entry.name} fill={entry.value > 60 ? '#27ae60' : entry.value > 40 ? '#f1c40f' : entry.value > 20 ? '#e67e22' : '#c0392b'} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
          <div className="chart-card">
            <h4>30-year condition projection</h4>
            <ResponsiveContainer width="100%" height={240}>
              <LineChart data={metrics.forecastSeries}> 
                <XAxis dataKey="year" tickFormatter={(value) => value === 0 ? 'Now' : `+${value}`} />
                <YAxis domain={[0, 100]} />
                <Tooltip formatter={(value: number) => `${value.toFixed(1)}/100`} />
                <Line type="monotone" dataKey="condition" stroke={metrics.tierColor} strokeWidth={3} dot={false} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>
      <div className="history-log">
        <h4>Condition events</h4>
        {pipe.conditionEvents.length === 0 ? (
          <p>No logged events yet.</p>
        ) : (
          <div className="history-list">
            {pipe.conditionEvents.map((event) => (
              <div key={event.id} className="history-item">
                <strong>{event.eventDate}</strong>
                <span>{event.eventType}</span>
                <pre>{JSON.stringify(event.details, null, 2)}</pre>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

export default PipeDetail;
