"use client";
import { useState } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import MedicalSummaryView from "@/components/MedicalSummaryView";
import TranscriptView from "@/components/TranscriptView";
import UploadForm from "@/components/UploadForm";
import { Badge } from "@/components/ui/badge";
import { AlertCircle, FileText, Stethoscope } from "lucide-react";

interface Segment {
  start: number;
  end: number;
  speaker: string;
  text: string;
}

interface TranscriptData {
  language: string;
  language_confidence?: number;
  num_speakers: number;
  detected_speakers?: number;
  requested_speakers?: number;
  detection_method?: string;
  decision_reason?: string;
  segments: Segment[];
  total_segments?: number;
  medical_summary?: string | null;
  summary_error?: string | null;
}

function normalizeIncoming(data: any): TranscriptData {
  // If nested
  if (data && data.transcript && data.transcript.segments) {
    const flat = { ...data.transcript };
    if (data.medical_summary && !flat.medical_summary) flat.medical_summary = data.medical_summary;
    return flat;
  }
  return data;
}

export default function Home() {
  const [transcript, setTranscript] = useState<TranscriptData | null>(null);

  const handleResult = (data: any) => {
    const normalized = normalizeIncoming(data);
    setTranscript(normalized);
  };

  const langDisplay = transcript?.language
    ? (transcript.language || "unknown").toUpperCase()
    : "UNKNOWN";

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100 p-6">
      <div className="max-w-6xl mx-auto space-y-8">
        <header className="mb-8">
          <h1 className="text-3xl font-bold text-slate-800 mb-2 flex items-center">
            <Stethoscope className="h-8 w-8 mr-2 text-blue-600" />
            HealthHear
          </h1>
          <p className="text-slate-600">
            Advanced medical conversation transcription with AI-powered analysis
          </p>
        </header>

        <div className="grid grid-cols-1 gap-8 md:grid-cols-3">
          <div className="md:col-span-1">
            <div className="sticky top-6">
              <Card className="shadow-md">
                <CardHeader className="bg-slate-50">
                  <CardTitle className="text-xl">Upload Audio</CardTitle>
                  <CardDescription>
                    Select an audio file of a medical consultation
                  </CardDescription>
                </CardHeader>
                <CardContent className="p-6">
                  <UploadForm onResult={handleResult} />
                </CardContent>
              </Card>
            </div>
          </div>
          
          <div className="md:col-span-2">
            <Card className="shadow-md">
              <CardHeader className="border-b bg-white">
                <div className="flex justify-between items-start">
                  <div>
                    <CardTitle className="text-xl flex items-center">
                      <FileText className="h-5 w-5 mr-2 text-blue-600" />
                      Transcription Results
                    </CardTitle>
                    <CardDescription className="mt-1">
                      {transcript ? (
                        <div className="flex flex-wrap gap-2 items-center mt-2">
                          <Badge variant="outline" className="font-normal">
                            {transcript.num_speakers} speakers
                          </Badge>
                          <Badge variant="outline" className="font-normal">
                            {langDisplay}
                          </Badge>
                          {transcript.language_confidence != null && (
                            <Badge variant="outline" className="font-normal">
                              {Math.round((transcript.language_confidence || 0) * 100)}% confidence
                            </Badge>
                          )}
                        </div>
                      ) : (
                        "Upload an audio file to see transcription results"
                      )}
                    </CardDescription>
                  </div>
                </div>
              </CardHeader>
              <CardContent className="p-0">
                {transcript ? (
                  <Tabs defaultValue="transcript" className="w-full">
                    <TabsList className="w-full rounded-none border-b p-0 bg-slate-50">
                      <TabsTrigger 
                        value="transcript" 
                        className="flex-1 rounded-none border-r data-[state=active]:bg-white"
                      >
                        <FileText className="h-4 w-4 mr-2" />
                        Transcript
                      </TabsTrigger>
                      {transcript.medical_summary && (
                        <TabsTrigger 
                          value="summary" 
                          className="flex-1 rounded-none border-r data-[state=active]:bg-white"
                        >
                          <Stethoscope className="h-4 w-4 mr-2" />
                          Medical Summary
                        </TabsTrigger>
                      )}
                      {transcript.summary_error && !transcript.medical_summary && (
                        <TabsTrigger 
                          value="error" 
                          className="flex-1 rounded-none data-[state=active]:bg-white"
                        >
                          <AlertCircle className="h-4 w-4 mr-2" />
                          Summary Error
                        </TabsTrigger>
                      )}
                    </TabsList>
                    <TabsContent value="transcript" className="p-6">
                      <TranscriptView data={transcript} />
                    </TabsContent>
                    <TabsContent value="summary" className="p-6">
                      {transcript.medical_summary && (
                        <MedicalSummaryView summary={transcript.medical_summary} />
                      )}
                    </TabsContent>
                    <TabsContent value="error" className="p-6">
                      <div className="rounded-md bg-red-50 p-4 border border-red-200">
                        <div className="flex items-start">
                          <AlertCircle className="h-5 w-5 text-red-500 mt-0.5 mr-3" />
                          <div>
                            <h3 className="text-sm font-medium text-red-800 mb-1">
                              Summary Generation Failed
                            </h3>
                            <pre className="text-sm text-red-700 whitespace-pre-wrap">
                              {transcript.summary_error}
                            </pre>
                          </div>
                        </div>
                      </div>
                    </TabsContent>
                  </Tabs>
                ) : (
                  <div className="flex items-center justify-center h-64 bg-slate-50/50">
                    <div className="text-center p-6">
                      <FileText className="h-12 w-12 mx-auto mb-4 text-slate-300" />
                      <p className="text-slate-500 mb-1">No transcript yet</p>
                      <p className="text-sm text-slate-400">Upload an audio file to get started</p>
                    </div>
                  </div>
                )}
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
}
