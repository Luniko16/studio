'use client';

import Image from 'next/image';
import type { SavedAnalysis } from '@/app/page';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Badge } from '@/components/ui/badge';
import { AlertCircle, CheckCircle2, GitCompareArrows, History } from 'lucide-react';
import { Button } from './ui/button';

interface AnalysisHistoryProps {
  history: SavedAnalysis[];
  onSelect: (item: SavedAnalysis) => void;
  onCompare: (item: SavedAnalysis) => void;
}

export function AnalysisHistory({ history, onSelect, onCompare }: AnalysisHistoryProps) {
  if (history.length === 0) {
    return (
      <Card className="mt-4">
        <CardContent className="p-6 flex flex-col items-center justify-center text-center space-y-4 h-64">
          <History className="w-16 h-16 text-muted-foreground/50" />
          <h3 className="text-xl font-semibold">No History Yet</h3>
          <p className="text-muted-foreground">
            Your past analysis reports will appear here.
          </p>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className="mt-4">
      <CardHeader>
        <CardTitle className="font-headline text-2xl">Analysis History</CardTitle>
      </CardHeader>
      <CardContent>
        <ScrollArea className="h-96 pr-4">
          <div className="space-y-4">
            {history.map((item) => (
              <div
                key={item.id}
                className="flex items-start gap-4 p-3 rounded-lg border hover:bg-muted/50 transition-colors"
              >
                <div className="relative w-24 h-24 rounded-md overflow-hidden shrink-0">
                  <Image
                    src={item.image}
                    alt="Analyzed crop"
                    fill
                    className="object-cover"
                    sizes="96px"
                  />
                </div>
                <div className="flex-grow">
                  <div className="flex justify-between items-start">
                    <div>
                      <p className="font-semibold">{item.diseaseName || 'Healthy'}</p>
                      <p className="text-sm text-muted-foreground">
                        {new Date(item.date).toLocaleString()}
                      </p>
                       {item.comparison && (
                        <p className="text-xs text-primary font-medium mt-1">
                          (Comparison Report)
                        </p>
                      )}
                    </div>
                     {item.diseaseDetected ? (
                      <Badge variant="destructive" className="text-xs">
                        <AlertCircle className="mr-1 h-3 w-3" />
                        Disease
                      </Badge>
                    ) : (
                      <Badge className="bg-primary hover:bg-primary/90 text-primary-foreground text-xs">
                        <CheckCircle2 className="mr-1 h-3 w-3" />
                        Healthy
                      </Badge>
                    )}
                  </div>
                  <div className="flex items-center gap-2 mt-2">
                     <Button variant="link" className="p-0 h-auto" onClick={() => onSelect(item)}>
                        View Report
                     </Button>
                      <span className="text-muted-foreground/50">|</span>
                     <Button variant="link" className="p-0 h-auto" onClick={() => onCompare(item)}>
                        <GitCompareArrows className="w-3 h-3 mr-1"/>
                        Compare
                     </Button>
                   </div>
                </div>
              </div>
            ))}
          </div>
        </ScrollArea>
      </CardContent>
    </Card>
  );
}
