"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = __importDefault(require("express"));
const cors_1 = __importDefault(require("cors"));
const express_2 = require("express");
const db_1 = require("./data/db");
const conditionEngine_1 = require("./engine/conditionEngine");
const app = (0, express_1.default)();
app.use((0, cors_1.default)());
app.use((0, express_2.json)());
app.get('/api/pipes', (req, res) => {
    const list = (0, db_1.getAllPipes)().map((pipe) => ({ ...pipe, metrics: (0, conditionEngine_1.calculateMetrics)(pipe) }));
    res.json(list);
});
app.get('/api/pipes/:id', (req, res) => {
    const pipe = (0, db_1.getPipeById)(req.params.id);
    if (!pipe)
        return res.status(404).json({ message: 'Pipe not found' });
    return res.json({ ...pipe, metrics: (0, conditionEngine_1.calculateMetrics)(pipe) });
});
app.post('/api/pipes', (req, res) => {
    const pipe = req.body;
    if (!pipe.pipeNodeId) {
        return res.status(400).json({ message: 'pipeNodeId is required' });
    }
    const created = (0, db_1.addPipe)({ ...pipe, conditionEvents: pipe.conditionEvents || [] });
    return res.status(201).json({ ...created, metrics: (0, conditionEngine_1.calculateMetrics)(created) });
});
app.put('/api/pipes/:id', (req, res) => {
    const updated = (0, db_1.updatePipe)(req.params.id, req.body);
    if (!updated)
        return res.status(404).json({ message: 'Pipe not found' });
    return res.json({ ...updated, metrics: (0, conditionEngine_1.calculateMetrics)(updated) });
});
app.post('/api/pipes/:id/events', (req, res) => {
    const event = req.body;
    const pipe = (0, db_1.addConditionEvent)(req.params.id, event);
    if (!pipe)
        return res.status(404).json({ message: 'Pipe not found' });
    const updated = (0, db_1.updatePipe)(req.params.id, pipe);
    if (!updated)
        return res.status(404).json({ message: 'Pipe not found after event' });
    return res.status(201).json({ ...updated, metrics: (0, conditionEngine_1.calculateMetrics)(updated) });
});
app.get('/api/pipes/:id/forecast', (req, res) => {
    const pipe = (0, db_1.getPipeById)(req.params.id);
    if (!pipe)
        return res.status(404).json({ message: 'Pipe not found' });
    return res.json((0, conditionEngine_1.calculateMetrics)(pipe));
});
const port = process.env.PORT || 4000;
app.listen(port, () => console.log(`Pipeye server listening on ${port}`));
