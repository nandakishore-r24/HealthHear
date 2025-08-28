/* filepath: e:\BotCode\healthhear\frontend\src\components\TranscriptView.tsx */
"use client";

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Separator } from "@/components/ui/separator";
import { Copy, Download, User, Clock } from "lucide-react";
import { useToast } from "@/hooks/use-toast";

interface Segment {
  start: number;
  end: number;
  speaker: string;
  text: string;
}

interface TranscriptData {
  language: string;
  num_speakers: number;
  segments: Segment[];
  diarization_segments?: any[];
}

interface TranscriptViewProps {
  data: {
    result?: TranscriptData;
  } & TranscriptData;
}

export default function TranscriptView({ data }: TranscriptViewProps) {
  const { toast } = useToast();

  // Handle both response formats
  const actualData = data.result || data;

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = Math.floor(seconds % 60);
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  const getSpeakerColor = (speaker: string) => {
    // Simple color assignment based on speaker number
    const speakerNum = speaker.replace('SPEAKER_', '');
    const colors = [
      'border-l-blue-500 bg-blue-50',    // SPEAKER_00
      'border-l-green-500 bg-green-50',  // SPEAKER_01  
      'border-l-purple-500 bg-purple-50', // SPEAKER_02
      'border-l-orange-500 bg-orange-50', // SPEAKER_03
      'border-l-pink-500 bg-pink-50',     // SPEAKER_04
      'border-l-gray-500 bg-gray-50'      // Others
    ];
    return colors[parseInt(speakerNum)] || 'border-l-gray-400 bg-gray-50';
  };

  const copyToClipboard = async () => {
    const text = actualData.segments
      .map(segment => `${segment.speaker}: ${segment.text}`)
      .join('\n\n');
    
    try {
      await navigator.clipboard.writeText(text);
      toast({
        title: "Copied to clipboard",
        description: "The transcript has been copied to your clipboard",
      });
    } catch (err) {
      toast({
        title: "Copy failed",
        description: "Unable to copy to clipboard",
        variant: "destructive",
      });
    }
  };

  const downloadTranscript = () => {
    const text = actualData.segments
      .map(segment => 
        `[${formatTime(segment.start)} - ${formatTime(segment.end)}] ${segment.speaker}: ${segment.text}`
      )
      .join('\n\n');
    
    const blob = new Blob([text], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `healthhear-transcript-${new Date().toISOString().slice(0, 10)}.txt`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  const uniqueSpeakers = Array.from(new Set(actualData.segments.map(s => s.speaker)));

  return (
    <div className="space-y-4">
      {/* Header with Actions */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <User className="h-4 w-4" />
          <span className="text-sm font-medium">
            {uniqueSpeakers.length} Speaker{uniqueSpeakers.length !== 1 ? 's' : ''}
          </span>
          {uniqueSpeakers.map(speaker => (
            <Badge key={speaker} variant="outline" className="text-xs">
              {speaker}
            </Badge>
          ))}
        </div>
        <div className="flex gap-2">
          <Button variant="outline" size="sm" onClick={copyToClipboard}>
            <Copy className="h-4 w-4 mr-1" />
            Copy
          </Button>
          <Button variant="outline" size="sm" onClick={downloadTranscript}>
            <Download className="h-4 w-4 mr-1" />
            Download
          </Button>
        </div>
      </div>

      {/* Transcript */}
      <ScrollArea className="h-96 w-full border rounded-lg">
        <div className="p-4 space-y-4">
          {actualData.segments?.map((segment, index) => (
            <div key={index}>
              <Card className={`${getSpeakerColor(segment.speaker)} border-l-4`}>
                <CardHeader className="pb-2">
                  <div className="flex items-center justify-between">
                    <CardTitle className="text-sm font-medium flex items-center gap-2">
                      <User className="h-4 w-4" />
                      {segment.speaker}
                    </CardTitle>
                    <div className="flex items-center gap-2 text-xs text-muted-foreground">
                      <Clock className="h-3 w-3" />
                      {formatTime(segment.start)} - {formatTime(segment.end)}
                    </div>
                  </div>
                </CardHeader>
                <CardContent className="pt-0">
                  <p className="text-gray-800 leading-relaxed">{segment.text}</p>
                </CardContent>
              </Card>
              {index < actualData.segments.length - 1 && <Separator className="my-2" />}
            </div>
          ))}
        </div>
      </ScrollArea>

      {/* Summary */}
      <Card>
        <CardHeader>
          <CardTitle className="text-sm">Session Summary</CardTitle>
        </CardHeader>
        <CardContent className="text-sm text-gray-600">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <div>
              <p className="font-medium">Duration</p>
              <p>{formatTime(actualData.segments[actualData.segments.length - 1]?.end || 0)}</p>
            </div>
            <div>
              <p className="font-medium">Segments</p>
              <p>{actualData.segments.length}</p>
            </div>
            <div>
              <p className="font-medium">Language</p>
              <p>{actualData.language?.toUpperCase() || 'AUTO'}</p>
            </div>
            <div>
              <p className="font-medium">Speakers</p>
              <p>{actualData.num_speakers}</p>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}