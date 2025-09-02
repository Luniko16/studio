'use client';

import { useState, useRef, useEffect } from 'react';
import Image from 'next/image';
import { Camera, Loader2, BarChart, X, Video, Upload, History, MapPin, Film, VideoIcon, GitCompareArrows, Users } from 'lucide-react';

import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { useToast } from '@/hooks/use-toast';
import type { AnalyzeCropImageForDiseaseOutput } from '@/ai/flows/analyze-crop-image-for-disease';
import { analyzeCropImageForDisease } from '@/ai/flows/analyze-crop-image-for-disease';
import { AnalysisResult } from '@/components/analysis-result';
import { AnalysisSkeleton } from '@/components/analysis-skeleton';
import { Icons } from '@/components/icons';
import { Alert, AlertTitle, AlertDescription } from '@/components/ui/alert';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { AnalysisHistory } from '@/components/analysis-history';
import { LocationInsights } from '@/components/location-insights';
import { getLocationInsights, GetLocationInsightsOutput } from '@/ai/flows/get-location-insights';
import { analyzeCropVideo, AnalyzeCropVideoOutput } from '@/ai/flows/analyze-crop-video';
import { VideoAnalysisResult } from '@/components/video-analysis-result';
import { Input } from '@/components/ui/input';
import { compareCropImages, CompareCropImagesOutput } from '@/ai/flows/compare-crop-images';
import { CommunityHub } from '@/components/community-hub';


export interface SavedAnalysis extends AnalyzeCropImageForDiseaseOutput {
  id: string;
  date: string;
  image: string;
  comparison?: CompareCropImagesOutput['comparison'];
}

type ComparisonState = {
  isComparing: boolean;
  previousAnalysis: SavedAnalysis | null;
}

