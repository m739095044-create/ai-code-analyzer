import { useState } from "react";
import { trpc } from "@/lib/trpc";
import CodeEditor from "@/components/CodeEditor";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Loader2, AlertTriangle, CheckCircle2, XCircle, TrendingUp, Shield, Zap, Code2 } from "lucide-react";
import { toast } from "sonner";
import { Separator } from "@/components/ui/separator";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Streamdown } from "streamdown";

const SUPPORTED_LANGUAGES = [
  { value: "javascript", label: "JavaScript" },
  { value: "typescript", label: "TypeScript" },
  { value: "python", label: "Python" },
  { value: "java", label: "Java" },
  { value: "cpp", label: "C++" },
  { value: "go", label: "Go" },
  { value: "rust", label: "Rust" },
  { value: "php", label: "PHP" },
  { value: "csharp", label: "C#" },
  { value: "ruby", label: "Ruby" },
];

const SAMPLE_CODE: Record<string, string> = {
  javascript: `function calculateSum(arr) {
  let sum = 0;
  for (let i = 0; i < arr.length; i++) {
    sum += arr[i];
  }
  return sum;
}

// Usage
const numbers = [1, 2, 3, 4, 5];
console.log(calculateSum(numbers));`,
  python: `def calculate_sum(arr):
    total = 0
    for num in arr:
        total += num
    return total

# Usage
numbers = [1, 2, 3, 4, 5]
print(calculate_sum(numbers))`,
  typescript: `function calculateSum(arr: number[]): number {
  return arr.reduce((sum, num) => sum + num, 0);
}

// Usage
const numbers: number[] = [1, 2, 3, 4, 5];
console.log(calculateSum(numbers));`,
};

interface AnalysisResult {
  qualityScore: number;
  summary: string;
  securityIssues: Array<{
    type: string;
    severity: string;
    description: string;
    line?: number;
    recommendation: string;
  }>;
  performanceIssues: Array<{
    type: string;
    severity: string;
    description: string;
    line?: number;
    suggestion: string;
    impact: string;
  }>;
  qualityIssues: Array<{
    type: string;
    severity: string;
    description: string;
    line?: number;
    suggestion: string;
  }>;
  strengths: string[];
  recommendations: string[];
  complexity: {
    overall: string;
    details: string;
  };
}

