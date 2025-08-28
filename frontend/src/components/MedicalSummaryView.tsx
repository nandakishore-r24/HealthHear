import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Activity, FileText, List, Pill, Stethoscope, Calendar } from "lucide-react";

interface MedicalSummaryProps {
  summary: string;
}

export default function MedicalSummaryView({ summary }: MedicalSummaryProps) {
  // Process the summary text to find sections
  const sections = summary.split(/\d+\.\s+/).filter(Boolean);
  
  const renderSection = (title: string, content: string, icon: React.ReactNode) => (
    <Card className="mb-4">
      <CardHeader className="pb-2">
        <CardTitle className="text-sm font-medium flex items-center gap-2">
          {icon}
          {title}
        </CardTitle>
      </CardHeader>
      <CardContent className="pt-0">
        <p className="text-gray-800">{content}</p>
      </CardContent>
    </Card>
  );
  
  return (
    <div className="space-y-4">
      <h3 className="text-lg font-semibold flex items-center gap-2">
        <Stethoscope className="h-5 w-5" />
        Medical Analysis
      </h3>
      
      <ScrollArea className="h-96 w-full">
        <div className="space-y-4 p-1">
          {sections[0] && renderSection("Patient Symptoms", sections[0], <Activity className="h-4 w-4" />)}
          {sections[1] && renderSection("Patient History", sections[1], <FileText className="h-4 w-4" />)}
          {sections[2] && renderSection("Possible Diagnoses", sections[2], <Stethoscope className="h-4 w-4" />)}
          {sections[3] && renderSection("Recommended Tests", sections[3], <List className="h-4 w-4" />)}
          {sections[4] && renderSection("Treatment Plan", sections[4], <Pill className="h-4 w-4" />)}
          {sections[5] && renderSection("Follow-up Plan", sections[5], <Calendar className="h-4 w-4" />)}
          {sections[6] && renderSection("Key Concerns", sections[6], <Activity className="h-4 w-4" />)}
          {sections[7] && renderSection("Summary", sections[7], <FileText className="h-4 w-4" />)}
        </div>
      </ScrollArea>
    </div>
  );
}