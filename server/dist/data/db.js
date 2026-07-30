"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.addConditionEvent = exports.updatePipe = exports.addPipe = exports.getPipeById = exports.getAllPipes = void 0;
const seedData_1 = __importDefault(require("./seedData"));
let pipes = [...seedData_1.default];
const getAllPipes = () => pipes;
exports.getAllPipes = getAllPipes;
const getPipeById = (id) => pipes.find((pipe) => pipe.pipeNodeId === id);
exports.getPipeById = getPipeById;
const addPipe = (pipe) => {
    pipes = [...pipes, pipe];
    return pipe;
};
exports.addPipe = addPipe;
const updatePipe = (pipeNodeId, updated) => {
    const index = pipes.findIndex((pipe) => pipe.pipeNodeId === pipeNodeId);
    if (index < 0)
        return undefined;
    pipes[index] = { ...pipes[index], ...updated };
    return pipes[index];
};
exports.updatePipe = updatePipe;
const addConditionEvent = (pipeNodeId, event) => {
    const pipe = (0, exports.getPipeById)(pipeNodeId);
    if (!pipe)
        return undefined;
    pipe.conditionEvents = [...pipe.conditionEvents, event];
    return pipe;
};
exports.addConditionEvent = addConditionEvent;
