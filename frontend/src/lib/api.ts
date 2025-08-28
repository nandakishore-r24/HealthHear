const BACKEND_URL = "https://5500b578e745.ngrok-free.app"; 

export async function sendAudio(file: File, numSpeakers: number = 3, generateSummary: boolean = false, forceLanguage: string | null = null) {
  const formData = new FormData();
  formData.append("file", file);
  formData.append("num_speakers", numSpeakers.toString());
  formData.append("generate_summary", String(generateSummary));
  if (forceLanguage) formData.append("force_language", forceLanguage);

  const response = await fetch(`${BACKEND_URL}/process-audio/`, {
    method: "POST",
    body: formData,
    headers: {
      "ngrok-skip-browser-warning": "true"
    }
  });

  if (!response.ok) {
    const errorText = await response.text();
    throw new Error(`HTTP error! status: ${response.status} - ${errorText}`);
  }

  return response.json();
}

export async function summarizeTranscript(transcript: any) {
  try {
    const response = await fetch(`${BACKEND_URL}/summarize-transcript/`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'ngrok-skip-browser-warning': 'true'
      },
      body: JSON.stringify(transcript)
    });

    if (!response.ok) {
      const errorText = await response.text();
      throw new Error(`HTTP error! status: ${response.status} - ${errorText}`);
    }

    const data = await response.json();
    return data;
  } catch (error) {
    console.error('API call failed:', error);
    throw error;
  }
}

export function setBackendUrl(url: string) {
  // This would be better implemented with environment variables
  console.log('Backend URL would be set to:', url);
}