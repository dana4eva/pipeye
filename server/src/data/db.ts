import seedPipes from './seedData';
import { PipeSegment, ConditionEvent } from '../types';

let pipes: PipeSegment[] = [...seedPipes];

export const getAllPipes = (): PipeSegment[] => pipes;
export const getPipeById = (id: string): PipeSegment | undefined => pipes.find((pipe) => pipe.pipeNodeId === id);
export const addPipe = (pipe: PipeSegment): PipeSegment => {
  pipes = [...pipes, pipe];
  return pipe;
};
export const updatePipe = (pipeNodeId: string, updated: Partial<PipeSegment>): PipeSegment | undefined => {
  const index = pipes.findIndex((pipe) => pipe.pipeNodeId === pipeNodeId);
  if (index < 0) return undefined;
  pipes[index] = { ...pipes[index], ...updated };
  return pipes[index];
};
export const addConditionEvent = (pipeNodeId: string, event: ConditionEvent): PipeSegment | undefined => {
  const pipe = getPipeById(pipeNodeId);
  if (!pipe) return undefined;
  pipe.conditionEvents = [...pipe.conditionEvents, event];
  return pipe;
};
