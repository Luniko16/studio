'use client';

import type { GetLocationInsightsOutput } from "@/ai/flows/get-location-insights";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { Globe, Sprout, TestTube2, ThumbsUp, AlertTriangle } from "lucide-react";
import { Alert, AlertDescription, AlertTitle } from "./ui/alert";

interface LocationInsightsProps {
    insights: GetLocationInsightsOutput | null;
    isLoading: boolean;
}

const InsightSection: React.FC<{
  icon: React.ReactNode;
  title: string;
  children: React.ReactNode;
}> = ({ icon, title, children }) => (
  <div>
    <h3 className="flex items-center text-sm font-semibold text-muted-foreground mb-2">
      {icon}
      <span className="ml-2">{title}</span>
    </h3>
    <div className="text-foreground/90 leading-relaxed">{children}</div>
  </div>
);

export function LocationInsights({ insights, isLoading }: LocationInsightsProps) {
    if (isLoading) {
        return (
             <Card className="w-full max-w-2xl mt-4">
                <CardHeader>
                    <Skeleton className="h-8 w-4/5" />
                </CardHeader>
                <CardContent className="space-y-6">
                    <div className="space-y-2">
                        <Skeleton className="h-4 w-1/3" />
                        <Skeleton className="h-4 w-full" />
                        <Skeleton className="h-4 w-3/4" />
                    </div>
                     <div className="space-y-2">
                        <Skeleton className="h-4 w-1/3" />
                        <Skeleton className="h-4 w-full" />
                        <Skeleton className="h-4 w-3/4" />
                    </div>
                     <div className="space-y-2">
                        <Skeleton className="h-4 w-1/3" />
                        <Skeleton className="h-4 w-1/2" />
                    </div>
                </CardContent>
            </Card>
        )
    }

    if (!insights) {
        return (
             <Card className="mt-4">
                <CardContent className="p-6 flex flex-col items-center justify-center text-center space-y-4 h-64">
                    <Globe className="w-16 h-16 text-muted-foreground/50" />
                    <h3 className="text-xl font-semibold">Location Insights Unavailable</h3>
                    <p className="text-muted-foreground max-w-sm">
                        Could not retrieve regional insights. Please ensure you have enabled location permissions for this site.
                    </p>
                </CardContent>
            </Card>
        )
    }

    return (
        <Card className="w-full max-w-2xl mt-4 animate-in fade-in-50 duration-500">
            <CardHeader>
                <CardTitle className="font-headline text-2xl">Regional Insights</CardTitle>
            </CardHeader>
            <CardContent className="space-y-6">
                {insights.diseaseRiskWarning && (
                    <Alert variant="destructive">
                        <AlertTriangle className="h-4 w-4" />
                        <AlertTitle className="font-bold">Weather-Based Risk Alert</AlertTitle>
                        <AlertDescription>
                            {insights.diseaseRiskWarning}
                        </AlertDescription>
                    </Alert>
                )}

                 <InsightSection icon={<Globe className="h-4 w-4" />} title="Regional Recommendations">
                    <p>{insights.recommendations}</p>
                 </InsightSection>
                
                 <InsightSection icon={<TestTube2 className="h-4 w-4" />} title="Common Diseases">
                     <ul className="list-disc pl-5 space-y-1">
                        {insights.regionalDiseases.map((disease, index) => (
                            <li key={index}>{disease}</li>
                        ))}
                    </ul>
                 </InsightSection>

                 <InsightSection icon={<Sprout className="h-4 w-4" />} title="Suitable Crops">
                     <ul className="list-disc pl-5 space-y-1">
                        {insights.regionalCrops.map((crop, index) => (
                            <li key={index}>{crop}</li>
                        ))}
                    </ul>
                 </InsightSection>

                <InsightSection icon={<ThumbsUp className="h-4 w-4" />} title="Typical Soil Type">
                    <p>{insights.soilType}</p>
                </InsightSection>

            </CardContent>
        </Card>
    )
}
