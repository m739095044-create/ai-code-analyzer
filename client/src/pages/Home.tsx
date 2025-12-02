import { useAuth } from "@/_core/hooks/useAuth";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { getLoginUrl } from "@/const";
import { Code2, Shield, Zap, TrendingUp, CheckCircle2, ArrowRight, Sparkles } from "lucide-react";
import { useLocation } from "wouter";

export default function Home() {
  const { user, isAuthenticated } = useAuth();
  const [, setLocation] = useLocation();

  const features = [
    {
      icon: Code2,
      title: "Multi-Language Support",
      description: "Analyze code in Python, JavaScript, TypeScript, Java, C++, Go, Rust, and more",
      color: "text-blue-600",
    },
    {
      icon: Shield,
      title: "Security Analysis",
      description: "Detect vulnerabilities like SQL injection, XSS, and other security risks",
      color: "text-red-600",
    },
    {
      icon: Zap,
      title: "Performance Insights",
      description: "Get recommendations to optimize your code for better performance",
      color: "text-yellow-600",
    },
    {
      icon: TrendingUp,
      title: "Quality Metrics",
      description: "Comprehensive code quality scoring with detailed explanations",
      color: "text-green-600",
    },
    {
      icon: CheckCircle2,
      title: "Best Practices",
      description: "Learn industry standards and improve code maintainability",
      color: "text-purple-600",
    },
    {
      icon: Sparkles,
      title: "AI-Powered",
      description: "Leverage advanced AI to get intelligent, context-aware suggestions",
      color: "text-pink-600",
    },
  ];

  return (
    <div className="min-h-screen">
      {/* Hero Section */}
      <section className="container mx-auto px-4 py-20 text-center">
        <div className="max-w-4xl mx-auto space-y-6">
          <div className="inline-flex items-center gap-2 px-4 py-2 bg-primary/10 rounded-full text-sm font-medium text-primary mb-4">
            <Sparkles className="w-4 h-4" />
            AI-Powered Code Analysis
          </div>
          <h1 className="text-5xl md:text-6xl font-bold tracking-tight">
            Elevate Your Code Quality with{" "}
            <span className="bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">
              AI Intelligence
            </span>
          </h1>
          <p className="text-xl text-muted-foreground max-w-2xl mx-auto">
            Analyze, optimize, and secure your code with advanced AI. Get instant feedback on
            security vulnerabilities, performance issues, and code quality.
          </p>
          <div className="flex items-center justify-center gap-4 pt-4">
            {isAuthenticated ? (
              <>
                <Button size="lg" onClick={() => setLocation("/analyze")} className="gap-2">
                  Start Analyzing
                  <ArrowRight className="w-4 h-4" />
                </Button>
                <Button size="lg" variant="outline" onClick={() => setLocation("/dashboard")}>
                  View Dashboard
                </Button>
              </>
            ) : (
              <>
                <Button size="lg" asChild>
                  <a href={getLoginUrl()}>
                    Get Started Free
                    <ArrowRight className="w-4 h-4 ml-2" />
                  </a>
                </Button>
                <Button size="lg" variant="outline" asChild>
                  <a href="#features">Learn More</a>
                </Button>
              </>
            )}
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section id="features" className="container mx-auto px-4 py-20 bg-muted/50">
        <div className="text-center mb-12">
          <h2 className="text-3xl md:text-4xl font-bold mb-4">Powerful Features</h2>
          <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
            Everything you need to write better, safer, and more efficient code
          </p>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 max-w-6xl mx-auto">
          {features.map((feature, idx) => (
            <Card key={idx} className="border-2 hover:shadow-lg transition-shadow">
              <CardHeader>
                <div className={`w-12 h-12 rounded-lg bg-background flex items-center justify-center mb-4 ${feature.color}`}>
                  <feature.icon className="w-6 h-6" />
                </div>
                <CardTitle className="text-xl">{feature.title}</CardTitle>
                <CardDescription className="text-base">{feature.description}</CardDescription>
              </CardHeader>
            </Card>
          ))}
        </div>
      </section>

      {/* How It Works */}
      <section className="container mx-auto px-4 py-20">
        <div className="text-center mb-12">
          <h2 className="text-3xl md:text-4xl font-bold mb-4">How It Works</h2>
          <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
            Get professional code analysis in three simple steps
          </p>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 max-w-5xl mx-auto">
          <div className="text-center space-y-4">
            <div className="w-16 h-16 rounded-full bg-blue-100 text-blue-600 flex items-center justify-center text-2xl font-bold mx-auto">
              1
            </div>
            <h3 className="text-xl font-semibold">Paste Your Code</h3>
            <p className="text-muted-foreground">
              Simply paste your code into our advanced editor with syntax highlighting
            </p>
          </div>
          <div className="text-center space-y-4">
            <div className="w-16 h-16 rounded-full bg-purple-100 text-purple-600 flex items-center justify-center text-2xl font-bold mx-auto">
              2
            </div>
            <h3 className="text-xl font-semibold">AI Analysis</h3>
            <p className="text-muted-foreground">
              Our AI analyzes your code for security, performance, and quality issues
            </p>
          </div>
          <div className="text-center space-y-4">
            <div className="w-16 h-16 rounded-full bg-green-100 text-green-600 flex items-center justify-center text-2xl font-bold mx-auto">
              3
            </div>
            <h3 className="text-xl font-semibold">Get Insights</h3>
            <p className="text-muted-foreground">
              Receive detailed reports with actionable recommendations and export options
            </p>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      {!isAuthenticated && (
        <section className="container mx-auto px-4 py-20">
          <Card className="border-2 bg-gradient-to-br from-blue-50 to-purple-50 dark:from-blue-950 dark:to-purple-950">
            <CardContent className="py-12 text-center space-y-6">
              <h2 className="text-3xl md:text-4xl font-bold">Ready to Improve Your Code?</h2>
              <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
                Join developers who are writing better code with AI-powered analysis
              </p>
              <Button size="lg" asChild>
                <a href={getLoginUrl()}>
                  Start Analyzing Now
                  <ArrowRight className="w-4 h-4 ml-2" />
                </a>
              </Button>
            </CardContent>
          </Card>
        </section>
      )}
    </div>
  );
}
