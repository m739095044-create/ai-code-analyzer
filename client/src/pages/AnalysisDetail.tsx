import { useRoute, useLocation } from "wouter";
import { trpc } from "@/lib/trpc";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Loader2, ArrowLeft, Download, Shield, Zap, Code2, CheckCircle2, TrendingUp, AlertTriangle } from "lucide-react";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Separator } from "@/components/ui/separator";
import CodeEditor from "@/components/CodeEditor";
import { toast } from "sonner";

export default function AnalysisDetail() {
  const [, params] = useRoute("/analysis/:id");
  const [, setLocation] = useLocation();
  const id = params?.id ? parseInt(params.id) : 0;

  const { data: analysis, isLoading } = trpc.analysis.get.useQuery(
    { id },
    { enabled: id > 0 }
  );

  const handleExportMarkdown = () => {
    if (!analysis) return;

    const result = analysis.analysisResult;
    let markdown = `# Code Analysis Report: ${analysis.title}\n\n`;
    markdown += `**Language:** ${analysis.language}\n`;
    markdown += `**Date:** ${new Date(analysis.createdAt).toLocaleString()}\n`;
    markdown += `**Quality Score:** ${result.qualityScore}/100\n\n`;
    markdown += `## Summary\n\n${result.summary}\n\n`;
    markdown += `## Complexity\n\n**Level:** ${result.complexity.overall}\n\n${result.complexity.details}\n\n`;

    if (result.securityIssues.length > 0) {
      markdown += `## Security Issues (${result.securityIssues.length})\n\n`;
      result.securityIssues.forEach((issue: any, idx: number) => {
        markdown += `### ${idx + 1}. ${issue.type} [${issue.severity}]\n\n`;
        markdown += `${issue.description}\n\n`;
        markdown += `**Recommendation:** ${issue.recommendation}\n\n`;
      });
    }

    if (result.performanceIssues.length > 0) {
      markdown += `## Performance Issues (${result.performanceIssues.length})\n\n`;
      result.performanceIssues.forEach((issue: any, idx: number) => {
        markdown += `### ${idx + 1}. ${issue.type} [${issue.severity}]\n\n`;
        markdown += `${issue.description}\n\n`;
        markdown += `**Impact:** ${issue.impact}\n\n`;
        markdown += `**Suggestion:** ${issue.suggestion}\n\n`;
      });
    }

    if (result.qualityIssues.length > 0) {
      markdown += `## Code Quality Issues (${result.qualityIssues.length})\n\n`;
      result.qualityIssues.forEach((issue: any, idx: number) => {
        markdown += `### ${idx + 1}. ${issue.type} [${issue.severity}]\n\n`;
        markdown += `${issue.description}\n\n`;
        markdown += `**Suggestion:** ${issue.suggestion}\n\n`;
      });
    }

    if (result.strengths.length > 0) {
      markdown += `## Strengths\n\n`;
      result.strengths.forEach((strength: string) => {
        markdown += `- ${strength}\n`;
      });
      markdown += `\n`;
    }

    if (result.recommendations.length > 0) {
      markdown += `## Recommendations\n\n`;
      result.recommendations.forEach((rec: string) => {
        markdown += `- ${rec}\n`;
      });
    }

    markdown += `\n## Code\n\n\`\`\`${analysis.language}\n${analysis.code}\n\`\`\`\n`;

    const blob = new Blob([markdown], { type: "text/markdown" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `${analysis.title.replace(/[^a-z0-9]/gi, "_")}_analysis.md`;
    a.click();
    URL.revokeObjectURL(url);
    toast.success("Report exported successfully");
  };

  const handleExportJSON = () => {
    if (!analysis) return;

    const exportData = {
      title: analysis.title,
      language: analysis.language,
      date: analysis.createdAt,
      code: analysis.code,
      analysis: analysis.analysisResult,
    };

    const blob = new Blob([JSON.stringify(exportData, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `${analysis.title.replace(/[^a-z0-9]/gi, "_")}_analysis.json`;
    a.click();
    URL.revokeObjectURL(url);
    toast.success("Data exported successfully");
  };

  if (isLoading) {
    return (
      <div className="container mx-auto py-8">
        <div className="flex items-center justify-center py-12">
          <Loader2 className="w-8 h-8 animate-spin text-muted-foreground" />
        </div>
      </div>
    );
  }

  if (!analysis) {
    return (
      <div className="container mx-auto py-8">
        <Card>
          <CardContent className="py-12 text-center">
            <p className="text-muted-foreground">Analysis not found</p>
            <Button onClick={() => setLocation("/history")} className="mt-4">
              Back to History
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  const result = analysis.analysisResult;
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
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-4">
          <Button variant="ghost" size="icon" onClick={() => setLocation("/history")}>
            <ArrowLeft className="w-5 h-5" />
          </Button>
          <div>
            <h1 className="text-3xl font-bold">{analysis.title}</h1>
            <div className="flex items-center gap-2 mt-1">
              <Badge variant="outline">{analysis.language}</Badge>
              <span className="text-sm text-muted-foreground">
                {new Date(analysis.createdAt).toLocaleString()}
              </span>
            </div>
          </div>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" onClick={handleExportMarkdown}>
            <Download className="w-4 h-4 mr-2" />
            Export MD
          </Button>
          <Button variant="outline" onClick={handleExportJSON}>
            <Download className="w-4 h-4 mr-2" />
            Export JSON
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left Column - Code */}
        <div className="lg:col-span-2 space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Source Code</CardTitle>
            </CardHeader>
            <CardContent>
              <CodeEditor
                value={analysis.code}
                onChange={() => {}}
                language={analysis.language}
                height="400px"
                readOnly
              />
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
                {result.securityIssues.map((issue: any, idx: number) => (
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
                {result.performanceIssues.map((issue: any, idx: number) => (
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
                {result.qualityIssues.map((issue: any, idx: number) => (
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
        </div>

        {/* Right Column - Summary & Stats */}
        <div className="space-y-6">
          {/* Quality Score */}
          <Card>
            <CardHeader>
              <CardTitle>Quality Score</CardTitle>
            </CardHeader>
            <CardContent>
              <div className={`text-5xl font-bold text-center ${getScoreColor(result.qualityScore)}`}>
                {result.qualityScore}/100
              </div>
              <div className="w-full bg-secondary rounded-full h-3 mt-4">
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
            </CardContent>
          </Card>

          {/* Summary */}
          <Card>
            <CardHeader>
              <CardTitle>Summary</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-sm text-muted-foreground">{result.summary}</p>
            </CardContent>
          </Card>

          {/* Complexity */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <TrendingUp className="w-5 h-5" />
                Complexity
              </CardTitle>
            </CardHeader>
            <CardContent>
              <Badge variant="outline" className="mb-2">
                {result.complexity.overall}
              </Badge>
              <p className="text-sm text-muted-foreground">{result.complexity.details}</p>
            </CardContent>
          </Card>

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
                  {result.strengths.map((strength: string, idx: number) => (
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
                  {result.recommendations.map((rec: string, idx: number) => (
                    <li key={idx} className="flex items-start gap-2">
                      <TrendingUp className="w-4 h-4 text-blue-600 mt-0.5 flex-shrink-0" />
                      <span className="text-sm">{rec}</span>
                    </li>
                  ))}
                </ul>
              </CardContent>
            </Card>
          )}
        </div>
      </div>
    </div>
  );
}
