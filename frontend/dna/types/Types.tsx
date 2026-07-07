export type MethodTypes = "local" | "global";

export type DatasetSpecification = {
  datasetName: string;
  maxNumOfData: number;
  firstNCharacters: number;
};

export type AlgoSpecification = {
  maxNeighbors: number;
  minScoreThreshold: number;
  matchScore: number;
  mismatchScore: number;
  indelScore: number;
};

export type CalculateRequest = {
  inputSequence: string;
  datasetSpecification: DatasetSpecification;
  algoSpecification: AlgoSpecification;
};

export type CalculateResponse = {
  executionTime: number;
  querySequence: string;
  results: Result[];
};

export type Result = {
  targetSequence: string;
  alignment: Alignment;
};

export type Alignment = {
  query: string;
  target: string;
  mismatchIndexes: number[];
  score: number;
};

export type DatasetResponse = { name: string; content: string };
