'use client';

import { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Search, Loader2, MessageSquareQuote, Lightbulb, User, Users } from 'lucide-react';
import { getCommunityInsights, GetCommunityInsightsOutput } from '@/ai/flows/get-community-insights';
import { useToast } from '@/hooks/use-toast';
import { Skeleton } from './ui/skeleton';
import { Alert, AlertDescription, AlertTitle } from './ui/alert';

export function CommunityHub() {
  const [topic, setTopic] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [result, setResult] = useState<GetCommunityInsightsOutput | null>(null);
  const { toast } = useToast();

  const handleSearch = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!topic.trim()) return;

    setIsLoading(true);
    setResult(null);
    try {
      const insights = await getCommunityInsights({ topic });
      setResult(insights);
    } catch (error) {
      console.error('Failed to get community insights', error);
      toast({
        variant: 'destructive',
        title: 'Error',
        description: 'Could not fetch community insights at this time. Please try again.',
      });
    } finally {
      setIsLoading(false);
    }
  };

  const renderSkeleton = () => (
     <div className="space-y-8 mt-6">
        <div className="space-y-2">
            <Skeleton className="h-5 w-1/3" />
            <Skeleton className="h-4 w-full" />
        </div>
        <div className="space-y-4">
             <Skeleton className="h-5 w-1/4" />
             <Skeleton className="h-24 w-full" />
             <Skeleton className="h-20 w-full" />
        </div>
         <div className="space-y-4">
             <Skeleton className="h-5 w-1/4" />
             <Skeleton className="h-20 w-full" />
             <Skeleton className="h-24 w-full" />
        </div>
     </div>
  )

  return (
    <Card className="w-full max-w-2xl mt-4 animate-in fade-in-50 duration-500">
      <CardHeader>
        <CardTitle className="font-headline text-2xl">Community Forum</CardTitle>
        <p className="text-muted-foreground pt-1">
          Learn from the collective experience of fellow farmers.
        </p>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSearch} className="flex items-center gap-2 mb-6">
          <Input
            type="text"
            placeholder="e.g., 'Dealing with tomato blight'"
            value={topic}
            onChange={(e) => setTopic(e.target.value)}
            className="flex-grow"
          />
          <Button type="submit" disabled={isLoading}>
            {isLoading ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <Search className="h-4 w-4" />
            )}
            <span className="sr-only">Search</span>
          </Button>
        </form>

        {isLoading && renderSkeleton()}

        {result && (
          <div className="space-y-8 animate-in fade-in-30 duration-300">
             <Alert>
                <AlertTitle className="font-semibold text-primary">{result.topicSummary}</AlertTitle>
            </Alert>
            
            <div>
              <h3 className="flex items-center text-lg font-semibold mb-3 text-foreground/90">
                <MessageSquareQuote className="mr-2 h-5 w-5" />
                From the Community
              </h3>
              <div className="space-y-4">
                {result.simulatedAnecdotes.map((anecdote, index) => (
                   <Card key={index} className="bg-card">
                        <CardHeader className="p-4 flex flex-row items-center gap-3 space-y-0">
                           <div className="w-8 h-8 rounded-full bg-muted flex items-center justify-center">
                             <User className="w-5 h-5 text-muted-foreground" />
                           </div>
                           <div className="font-semibold text-sm">{anecdote.farmerType}</div>
                        </CardHeader>
                        <CardContent className="p-4 pt-0">
                            <p className="text-foreground/90 leading-relaxed">{anecdote.story}</p>
                        </CardContent>
                   </Card>
                ))}
              </div>
            </div>
            
            <div>
              <h3 className="flex items-center text-lg font-semibold mb-3 text-foreground/90">
                <Lightbulb className="mr-2 h-5 w-5" />
                Shared Solutions & Advice
              </h3>
               <div className="space-y-4">
                {result.commonSolutions.map((solution, index) => (
                    <div key={index} className="p-4 rounded-lg border bg-muted/30">
                        <p className="text-foreground/90">{solution.solution}</p>
                        <p className="text-xs text-muted-foreground mt-2 font-medium">
                            Source: {solution.source}
                        </p>
                    </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {!isLoading && !result && (
             <div className="flex flex-col items-center justify-center text-center space-y-4 h-64 border-2 border-dashed rounded-lg">
                <Users className="w-16 h-16 text-muted-foreground/30" />
                <h3 className="text-xl font-semibold">Ask a Question</h3>
                <p className="text-muted-foreground max-w-sm">
                    Enter a topic above to see what the community is saying.
                </p>
            </div>
        )}
      </CardContent>
    </Card>
  );
}