export default function Analyze() {
  const [code, setCode] = useState(SAMPLE_CODE.javascript);
  const [language, setLanguage] = useState("javascript");
  const [title, setTitle] = useState("Sample Code Analysis");
  const [result, setResult] = useState<AnalysisResult | null>(null);

  const analyzeMutation = trpc.analysis.analyze.useMutation({
    onSuccess: (data) => {
      setResult(data);
      toast.success("Code analyzed successfully!");
    },
    onError: (error) => {
      toast.error(error.message || "Failed to analyze code");
    },
  });

  const handleAnalyze = () => {
    if (!code.trim()) {
      toast.error("Please enter some code to analyze");
      return;
    }
    if (!title.trim()) {
      toast.error("Please enter a title");
      return;
    }

    analyzeMutation.mutate({ code, language, title });
  };

  const handleLanguageChange = (newLang: string) => {
    setLanguage(newLang);
    if (SAMPLE_CODE[newLang]) {
      setCode(SAMPLE_CODE[newLang]);
    }
  };

  const getScoreColor = (score: number) => {
    if (score >= 80) return "text-green-600";
    if (score >= 60) return "text-yellow-600";
    return "text-red-600";
  };

  const getSeverityBadge = (severity: string) => {
    const variants: Record<string, "destructive" | "default" | "secondary" | "outline"> = {
      critical: "destructive",
      high: "destructive",
      medium: "default",
      low: "secondary",
    };
    return <Badge variant={variants[severity] || "outline"}>{severity}</Badge>;
  };

  return (
    <div className="container mx-auto py-8 space-y-6">
      <div>
        <h1 className="text-4xl font-bold tracking-tight">Code Analyzer</h1>
        <p className="text-muted-foreground mt-2">
          Analyze your code for quality, security, and performance issues using AI
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Input Section */}
        <div className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Code2 className="w-5 h-5" />
                Code Input
              </CardTitle>
              <CardDescription>Enter your code and configure analysis settings</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="title">Analysis Title</Label>
                <Input
                  id="title"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="e.g., User Authentication Function"
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="language">Programming Language</Label>
                <Select value={language} onValueChange={handleLanguageChange}>
                  <SelectTrigger id="language">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {SUPPORTED_LANGUAGES.map((lang) => (
                      <SelectItem key={lang.value} value={lang.value}>
                        {lang.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <Label>Code Editor</Label>
                <CodeEditor value={code} onChange={setCode} language={language} height="400px" />
              </div>

              <Button
                onClick={handleAnalyze}
                disabled={analyzeMutation.isPending}
                className="w-full"
                size="lg"
              >
                {analyzeMutation.isPending ? (
                  <>
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    Analyzing...
                  </>
                ) : (
                  <>
                    <Zap className="mr-2 h-4 w-4" />
                    Analyze Code
                  </>
                )}
              </Button>
            </CardContent>
          </Card>
        </div>

        {/* Results Section */}
        <div className="space-y-4">
          {result ? (
            <>
              {/* Quality Score */}
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center justify-between">
                    <span>Quality Score</span>
                    <span className={`text-4xl font-bold ${getScoreColor(result.qualityScore)}`}>
                      {result.qualityScore}/100
                    </span>
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="w-full bg-secondary rounded-full h-3">
                    <div
                      className={`h-3 rounded-full transition-all ${
                        result.qualityScore >= 80
                          ? "bg-green-600"
                          : result.qualityScore >= 60
                          ? "bg-yellow-600"
                          : "bg-red-600"
                      }`}
                      style={{ width: `${result.qualityScore}%` }}
                    />
                  </div>
                  <p className="text-sm text-muted-foreground mt-4">{result.summary}</p>
                </CardContent>
              </Card>

              {/* Complexity */}
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <TrendingUp className="w-5 h-5" />
                    Code Complexity
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <Badge variant="outline" className="mb-2">
                    {result.complexity.overall}
                  </Badge>
                  <p className="text-sm text-muted-foreground">{result.complexity.details}</p>
                </CardContent>
              </Card>

              {/* Security Issues */}
              {result.securityIssues.length > 0 && (
                <Card>
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                      <Shield className="w-5 h-5 text-red-600" />
                      Security Issues ({result.securityIssues.length})
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    {result.securityIssues.map((issue, idx) => (
                      <Alert key={idx} variant="destructive">
                        <AlertTriangle className="h-4 w-4" />
                        <AlertDescription>
                          <div className="space-y-2">
                            <div className="flex items-center gap-2">
                              <strong>{issue.type}</strong>
                              {getSeverityBadge(issue.severity)}
                              {issue.line && <Badge variant="outline">Line {issue.line}</Badge>}
                            </div>
                            <p className="text-sm">{issue.description}</p>
                            <Separator />
                            <p className="text-sm">
                              <strong>Recommendation:</strong> {issue.recommendation}
                            </p>
                          </div>
                        </AlertDescription>
                      </Alert>
                    ))}
                  </CardContent>
                </Card>
              )}

              {/* Performance Issues */}
              {result.performanceIssues.length > 0 && (
                <Card>
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                      <Zap className="w-5 h-5 text-yellow-600" />
                      Performance Issues ({result.performanceIssues.length})
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-3">
                    {result.performanceIssues.map((issue, idx) => (
                      <div key={idx} className="border rounded-lg p-3 space-y-2">
                        <div className="flex items-center gap-2">
                          <strong className="text-sm">{issue.type}</strong>
                          {getSeverityBadge(issue.severity)}
                          {issue.line && <Badge variant="outline">Line {issue.line}</Badge>}
                        </div>
                        <p className="text-sm text-muted-foreground">{issue.description}</p>
                        <p className="text-sm">
                          <strong>Impact:</strong> {issue.impact}
                        </p>
                        <p className="text-sm">
                          <strong>Suggestion:</strong> {issue.suggestion}
                        </p>
                      </div>
                    ))}
                  </CardContent>
                </Card>
              )}

              {/* Quality Issues */}
              {result.qualityIssues.length > 0 && (
                <Card>
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                      <Code2 className="w-5 h-5" />
                      Code Quality Issues ({result.qualityIssues.length})
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-3">
                    {result.qualityIssues.map((issue, idx) => (
                      <div key={idx} className="border rounded-lg p-3 space-y-2">
                        <div className="flex items-center gap-2">
                          <strong className="text-sm">{issue.type}</strong>
                          {getSeverityBadge(issue.severity)}
                          {issue.line && <Badge variant="outline">Line {issue.line}</Badge>}
                        </div>
                        <p className="text-sm text-muted-foreground">{issue.description}</p>
                        <p className="text-sm">
                          <strong>Suggestion:</strong> {issue.suggestion}
                        </p>
                      </div>
                    ))}
                  </CardContent>
                </Card>
              )}

              {/* Strengths */}
              {result.strengths.length > 0 && (
                <Card>
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                      <CheckCircle2 className="w-5 h-5 text-green-600" />
                      Strengths
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <ul className="space-y-2">
                      {result.strengths.map((strength, idx) => (
                        <li key={idx} className="flex items-start gap-2">
                          <CheckCircle2 className="w-4 h-4 text-green-600 mt-0.5 flex-shrink-0" />
                          <span className="text-sm">{strength}</span>
                        </li>
                      ))}
                    </ul>
                  </CardContent>
                </Card>
              )}

              {/* Recommendations */}
              {result.recommendations.length > 0 && (
                <Card>
                  <CardHeader>
                    <CardTitle>Recommendations</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <ul className="space-y-2">
                      {result.recommendations.map((rec, idx) => (
                        <li key={idx} className="flex items-start gap-2">
                          <TrendingUp className="w-4 h-4 text-blue-600 mt-0.5 flex-shrink-0" />
                          <span className="text-sm">{rec}</span>
                        </li>
                      ))}
                    </ul>
                  </CardContent>
                </Card>
              )}
            </>
          ) : (
            <Card>
              <CardContent className="py-12 text-center">
                <Code2 className="w-12 h-12 mx-auto text-muted-foreground mb-4" />
                <p className="text-muted-foreground">
                  Enter your code and click "Analyze Code" to get started
                </p>
              </CardContent>
            </Card>
          )}
        </div>
      </div>
    </div>
  );
}
