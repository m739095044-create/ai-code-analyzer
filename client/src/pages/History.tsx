import { trpc } from "@/lib/trpc";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Loader2, Trash2, Eye, Calendar, Code2 } from "lucide-react";
import { toast } from "sonner";
import { useLocation } from "wouter";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";

export default function History() {
  const [, setLocation] = useLocation();
  const utils = trpc.useUtils();

  const { data: analyses, isLoading } = trpc.analysis.list.useQuery({ limit: 50 });

  const deleteMutation = trpc.analysis.delete.useMutation({
    onSuccess: () => {
      toast.success("Analysis deleted successfully");
      utils.analysis.list.invalidate();
    },
    onError: (error) => {
      toast.error(error.message || "Failed to delete analysis");
    },
  });

  const getScoreColor = (score: number) => {
    if (score >= 80) return "text-green-600 bg-green-50 border-green-200";
    if (score >= 60) return "text-yellow-600 bg-yellow-50 border-yellow-200";
    return "text-red-600 bg-red-50 border-red-200";
  };

  const formatDate = (date: Date) => {
    return new Date(date).toLocaleDateString("en-US", {
      year: "numeric",
      month: "short",
      day: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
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

  return (
    <div className="container mx-auto py-8 space-y-6">
      <div>
        <h1 className="text-4xl font-bold tracking-tight">Analysis History</h1>
        <p className="text-muted-foreground mt-2">View and manage your previous code analyses</p>
      </div>

      {!analyses || analyses.length === 0 ? (
        <Card>
          <CardContent className="py-12 text-center">
            <Code2 className="w-12 h-12 mx-auto text-muted-foreground mb-4" />
            <p className="text-muted-foreground mb-4">No analyses yet</p>
            <Button onClick={() => setLocation("/analyze")}>Start Analyzing</Button>
          </CardContent>
        </Card>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {analyses.map((analysis) => (
            <Card key={analysis.id} className="hover:shadow-lg transition-shadow">
              <CardHeader>
                <div className="flex items-start justify-between">
                  <div className="flex-1">
                    <CardTitle className="text-lg line-clamp-1">{analysis.title}</CardTitle>
                    <CardDescription className="flex items-center gap-2 mt-1">
                      <Badge variant="outline">{analysis.language}</Badge>
                      <span className="text-xs flex items-center gap-1">
                        <Calendar className="w-3 h-3" />
                        {formatDate(analysis.createdAt)}
                      </span>
                    </CardDescription>
                  </div>
                </div>
              </CardHeader>
              <CardContent className="space-y-4">
                {/* Quality Score */}
                <div className={`rounded-lg border-2 p-3 ${getScoreColor(analysis.qualityScore)}`}>
                  <div className="text-sm font-medium mb-1">Quality Score</div>
                  <div className="text-3xl font-bold">{analysis.qualityScore}/100</div>
                </div>

                {/* Issues Summary */}
                <div className="grid grid-cols-3 gap-2 text-center">
                  <div className="border rounded p-2">
                    <div className="text-xs text-muted-foreground">Total</div>
                    <div className="text-lg font-semibold">{analysis.issuesCount}</div>
                  </div>
                  <div className="border rounded p-2">
                    <div className="text-xs text-muted-foreground">Security</div>
                    <div className="text-lg font-semibold text-red-600">
                      {analysis.securityIssuesCount}
                    </div>
                  </div>
                  <div className="border rounded p-2">
                    <div className="text-xs text-muted-foreground">Performance</div>
                    <div className="text-lg font-semibold text-yellow-600">
                      {analysis.performanceIssuesCount}
                    </div>
                  </div>
                </div>

                {/* Actions */}
                <div className="flex gap-2">
                  <Button
                    variant="default"
                    size="sm"
                    className="flex-1"
                    onClick={() => setLocation(`/analysis/${analysis.id}`)}
                  >
                    <Eye className="w-4 h-4 mr-1" />
                    View
                  </Button>
                  <AlertDialog>
                    <AlertDialogTrigger asChild>
                      <Button variant="destructive" size="sm">
                        <Trash2 className="w-4 h-4" />
                      </Button>
                    </AlertDialogTrigger>
                    <AlertDialogContent>
                      <AlertDialogHeader>
                        <AlertDialogTitle>Delete Analysis</AlertDialogTitle>
                        <AlertDialogDescription>
                          Are you sure you want to delete this analysis? This action cannot be
                          undone.
                        </AlertDialogDescription>
                      </AlertDialogHeader>
                      <AlertDialogFooter>
                        <AlertDialogCancel>Cancel</AlertDialogCancel>
                        <AlertDialogAction
                          onClick={() => deleteMutation.mutate({ id: analysis.id })}
                          className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
                        >
                          Delete
                        </AlertDialogAction>
                      </AlertDialogFooter>
                    </AlertDialogContent>
                  </AlertDialog>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
