import type { AnalyzeCropVideoOutput } from '@/ai/flows/analyze-crop-video';
import { Card, CardHeader, CardTitle, CardContent, CardFooter } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { RefreshCw, Syringe, ShieldCheck, Film, LifeBuoy } from 'lucide-react';
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from '@/components/ui/accordion';

interface VideoAnalysisResultProps {
  result: AnalyzeCropVideoOutput;
  onReset: () => void;
}

export function VideoAnalysisResult({ result, onReset }: VideoAnalysisResultProps) {
  return (
    <Card className="w-full max-w-2xl mt-8 animate-in fade-in-50 duration-500">
      <CardHeader>
        <CardTitle className="font-headline text-2xl">Video Analysis Report</CardTitle>
      </CardHeader>
      <CardContent className="space-y-6 text-left">
        <div>
          <h3 className="flex items-center text-sm font-semibold text-muted-foreground mb-2">
            <Film className="mr-2 h-4 w-4" />
            Overall Assessment
          </h3>
          <p className="text-foreground/90 leading-relaxed">{result.overallAssessment}</p>
        </div>
        
        {result.detectedIssues?.length > 0 && (
           <div>
            <h3 className="text-sm font-semibold text-muted-foreground mb-2">Detected Issues</h3>
             <Accordion type="single" collapsible className="w-full">
                {result.detectedIssues.map((issue, index) => (
                    <AccordionItem value={`item-${index}`} key={index}>
                        <AccordionTrigger className="font-semibold">{issue.diseaseName}</AccordionTrigger>
                        <AccordionContent className="space-y-4">
                            <div>
                                <h4 className="font-semibold text-xs text-muted-foreground">Prevalence</h4>
                                <p>{issue.estimatedPrevalence}</p>
                            </div>
                             <div>
                                <h4 className="font-semibold text-xs text-muted-foreground">Symptoms</h4>
                                <p>{issue.symptoms}</p>
                            </div>
                        </AccordionContent>
                    </AccordionItem>
                ))}
             </Accordion>
           </div>
        )}

        {result.treatmentRecommendations?.length > 0 && (
          <div>
            <h3 className="flex items-center text-sm font-semibold text-muted-foreground mb-2">
              <Syringe className="mr-2 h-4 w-4" />
              Treatment Recommendations
            </h3>
            <ul className="list-disc pl-5 space-y-1 text-foreground/90">
              {result.treatmentRecommendations.map((step, index) => (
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

        {result.preventionRecommendations?.length > 0 && (
          <div>
            <h3 className="flex items-center text-sm font-semibold text-muted-foreground mb-2">
              <ShieldCheck className="mr-2 h-4 w-4" />
              Prevention Recommendations
            </h3>
            <ul className="list-disc pl-5 space-y-1 text-foreground/90">
              {result.preventionRecommendations.map((step, index) => (
                <li key={index}>{step}</li>
              ))}
            </ul>
          </div>
        )}

      </CardContent>
      <CardFooter>
        <Button onClick={onReset} variant="outline">
          <RefreshCw className="mr-2 h-4 w-4" />
          Analyze Another Video
        </Button>
      </CardFooter>
    </Card>
  );
}
