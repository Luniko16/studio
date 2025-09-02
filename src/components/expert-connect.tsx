'use client';

import { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Search, Loader2, User, GraduationCap, Link, ChevronRight, Stethoscope } from 'lucide-react';
import { getExpertAdvice, GetExpertAdviceOutput } from '@/ai/flows/get-expert-advice';
import { useToast } from '@/hooks/use-toast';
import { Skeleton } from './ui/skeleton';
import { Alert, AlertDescription, AlertTitle } from './ui/alert';

export function ExpertConnect() {
  const [topic, setTopic] = useState('');
  const [question, setQuestion] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [result, setResult] = useState<GetExpertAdviceOutput | null>(null);
  const { toast } = useToast();

  const handleSearch = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!topic.trim() || !question.trim()) {
        toast({
            variant: 'destructive',
            title: 'Missing Fields',
            description: 'Please provide both a topic and a question.',
        });
        return;
    };

    setIsLoading(true);
    setResult(null);
    try {
      const insights = await getExpertAdvice({ topic, question });
      setResult(insights);
    } catch (error) {
      console.error('Failed to get expert advice', error);
      toast({
        variant: 'destructive',
        title: 'Error',
        description: 'Could not get expert advice at this time. Please try again.',
      });
    } finally {
      setIsLoading(false);
    }
  };

  const renderSkeleton = () => (
     <div className="space-y-8 mt-6">
        <div className="space-y-4">
            <Skeleton className="h-24 w-full" />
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
        <CardTitle className="font-headline text-2xl">Connect with an Expert</CardTitle>
        <p className="text-muted-foreground pt-1">
          Get personalized advice from our AI-powered agronomist.
        </p>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSearch} className="flex flex-col gap-4 mb-6">
          <Input
            type="text"
            placeholder="Topic (e.g., 'Controlling Aphids')"
            value={topic}
            onChange={(e) => setTopic(e.target.value)}
          />
          <Textarea
            placeholder="Your specific question..."
            value={question}
            onChange={(e) => setQuestion(e.target.value)}
            rows={4}
          />
          <Button type="submit" disabled={isLoading} className="self-start">
            {isLoading ? (
              <>
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                Getting Advice...
              </>
            ) : (
                <>
                 <Search className="mr-2 h-4 w-4" />
                 Ask Expert
                </>
            )}
          </Button>
        </form>

        {isLoading && renderSkeleton()}

        {result && (
          <div className="space-y-6 animate-in fade-in-30 duration-300">
             <Card className="bg-muted/50">
                <CardHeader>
                    <div className="flex items-center gap-4">
                        <div className="w-12 h-12 rounded-full bg-primary/10 flex items-center justify-center">
                            <GraduationCap className="w-6 h-6 text-primary" />
                        </div>
                        <div>
                            <CardTitle className="text-xl">{result.advice.expertName}</CardTitle>
                            <p className="text-sm text-primary font-medium">{result.advice.expertTitle}</p>
                        </div>
                    </div>
                </CardHeader>
                <CardContent>
                    <p className="text-foreground/90 leading-relaxed whitespace-pre-wrap">{result.advice.response}</p>
                </CardContent>
             </Card>
            
            <div>
              <h3 className="flex items-center text-lg font-semibold mb-3 text-foreground/90">
                Actionable Steps
              </h3>
              <ul className="space-y-2">
                {result.advice.actionableSteps.map((step, index) => (
                   <li key={index} className="flex items-start gap-3">
                     <ChevronRight className="w-5 h-5 mt-0.5 text-primary flex-shrink-0"/>
                     <span>{step}</span>
                   </li>
                ))}
              </ul>
            </div>
            
            {result.advice.furtherReading.length > 0 && (
                 <div>
                    <h3 className="flex items-center text-lg font-semibold mb-3 text-foreground/90">
                        Further Reading
                    </h3>
                    <div className="space-y-2">
                        {result.advice.furtherReading.map((resource, index) => (
                            <div key={index} className="p-3 rounded-lg border flex items-center gap-3">
                                <Link className="w-4 h-4 text-muted-foreground"/>
                                <span className="text-foreground/90 font-medium text-sm">{resource.title}</span>
                            </div>
                        ))}
                    </div>
                </div>
            )}
          </div>
        )}

        {!isLoading && !result && (
             <div className="flex flex-col items-center justify-center text-center space-y-4 h-64 border-2 border-dashed rounded-lg">
                <Stethoscope className="w-16 h-16 text-muted-foreground/30" />
                <h3 className="text-xl font-semibold">Ask a Question</h3>
                <p className="text-muted-foreground max-w-sm">
                    Enter a topic and your question above to get advice from our AI expert.
                </p>
            </div>
        )}
      </CardContent>
    </Card>
  );
}
