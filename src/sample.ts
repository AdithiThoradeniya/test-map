/**
 * A simple math utility for testing bun-test-gen
 */

export function add(a: number, b: number): number {
  return a + b;
}

export async function delayedMultiply(a: number, b: number): Promise<number> {
  return new Promise((resolve) => {
    setTimeout(() => resolve(a * b), 100);
  });
}

export class Calculator {
  private history: string[] = [];

  constructor(public name: string) {}

  public calculate(expression: string): number {
    try {
      // Very simple eval-like logic
      const result = eval(expression);
      this.history.push(`${expression} = ${result}`);
      return result;
    } catch (e) {
      throw new Error(`Invalid expression: ${expression}`);
    }
  }

  public getHistory(): string[] {
    return this.history;
  }
}
