/* filepath: e:\BotCode\healthhear\frontend\src\components\UploadForm.tsx */
"use client";

import { useState, useRef } from "react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { Slider } from "@/components/ui/slider";
import { Label } from "@/components/ui/label";
import { Upload, FileAudio, X } from "lucide-react";
import { sendAudio } from "@/lib/api";
import { Checkbox } from "@/components/ui/checkbox";

interface UploadFormProps {
  onResult: (data: any) => void;
}

export default function UploadForm({ onResult }: UploadFormProps) {
  // State
  const [file, setFile] = useState<File | null>(null);
  const [numSpeakers, setNumSpeakers] = useState<number>(3);
  const [progress, setProgress] = useState<number>(0);
  const [isProcessing, setIsProcessing] = useState<boolean>(false);
  const [generateSummary, setGenerateSummary] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);
  
  // Refs
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Reset the form
  const resetForm = () => {
    setFile(null);
    setProgress(0);
    setIsProcessing(false);
    setError(null);
    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  };

  // Handle file selection
  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const selectedFile = e.target.files?.[0];
    
    if (selectedFile) {
      if (!selectedFile.type.includes('audio')) {
        setError("Please select an audio file");
        return;
      }
      
      setFile(selectedFile);
      setError(null);
    }
  };

  // Simulate progress for UX purposes
  const simulateProgress = () => {
    setProgress(0);
    const interval = setInterval(() => {
      setProgress(prev => {
        if (prev >= 95) {
          clearInterval(interval);
          return prev;
        }
        return prev + (95 - prev) * 0.1;
      });
    }, 300);
    
    return interval;
  };

  // Handle form submission
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!file) {
      setError("Please select an audio file first");
      return;
    }
    
    setIsProcessing(true);
    const progressInterval = simulateProgress();
    
    try {
      const result = await sendAudio(file, numSpeakers, generateSummary);
      clearInterval(progressInterval);
      setProgress(100);
      
      onResult(result);
      
      // Reset form after a short delay to show 100% completion
      setTimeout(resetForm, 1000);
    } catch (err) {
      clearInterval(progressInterval);
      setIsProcessing(false);
      setError(`Error: ${err instanceof Error ? err.message : 'Unknown error'}`);
    }
  };

  // Render
  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      {/* File upload section */}
      <div className="space-y-4">
        <div 
          className={`border-2 border-dashed rounded-lg p-6 text-center cursor-pointer transition-colors
            ${file ? 'bg-blue-50 border-blue-300' : 'hover:bg-slate-50 border-slate-300'}`}
          onClick={() => fileInputRef.current?.click()}
        >
          {file ? (
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-2 text-left">
                <FileAudio className="h-6 w-6 text-blue-500" />
                <div>
                  <p className="text-sm font-medium">{file.name}</p>
                  <p className="text-xs text-slate-500">
                    {(file.size / 1024 / 1024).toFixed(2)} MB
                  </p>
                </div>
              </div>
              <Button 
                type="button" 
                variant="ghost" 
                size="sm" 
                className="text-slate-500 hover:text-red-500"
                onClick={(e) => {
                  e.stopPropagation();
                  resetForm();
                }}
                disabled={isProcessing}
              >
                <X className="h-4 w-4" />
              </Button>
            </div>
          ) : (
            <div className="space-y-2">
              <Upload className="h-8 w-8 mx-auto text-slate-400" />
              <p className="text-sm font-medium">Click to upload an audio file</p>
              <p className="text-xs text-slate-500">MP3, WAV, or other audio formats</p>
            </div>
          )}
          <input 
            ref={fileInputRef}
            type="file" 
            accept="audio/*"
            className="hidden" 
            onChange={handleFileChange}
            disabled={isProcessing}
          />
        </div>
        
        {error && (
          <div className="text-sm text-red-500 mt-1">
            {error}
          </div>
        )}
      </div>
      
      {/* Number of speakers */}
      <div className="space-y-2">
        <div className="flex justify-between items-center">
          <Label htmlFor="speakers" className="text-sm">Number of Speakers: {numSpeakers}</Label>
        </div>
        <Slider 
          id="speakers"
          value={[numSpeakers]}
          min={2}
          max={6}
          step={1}
          onValueChange={(value) => setNumSpeakers(value[0])}
          disabled={isProcessing}
          className="py-2"
        />
        <div className="flex justify-between text-xs text-slate-500">
          <span>2</span>
          <span>3</span>
          <span>4</span>
          <span>5</span>
          <span>6</span>
        </div>
      </div>
      
      {/* Summary generation option */}
      <div className="space-y-2">
        <div className="flex items-center space-x-2">
          <Checkbox 
            id="generate-summary" 
            checked={generateSummary}
            onCheckedChange={(checked) => setGenerateSummary(checked === true)}
            disabled={isProcessing}
          />
          <Label 
            htmlFor="generate-summary"
            className="text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70"
          >
            Generate Medical Summary with AI
          </Label>
        </div>
        <p className="text-xs text-slate-500">
          Uses AI to analyze the conversation and extract key medical information
        </p>
      </div>
      
      {/* Submit button */}
      <Button 
        type="submit" 
        className="w-full"
        disabled={isProcessing || !file}
      >
        {isProcessing ? 'Processing...' : 'Process Audio'}
      </Button>
      
      {/* Progress bar */}
      {isProcessing && (
        <div className="space-y-2">
          <Progress value={progress} className="h-2" />
          <p className="text-xs text-center text-slate-500">
            {progress < 100 
              ? 'Analyzing audio...' 
              : 'Analysis complete!'}
          </p>
        </div>
      )}
    </form>
  );
}