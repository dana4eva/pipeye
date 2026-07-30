import express from 'express';
import cors from 'cors';
import { json } from 'express';
import { getAllPipes, getPipeById, addPipe, updatePipe, addConditionEvent } from './data/db';
import { calculateMetrics } from './engine/conditionEngine';
import { PipeSegment, ConditionEvent } from './types';

const app = express();
app.use(cors());
app.use(json());

app.get('/api/pipes', (req, res) => {
  const list = getAllPipes().map((pipe) => ({ ...pipe, metrics: calculateMetrics(pipe) }));
  res.json(list);
});

app.get('/api/pipes/:id', (req, res) => {
  const pipe = getPipeById(req.params.id);
  if (!pipe) return res.status(404).json({ message: 'Pipe not found' });
  return res.json({ ...pipe, metrics: calculateMetrics(pipe) });
});

app.post('/api/pipes', (req, res) => {
  const pipe = req.body as PipeSegment;
  if (!pipe.pipeNodeId) {
    return res.status(400).json({ message: 'pipeNodeId is required' });
  }
  const created = addPipe({ ...pipe, conditionEvents: pipe.conditionEvents || [] });
  return res.status(201).json({ ...created, metrics: calculateMetrics(created) });
});

app.put('/api/pipes/:id', (req, res) => {
  const updated = updatePipe(req.params.id, req.body);
  if (!updated) return res.status(404).json({ message: 'Pipe not found' });
  return res.json({ ...updated, metrics: calculateMetrics(updated) });
});

app.post('/api/pipes/:id/events', (req, res) => {
  const event = req.body as ConditionEvent;
  const pipe = addConditionEvent(req.params.id, event);
  if (!pipe) return res.status(404).json({ message: 'Pipe not found' });
  const updated = updatePipe(req.params.id, pipe);
  if (!updated) return res.status(404).json({ message: 'Pipe not found after event' });
  return res.status(201).json({ ...updated, metrics: calculateMetrics(updated) });
});

app.get('/api/pipes/:id/forecast', (req, res) => {
  const pipe = getPipeById(req.params.id);
  if (!pipe) return res.status(404).json({ message: 'Pipe not found' });
  return res.json(calculateMetrics(pipe));
});

const port = process.env.PORT || 4000;
app.listen(port, () => console.log(`Pipeye server listening on ${port}`));
