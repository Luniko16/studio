import type { SavedAnalysis } from '@/app/page';
import { Card, CardHeader, CardTitle, CardContent, CardFooter } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { Button } from '@/components/ui/button';
import { AlertCircle, CheckCircle2, RefreshCw, Syringe, ShieldCheck, FileText, Eye, TrendingDown, LifeBuoy, GitCompareArrows, ChevronsDown, ChevronsUp, Minus } from 'lucide-react';
import Image from 'next/image';


interface AnalysisResultProps {
  result: SavedAnalysis;
  onReset: () => void;
  onCompare: (analysis: SavedAnalysis) => void;
}

export function AnalysisResult({ result, onReset, onCompare }: AnalysisResultProps) {
  const confidencePercentage = Math.round((result.confidence || 0) * 100);

  const renderTrendIcon = () => {
    if (!result.comparison) return null;
    switch (result.comparison.trend) {
        case 'IMPROVING':
            return <ChevronsUp className="h-4 w-4 text-green-600" />;
        case 'WORSENING':
            return <ChevronsDown className="h-4 w-4 text-red-600" />;
        case 'STABLE':
            return <Minus className="h-4 w-4 text-gray-600" />;
        default:
            return null;
    }
  }

  return (
    <Card className="w-full max-w-2xl mt-8 animate-in fade-in-50 duration-500">
      <CardHeader>
        <CardTitle className="font-headline text-2xl flex justify-between items-center">
          <span>Analysis Report</span>
           {result.comparison && (
             <Badge className="text-sm bg-blue-100 text-blue-800">
                <GitCompareArrows className="mr-1.5 h-4 w-4" />
                Comparison
             </Badge>
           )}
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-6 text-left">
        {result.comparison && (
           <div className="p-4 rounded-lg bg-muted/50 space-y-3">
              <h3 className="flex items-center text-base font-semibold text-muted-foreground">
                {renderTrendIcon()}
                <span className="ml-2">Comparison Result: <span className="font-bold text-foreground">{result.comparison.trend.charAt(0) + result.comparison.trend.slice(1).toLowerCase()}</span></span>
              </h3>
             <p className="text-foreground/90 leading-relaxed">{result.comparison.assessment}</p>
           </div>
        )}

        <div>
          <h3 className="text-sm font-semibold text-muted-foreground mb-2">Overall Status</h3>
          {result.diseaseDetected ? (
            <Badge variant="destructive" className="text-base py-1 px-3">
              <AlertCircle className="mr-1.5 h-4 w-4" />
              Disease Detected
            </Badge>
          ) : (
            <Badge className="bg-primary hover:bg-primary/90 text-primary-foreground text-base py-1 px-3">
              <CheckCircle2 className="mr-1.5 h-4 w-4" />
              Appears Healthy
            </Badge>
          )}
        </div>

        {result.diseaseDetected && (
          <div>
            <h3 className="text-sm font-semibold text-muted-foreground mb-1">Identified Issue</h3>
            <p className="text-xl font-bold text-foreground">{result.diseaseName}</p>
          </div>
        )}

        {result.description && (
          <div>
            <h3 className="flex items-center text-sm font-semibold text-muted-foreground mb-2">
              <FileText className="mr-2 h-4 w-4" />
              Disease Description
            </h3>
            <p className="text-foreground/90 leading-relaxed">{result.description}</p>
          </div>
        )}

        {result.visualSymptoms?.length > 0 && (
          <div>
            <h3 className="flex items-center text-sm font-semibold text-muted-foreground mb-2">
              <Eye className="mr-2 h-4 w-4" />
              Symptoms to Confirm Visually
            </h3>
            <ul className="list-disc pl-5 space-y-1 text-foreground/90">
              {result.visualSymptoms.map((step, index) => (
                <li key={index}>{step}</li>
              ))}
            </ul>
          </div>
        )}

        {result.yieldImpact && (
           <div>
            <h3 className="flex items-center text-sm font-semibold text-muted-foreground mb-2">
              <TrendingDown className="mr-2 h-4 w-4" />
              Impact on Yield if Untreated
            </h3>
            <p className="text-foreground/90 leading-relaxed">{result.yieldImpact}</p>
          </div>
        )}

        <div>
          <h3 className="text-sm font-semibold text-muted-foreground mb-2">AI Assessment</h3>
          <p className="text-foreground/90 leading-relaxed">{result.assessment}</p>
        </div>

        {result.treatment?.length > 0 && (
          <div>
            <h3 className="flex items-center text-sm font-semibold text-muted-foreground mb-2">
              <Syringe className="mr-2 h-4 w-4" />
              Treatment Suggestions
            </h3>
            <ul className="list-disc pl-5 space-y-1 text-foreground/90">
              {result.treatment.map((step, index) => (
                <li key={index}>{step}</li>
              ))}
            </ul>
          </div>
        )}

        {result.safeHandlingInstructions?.length > 0 && (
          <div>
            <h3 className="flex items-center text-sm font-semibold text-muted-foreground mb-2">
              <LifeBuoy className="mr-2 h-4 w-4" />
              Safe Handling Instructions
            </h3>
            <ul className="list-disc pl-5 space-y-1 text-foreground/90">
              {result.safeHandlingInstructions.map((step, index) => (
                <li key={index}>{step}</li>
              ))}
            </ul>
          </div>
        )}

        {result.prevention?.length > 0 && (
          <div>
            <h3 className="flex items-center text-sm font-semibold text-muted-foreground mb-2">
              <ShieldCheck className="mr-2 h-4 w-4" />
              Prevention Measures
            </h3>
            <ul className="list-disc pl-5 space-y-1 text-foreground/90">
              {result.prevention.map((step, index) => (
                <li key={index}>{step}</li>
              ))}
            </ul>
          </div>
        )}

        <div>
          <h3 className="text-sm font-semibold text-muted-foreground mb-2">Confidence Level</h3>
          <div className="flex items-center gap-4">
             <Progress value={confidencePercentage} className="w-full h-2" />
             <span className="font-bold text-lg text-foreground tabular-nums">{confidencePercentage}%</span>
          </div>
        </div>

        {result.disclaimer && (
            <Alert variant="destructive">
                <AlertCircle className="h-4 w-4" />
                <AlertTitle className="font-bold">Low Confidence Warning</AlertTitle>
                <AlertDescription>
                    {result.disclaimer}
                </AlertDescription>
            </Alert>
        )}

      </CardContent>
      <CardFooter className="flex justify-between">
        <Button onClick={onReset} variant="outline">
          <RefreshCw className="mr-2 h-4 w-4" />
          Scan Another Crop
        </Button>
         <Button onClick={() => onCompare(result)}>
          <GitCompareArrows className="mr-2 h-4 w-4" />
          Compare with New Photo
        </Button>
      </CardFooter>
    </Card>
  );
}
