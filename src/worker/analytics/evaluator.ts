export interface EvaluationResult {
  id: string;
  agentId: string;
  variant: "A" | "B";
  score: number;
  metrics: Record<string, number>;
  timestamp: string;
}

export interface AgentEvaluator {
  evaluate(agentId: string, input: string, output: string): Promise<EvaluationResult>;
  getResults(agentId: string): EvaluationResult[];
}

export class SimpleEvaluator implements AgentEvaluator {
  private results: EvaluationResult[] = [];

  async evaluate(agentId: string, _input: string, output: string): Promise<EvaluationResult> {
    // TODO: Implement real evaluation with Gemini as judge
    const result: EvaluationResult = {
      id: crypto.randomUUID(),
      agentId,
      variant: "A",
      score: output.length > 0 ? 1.0 : 0.0,
      metrics: { responseLength: output.length },
      timestamp: new Date().toISOString(),
    };
    this.results.push(result);
    return result;
  }

  getResults(agentId: string): EvaluationResult[] {
    return this.results.filter((r) => r.agentId === agentId);
  }
}

export class ABRunner {
  private evaluatorA: AgentEvaluator;
  private evaluatorB: AgentEvaluator;

  constructor(evaluatorA: AgentEvaluator, evaluatorB: AgentEvaluator) {
    this.evaluatorA = evaluatorA;
    this.evaluatorB = evaluatorB;
  }

  async run(agentId: string, input: string, outputA: string, outputB: string): Promise<{ a: EvaluationResult; b: EvaluationResult }> {
    const [a, b] = await Promise.all([
      this.evaluatorA.evaluate(agentId, input, outputA),
      this.evaluatorB.evaluate(agentId, input, outputB),
    ]);
    return { a: { ...a, variant: "A" }, b: { ...b, variant: "B" } };
  }
}