export default function Home() {
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [imagePreview, setImagePreview] = useState<string | null>(null);
  const [result, setResult] = useState<SavedAnalysis | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [isCameraOpen, setIsCameraOpen] = useState(false);
  const [isRecording, setIsRecording] = useState(false);
  const [hasCameraPermission, setHasCameraPermission] = useState<boolean | null>(null);
  const [history, setHistory] = useState<SavedAnalysis[]>([]);
  const [activeTab, setActiveTab] = useState('scan');
  const [locationInsights, setLocationInsights] = useState<GetLocationInsightsOutput | null>(null);
  const [isLoadingInsights, setIsLoadingInsights] = useState(true);
  const [cropName, setCropName] = useState('');

  // Video state
  const [videoFile, setVideoFile] = useState<File | null>(null);
  const [videoPreview, setVideoPreview] = useState<string | null>(null);
  const [videoResult, setVideoResult] = useState<AnalyzeCropVideoOutput | null>(null);
  const [isAnalyzingVideo, setIsAnalyzingVideo] = useState(false);
  
  // Comparison state
  const [comparisonState, setComparisonState] = useState<ComparisonState>({ isComparing: false, previousAnalysis: null });


  const fileInputRef = useRef<HTMLInputElement>(null);
  const videoInputRef = useRef<HTMLInputElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const { toast } = useToast();

  useEffect(() => {
    // Load history from local storage on component mount
    try {
      const storedHistory = localStorage.getItem('analysisHistory');
      if (storedHistory) {
        setHistory(JSON.parse(storedHistory));
      }
    } catch (error) {
      console.error("Failed to load history from local storage", error);
    }

    // Get location for insights
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(async (position) => {
        const { latitude, longitude } = position.coords;
        try {
          const insights = await getLocationInsights({ latitude, longitude });
          setLocationInsights(insights);
        } catch (error) {
          console.error("Failed to get location insights", error);
          toast({
            variant: "destructive",
            title: "Could not fetch regional data.",
            description: "Unable to provide location-based insights at this time."
          })
        } finally {
          setIsLoadingInsights(false);
        }
      }, (error) => {
        console.error("Geolocation error:", error);
        setIsLoadingInsights(false);
        toast({
            variant: "default",
            title: "Location Access Denied",
            description: "Enable location access to get regional farming insights."
          })
      });
    } else {
        setIsLoadingInsights(false);
    }


  }, [toast]);

  useEffect(() => {
    if (isCameraOpen || isRecording) {
      const getCameraPermission = async () => {
        try {
          const stream = await navigator.mediaDevices.getUserMedia({
            video: true,
            audio: isRecording // Request audio only when recording
          });
          setHasCameraPermission(true);

          if (videoRef.current) {
            videoRef.current.srcObject = stream;
          }
          
          if(isRecording) {
            handleStartRecording(stream);
          }

        } catch (error) {
          console.error('Error accessing camera:', error);
          setHasCameraPermission(false);
          toast({
            variant: 'destructive',
            title: 'Camera Access Denied',
            description:
              'Please enable camera permissions in your browser settings to use this feature.',
          });
          setIsCameraOpen(false);
          setIsRecording(false);
        }
      };

      getCameraPermission();

      return () => {
        if (videoRef.current && videoRef.current.srcObject) {
          const stream = videoRef.current.srcObject as MediaStream;
          stream.getTracks().forEach((track) => track.stop());
        }
        if (mediaRecorderRef.current && mediaRecorderRef.current.state === 'recording') {
            mediaRecorderRef.current.stop();
        }
      };
    }
  }, [isCameraOpen, isRecording, toast]);

  const saveAnalysisToHistory = (analysisResult: SavedAnalysis) => {
    try {
      const updatedHistory = [analysisResult, ...history];
      setHistory(updatedHistory);
      localStorage.setItem('analysisHistory', JSON.stringify(updatedHistory));
    } catch (error) {
      console.error("Failed to save analysis to history", error);
      toast({
        variant: 'destructive',
        title: 'Save Error',
        description: 'Could not save the analysis to your history.',
      });
    }
  };


  const handleImageChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      setImageFile(file);
      const reader = new FileReader();
      reader.onloadend = () => {
        setImagePreview(reader.result as string);
      };
      reader.readAsDataURL(file);
      if (!comparisonState.isComparing) {
        setResult(null); // Reset previous results unless we are in comparison mode
      }
    }
  };
  
   const handleVideoChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      setVideoFile(file);
      const reader = new FileReader();
      reader.onloadend = () => {
        setVideoPreview(reader.result as string);
      };
      reader.readAsDataURL(file);
      setVideoResult(null);
    }
  };

  const handleAnalyze = async () => {
    if (!imagePreview) return;

    setIsLoading(true);
    setResult(null);

    try {
       if (comparisonState.isComparing && comparisonState.previousAnalysis) {
        // Handle comparison analysis
        const comparisonResult = await compareCropImages({
          previousPhotoDataUri: comparisonState.previousAnalysis.image,
          newPhotoDataUri: imagePreview,
          previousAnalysis: {
            diseaseDetected: comparisonState.previousAnalysis.diseaseDetected,
            diseaseName: comparisonState.previousAnalysis.diseaseName,
            assessment: comparisonState.previousAnalysis.assessment
          }
        });
        
        const newAnalysisResult: SavedAnalysis = {
          ...comparisonResult.newAnalysis,
          id: new Date().toISOString(),
          date: new Date().toISOString(),
          image: imagePreview,
          comparison: comparisonResult.comparison
        };

        setResult(newAnalysisResult);
        saveAnalysisToHistory(newAnalysisResult);

      } else {
        // Handle standard analysis
        const analysisResult = await analyzeCropImageForDisease({
          photoDataUri: imagePreview,
          cropName: cropName || undefined,
        });

        const newSavedAnalysis: SavedAnalysis = {
          ...analysisResult,
          id: new Date().toISOString(),
          date: new Date().toISOString(),
          image: imagePreview,
        }
        setResult(newSavedAnalysis);
        saveAnalysisToHistory(newSavedAnalysis);
      }
    } catch (error) {
      console.error('Analysis failed:', error);
      toast({
        variant: 'destructive',
        title: 'Analysis Failed',
        description:
          'The AI model could not process the image. Please try again.',
      });
    } finally {
      setIsLoading(false);
      setComparisonState({ isComparing: false, previousAnalysis: null });
    }
  };
  
  const handleAnalyzeVideo = async () => {
    if (!videoPreview) return;
    setIsAnalyzingVideo(true);
    setVideoResult(null);

    try {
      const result = await analyzeCropVideo({ videoDataUri: videoPreview });
      setVideoResult(result);
    } catch (error) {
      console.error('Video analysis failed:', error);
      toast({
        variant: 'destructive',
        title: 'Video Analysis Failed',
        description: 'The AI model could not process the video. Please try again.',
      });
    } finally {
      setIsAnalyzingVideo(false);
    }
  };

  const handleReset = () => {
    setImageFile(null);
    setImagePreview(null);
    setResult(null);
    setIsCameraOpen(false);
    setCropName('');
    setComparisonState({ isComparing: false, previousAnalysis: null });
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };
  
  const handleVideoReset = () => {
    setVideoFile(null);
    setVideoPreview(null);
    setVideoResult(null);
    setIsRecording(false);
    if (videoInputRef.current) {
      videoInputRef.current.value = '';
    }
  };


  const handleCapture = () => {
    if (videoRef.current) {
      const canvas = document.createElement('canvas');
      canvas.width = videoRef.current.videoWidth;
      canvas.height = videoRef.current.videoHeight;
      const context = canvas.getContext('2d');
      if (context) {
        context.drawImage(videoRef.current, 0, 0, canvas.width, canvas.height);
        const dataUri = canvas.toDataURL('image/jpeg');
        setImagePreview(dataUri);
        if (!comparisonState.isComparing) {
          setResult(null);
        }
      }
      setIsCameraOpen(false);
    }
  };
  
    const handleStartRecording = (stream: MediaStream) => {
    if (stream) {
      mediaRecorderRef.current = new MediaRecorder(stream);
      const chunks: Blob[] = [];
      mediaRecorderRef.current.ondataavailable = (event) => {
        chunks.push(event.data);
      };
      mediaRecorderRef.current.onstop = () => {
        const blob = new Blob(chunks, { type: 'video/webm' });
        const videoUrl = URL.createObjectURL(blob);
        const reader = new FileReader();
        reader.onloadend = () => {
          setVideoPreview(reader.result as string);
        }
        reader.readAsDataURL(blob);
        setVideoResult(null);
        setIsRecording(false);
      };
      mediaRecorderRef.current.start();
    }
  };

  const handleStopRecording = () => {
    if (mediaRecorderRef.current && mediaRecorderRef.current.state === 'recording') {
      mediaRecorderRef.current.stop();
    }
  };

  
  const viewHistoryItem = (item: SavedAnalysis) => {
    setResult(item);
    setImagePreview(item.image);
    setActiveTab('scan');
  }

  const handleStartComparison = (analysis: SavedAnalysis) => {
    setComparisonState({
      isComparing: true,
      previousAnalysis: analysis
    });
    // Reset the image preview for the new photo
    setImagePreview(null);
    setResult(analysis); // Keep displaying the old analysis for context
    setActiveTab('scan');
    // Prompt user to upload a new photo
    toast({
      title: "Ready for Comparison",
      description: "Use the camera or upload a new photo to compare with your previous analysis.",
    });
  }

  const renderInitialState = () => (
     <div
        className="flex flex-col items-center justify-center border-2 border-dashed border-border rounded-lg p-6 md:p-12 space-y-4"
      >
        <Button onClick={() => setIsCameraOpen(true)} size="lg">
          <Camera className="mr-2" />
          Use Camera
        </Button>
        <div className="relative flex items-center text-sm text-muted-foreground w-full max-w-xs">
          <span className="flex-grow border-t"></span>
          <span className="mx-2">OR</span>
          <span className="flex-grow border-t"></span>
        </div>
        <Button onClick={() => fileInputRef.current?.click()} variant="outline">
          <Upload className="mr-2" />
          Upload Image
        </Button>
         <p className="text-sm text-muted-foreground pt-2">
            PNG, JPG, or WEBP
          </p>
        <input
          type="file"
          ref={fileInputRef}
          onChange={handleImageChange}
          className="hidden"
          accept="image/png, image/jpeg, image/webp"
        />
    </div>
  );

  const renderCameraView = () => (
    <div className="space-y-4">
      <div className="relative aspect-video rounded-lg overflow-hidden border bg-black">
         <video ref={videoRef} className="w-full h-full object-cover" autoPlay muted playsInline />
      </div>
      {hasCameraPermission === false && (
         <Alert variant="destructive">
            <AlertTitle>Camera Access Required</AlertTitle>
            <AlertDescription>
              Please allow camera access to use this feature.
            </AlertDescription>
        </Alert>
      )}
       <div className="flex justify-between gap-2">
          <Button onClick={() => setIsCameraOpen(false)} variant="outline">
            Cancel
          </Button>
          <Button onClick={handleCapture} disabled={hasCameraPermission !== true}>
            <Camera className="mr-2" />
            Capture Photo
          </Button>
      </div>
    </div>
  );
  
  const renderComparisonUpload = () => (
     <div className="space-y-4">
        <Alert>
          <GitCompareArrows className="h-4 w-4" />
          <AlertTitle>Comparing Analysis</AlertTitle>
          <AlertDescription>
            Upload or take a new photo to compare with the previous analysis from {comparisonState.previousAnalysis && new Date(comparisonState.previousAnalysis.date).toLocaleDateString()}.
          </AlertDescription>
        </Alert>
        {renderInitialState()}
     </div>
  )

  const renderPreviewState = () => (
    <div className="space-y-4">
       {comparisonState.isComparing && comparisonState.previousAnalysis && (
        <div className="flex gap-4 items-center p-3 rounded-lg border bg-muted/50">
            <Image
                src={comparisonState.previousAnalysis.image}
                alt="Previous analysis"
                width={64}
                height={64}
                className="rounded-md object-cover w-16 h-16"
              />
            <div>
              <p className="text-sm font-semibold">Comparing with previous analysis</p>
              <p className="text-xs text-muted-foreground">{new Date(comparisonState.previousAnalysis.date).toLocaleString()}</p>
            </div>
        </div>
      )}
      <div className="relative group aspect-video rounded-lg overflow-hidden border">
        <Image
          src={imagePreview!}
          alt="Crop preview"
          fill
          className="object-contain"
          sizes="(max-width: 768px) 100vw, 672px"
          data-ai-hint="crop leaf"
        />
        <Button
          variant="destructive"
          size="icon"
          className="absolute top-2 right-2 opacity-0 group-hover:opacity-100 transition-opacity z-10"
          onClick={handleReset}
          aria-label="Remove image"
        >
          <X className="w-4 h-4" />
        </Button>
      </div>
       <div className="space-y-2">
          <label htmlFor="cropName" className="text-sm font-medium text-muted-foreground">
            Crop Name (Optional)
          </label>
          <Input
            id="cropName"
            type="text"
            placeholder="e.g., Tomato, Corn"
            value={cropName}
            onChange={(e) => setCropName(e.target.value)}
            disabled={comparisonState.isComparing}
          />
      </div>
      <Button
        onClick={handleAnalyze}
        disabled={isLoading}
        className="w-full bg-accent text-accent-foreground hover:bg-accent/90"
        size="lg"
      >
        {isLoading ? (
          <>
            <Loader2 className="mr-2 h-5 w-5 animate-spin" />
            {comparisonState.isComparing ? 'Comparing...' : 'Analyzing...'}
          </>
        ) : (
          <>
            {comparisonState.isComparing ? <GitCompareArrows className="mr-2 h-5 w-5" /> : <BarChart className="mr-2 h-5 w-5" />}
            {comparisonState.isComparing ? 'Compare Photos' : 'Analyze Crop'}
          </>
        )}
      </Button>
    </div>
  );

  const renderScanContent = () => {
    if (comparisonState.isComparing && !imagePreview) {
      return renderComparisonUpload();
    }
    if (isCameraOpen) {
      return renderCameraView();
    }
    if (imagePreview) {
      return renderPreviewState();
    }
    return renderInitialState();
  }
  
  const renderVideoInitialState = () => (
    <div className="flex flex-col items-center justify-center border-2 border-dashed border-border rounded-lg p-6 md:p-12 space-y-4">
      <Button onClick={() => setIsRecording(true)} size="lg">
        <VideoIcon className="mr-2" />
        Record Video
      </Button>
      <div className="relative flex items-center text-sm text-muted-foreground w-full max-w-xs">
        <span className="flex-grow border-t"></span>
        <span className="mx-2">OR</span>
        <span className="flex-grow border-t"></span>
      </div>
      <Button onClick={() => videoInputRef.current?.click()} variant="outline">
        <Upload className="mr-2" />
        Upload Video
      </Button>
      <p className="text-sm text-muted-foreground pt-2">MP4, WEBM, or AVI</p>
      <input
        type="file"
        ref={videoInputRef}
        onChange={handleVideoChange}
        className="hidden"
        accept="video/mp4, video/webm, video/avi"
      />
    </div>
  );

  const renderRecordingView = () => (
    <div className="space-y-4">
      <div className="relative aspect-video rounded-lg overflow-hidden border bg-black">
        <video ref={videoRef} className="w-full h-full object-cover" autoPlay muted playsInline />
        <div className="absolute top-2 left-2 bg-destructive text-destructive-foreground px-2 py-1 rounded-md text-xs flex items-center">
            <span className="w-2 h-2 rounded-full bg-white mr-2 animate-pulse"></span>
            REC
        </div>
      </div>
      <Button onClick={handleStopRecording} disabled={!isRecording} className="w-full" variant="destructive">
        <VideoIcon className="mr-2" />
        Stop Recording
      </Button>
    </div>
  );
  
    const renderVideoPreviewState = () => (
    <div className="space-y-4">
      <div className="relative group aspect-video rounded-lg overflow-hidden border">
        <video src={videoPreview!} controls className="w-full h-full object-contain" />
        <Button
          variant="destructive"
          size="icon"
          className="absolute top-2 right-2 opacity-0 group-hover:opacity-100 transition-opacity z-10"
          onClick={handleVideoReset}
          aria-label="Remove video"
        >
          <X className="w-4 h-4" />
        </Button>
      </div>
      <Button
        onClick={handleAnalyzeVideo}
        disabled={isAnalyzingVideo}
        className="w-full bg-accent text-accent-foreground hover:bg-accent/90"
        size="lg"
      >
        {isAnalyzingVideo ? (
          <>
            <Loader2 className="mr-2 h-5 w-5 animate-spin" />
            Analyzing Video...
          </>
        ) : (
          <>
            <Film className="mr-2 h-5 w-5" />
            Analyze Video
          </>
        )}
      </Button>
    </div>
  );


  const renderVideoContent = () => {
    if (isRecording) {
      return renderRecordingView();
    }
    if (videoPreview) {
      return renderVideoPreviewState();
    }
    return renderVideoInitialState();
  };



  return (
    <div className="flex flex-col min-h-screen bg-background font-body">
      <header className="p-4 border-b border-border shadow-sm bg-card/80 backdrop-blur-sm sticky top-0 z-20">
        <div className="container mx-auto flex items-center gap-3">
          <Icons.Logo className="w-8 h-8 text-primary" />
          <h1 className="text-xl sm:text-2xl font-bold font-headline text-foreground">
            CropSafe
          </h1>
        </div>
      </header>

      <main className="flex-grow container mx-auto p-4 md:p-8 flex flex-col items-center">
        <div className="w-full max-w-6xl">
          {result || isLoading || activeTab !== 'scan' || videoResult || isAnalyzingVideo ? (
            <div className="flex flex-col items-center w-full">
              <div className="w-full max-w-2xl">
                <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
                  <TabsList className="grid w-full grid-cols-5">
                    <TabsTrigger value="scan">
                      <BarChart className="mr-2"/>
                      Image
                    </TabsTrigger>
                    <TabsTrigger value="video">
                      <Video className="mr-2"/>
                      Video
                    </TabsTrigger>
                    <TabsTrigger value="history">
                      <History className="mr-2"/>
                      History
                    </TabsTrigger>
                    <TabsTrigger value="insights">
                      <MapPin className="mr-2"/>
                      Insights
                    </TabsTrigger>
                     <TabsTrigger value="community">
                      <Users className="mr-2"/>
                      Community
                    </TabsTrigger>
                  </TabsList>
                  <TabsContent value="scan">
                    <Card className="w-full overflow-hidden shadow-lg mt-4">
                      <CardContent className="p-4 md:p-6">
                        {renderScanContent()}
                      </CardContent>
                    </Card>
                  </TabsContent>
                   <TabsContent value="video">
                    <Card className="w-full overflow-hidden shadow-lg mt-4">
                      <CardContent className="p-4 md:p-6">
                        {renderVideoContent()}
                      </CardContent>
                    </Card>
                  </TabsContent>
                  <TabsContent value="history">
                     <AnalysisHistory history={history} onSelect={viewHistoryItem} onCompare={handleStartComparison}/>
                  </TabsContent>
                   <TabsContent value="insights">
                     <LocationInsights insights={locationInsights} isLoading={isLoadingInsights} />
                  </TabsContent>
                  <TabsContent value="community">
                     <CommunityHub />
                  </TabsContent>
                </Tabs>
              </div>
              {isLoading && activeTab === 'scan' && <AnalysisSkeleton />}
              {result && activeTab === 'scan' && <AnalysisResult result={result} onReset={handleReset} onCompare={handleStartComparison}/>}
              {isAnalyzingVideo && activeTab === 'video' && <AnalysisSkeleton />}
              {videoResult && activeTab === 'video' && <VideoAnalysisResult result={videoResult} onReset={handleVideoReset} />}

            </div>
          ) : (
            <div className="grid md:grid-cols-2 gap-8 md:gap-16 items-center animate-in fade-in-50 duration-500">
              <div className="space-y-4 text-center md:text-left">
                <h2 className="text-3xl md:text-5xl font-bold text-foreground font-headline tracking-tighter">
                  AI-Powered Crop Health Analysis
                </h2>
                <p className="text-muted-foreground md:text-lg max-w-lg mx-auto md:mx-0">
                  Instantly detect diseases, assess crop health, and get actionable insights to protect your harvest. Use images or video to get a complete picture.
                </p>
                <div className="relative rounded-lg overflow-hidden mt-8 hidden md:block">
                  <Image
                    src="https://picsum.photos/600/400"
                    alt="Healthy crops"
                    width={600}
                    height={400}
                    className="object-cover w-full"
                    data-ai-hint="healthy crops field"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-background via-background/50 to-transparent" />
                </div>
              </div>
              <div className="w-full">
                <Card className="w-full overflow-hidden shadow-lg">
                   <CardContent className="p-0">
                     <Tabs defaultValue="scan" className="w-full">
                      <TabsList className="grid w-full grid-cols-2 rounded-t-lg rounded-b-none">
                        <TabsTrigger value="scan">
                          <BarChart className="mr-2"/>
                          Image Analysis
                        </TabsTrigger>
                        <TabsTrigger value="video">
                          <Video className="mr-2"/>
                          Video Analysis
                        </TabsTrigger>
                      </TabsList>
                      <TabsContent value="scan" className="p-4 md:p-6">
                        {renderScanContent()}
                      </TabsContent>
                      <TabsContent value="video" className="p-4 md:p-6">
                        {renderVideoContent()}
                      </TabsContent>
                    </Tabs>
                  </CardContent>
                </Card>
              </div>
            </div>
          )}
        </div>
      </main>
      <footer className="p-4 text-center text-sm text-muted-foreground">
        © {new Date().getFullYear()} CropSafe. AI analysis is for informational
        purposes only.
      </footer>
    </div>
  );
}
