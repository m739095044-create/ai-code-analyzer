import { invokeLLM } from "./_core/llm";

export interface CodeAnalysisRequest {
  code: string;
  language: string;
  title?: string;
}

export interface SecurityIssue {
  type: string;
  severity: "critical" | "high" | "medium" | "low";
  description: string;
  line?: number;
  recommendation: string;
}

export interface PerformanceIssue {
  type: string;
  severity: "high" | "medium" | "low";
  description: string;
  line?: number;
  suggestion: string;
  impact: string;
}

export interface CodeQualityIssue {
  type: string;
  severity: "high" | "medium" | "low";
  description: string;
  line?: number;
  suggestion: string;
}

export interface CodeAnalysisResult {
  qualityScore: number;
  summary: string;
  securityIssues: SecurityIssue[];
  performanceIssues: PerformanceIssue[];
  qualityIssues: CodeQualityIssue[];
  strengths: string[];
  recommendations: string[];
  complexity: {
    overall: "low" | "medium" | "high" | "very high";
    details: string;
  };
}

const ANALYSIS_SYSTEM_PROMPT = `You are an expert code reviewer and security analyst. Analyze the provided code thoroughly and return a comprehensive analysis in JSON format.

Your analysis should include:
1. Quality Score (0-100): Overall code quality assessment
2. Summary: Brief overview of the code's purpose and quality
3. Security Issues: Identify vulnerabilities like SQL injection, XSS, insecure dependencies, etc.
4. Performance Issues: Detect inefficiencies, memory leaks, unnecessary computations, etc.
5. Code Quality Issues: Check for readability, maintainability, best practices, naming conventions, etc.
6. Strengths: Positive aspects of the code
7. Recommendations: Actionable suggestions for improvement
8. Complexity: Assess code complexity

Be thorough, specific, and provide line numbers when possible. Focus on practical, actionable feedback.`;

export async function analyzeCode(request: CodeAnalysisRequest): Promise<CodeAnalysisResult> {
  const { code, language } = request;

  try {
    const response = await invokeLLM({
      messages: [
        { role: "system", content: ANALYSIS_SYSTEM_PROMPT },
        {
          role: "user",
          content: `Analyze this ${language} code:\n\n\`\`\`${language}\n${code}\n\`\`\`\n\nProvide a comprehensive analysis in JSON format.`,
        },
      ],
      response_format: {
        type: "json_schema",
        json_schema: {
          name: "code_analysis",
          strict: true,
          schema: {
            type: "object",
            properties: {
              qualityScore: {
                type: "integer",
                description: "Overall code quality score from 0 to 100",
              },
              summary: {
                type: "string",
                description: "Brief summary of the code analysis",
              },
              securityIssues: {
                type: "array",
                items: {
                  type: "object",
                  properties: {
                    type: { type: "string" },
                    severity: { type: "string", enum: ["critical", "high", "medium", "low"] },
                    description: { type: "string" },
                    line: { type: "integer" },
                    recommendation: { type: "string" },
                  },
                  required: ["type", "severity", "description", "recommendation"],
                  additionalProperties: false,
                },
              },
              performanceIssues: {
                type: "array",
                items: {
                  type: "object",
                  properties: {
                    type: { type: "string" },
                    severity: { type: "string", enum: ["high", "medium", "low"] },
                    description: { type: "string" },
                    line: { type: "integer" },
                    suggestion: { type: "string" },
                    impact: { type: "string" },
                  },
                  required: ["type", "severity", "description", "suggestion", "impact"],
                  additionalProperties: false,
                },
              },
              qualityIssues: {
                type: "array",
                items: {
                  type: "object",
                  properties: {
                    type: { type: "string" },
                    severity: { type: "string", enum: ["high", "medium", "low"] },
                    description: { type: "string" },
                    line: { type: "integer" },
                    suggestion: { type: "string" },
                  },
                  required: ["type", "severity", "description", "suggestion"],
                  additionalProperties: false,
                },
              },
              strengths: {
                type: "array",
                items: { type: "string" },
              },
              recommendations: {
                type: "array",
                items: { type: "string" },
              },
              complexity: {
                type: "object",
                properties: {
                  overall: { type: "string", enum: ["low", "medium", "high", "very high"] },
                  details: { type: "string" },
                },
                required: ["overall", "details"],
                additionalProperties: false,
              },
            },
            required: [
              "qualityScore",
              "summary",
              "securityIssues",
              "performanceIssues",
              "qualityIssues",
              "strengths",
              "recommendations",
              "complexity",
            ],
            additionalProperties: false,
          },
        },
      },
    });

    const content = response.choices[0]?.message?.content;
    if (!content) {
      throw new Error("No response from LLM");
    }

    const contentStr = typeof content === 'string' ? content : JSON.stringify(content);
    const result: CodeAnalysisResult = JSON.parse(contentStr);
    
    // Validate quality score is within bounds
    result.qualityScore = Math.max(0, Math.min(100, result.qualityScore));

    return result;
  } catch (error) {
    console.error("Error analyzing code:", error);
    throw new Error("Failed to analyze code. Please try again.");
  }
}

export function calculateIssueCounts(result: CodeAnalysisResult) {
  return {
    issuesCount: result.securityIssues.length + result.performanceIssues.length + result.qualityIssues.length,
    securityIssuesCount: result.securityIssues.length,
    performanceIssuesCount: result.performanceIssues.length,
  };
}
