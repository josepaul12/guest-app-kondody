import React, { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { MessageSquare, Mic, MicOff, Volume2, X } from 'lucide-react';
import Header from '../components/Header';
import Footer from '../components/Footer';
import { useAppContext } from '../contexts/AppContext';
import { PLACEHOLDER_IMAGES, getImageWithFallback } from '../utils/paramUtils';
import { ApiService } from '../services/api';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from '../components/ui/dialog';
import { Button } from '../components/ui/button';
import { Textarea } from '../components/ui/textarea';


// Type declarations for Speech Recognition API
interface SpeechRecognition extends EventTarget {
  continuous: boolean;
  interimResults: boolean;
  lang: string;
  start(): void;
  stop(): void;
  onresult: ((event: SpeechRecognitionEvent) => void) | null;
  onerror: ((event: SpeechRecognitionErrorEvent) => void) | null;
}

interface SpeechRecognitionEvent {
  resultIndex: number;
  results: SpeechRecognitionResultList;
}

interface SpeechRecognitionResultList {
  length: number;
  item(index: number): SpeechRecognitionResult;
  [index: number]: SpeechRecognitionResult;
}

interface SpeechRecognitionResult {
  isFinal: boolean;
  [index: number]: SpeechRecognitionAlternative;
}

interface SpeechRecognitionAlternative {
  transcript: string;
  confidence: number;
}

interface SpeechRecognitionErrorEvent {
  error: string;
}

declare global {
  interface Window {
    SpeechRecognition: new () => SpeechRecognition;
    webkitSpeechRecognition: new () => SpeechRecognition;
  }
}

interface ComplaintData {
  comment: string;
  description: string;
  isRecording: boolean;
  audioBlob: Blob | null;
  transcribedText: string;
  isTranscribing: boolean;
  isConverting: boolean;
}

const ComplaintsPage: React.FC = () => {
  const navigate = useNavigate();
  const { timelineId, reservationId, crmId, companyId, siteId, roomNumber, propertyName } = useAppContext();
  const [backgroundImage, setBackgroundImage] = useState(PLACEHOLDER_IMAGES.HOME);
  const [complaintData, setComplaintData] = useState<ComplaintData>({
    comment: '',
    description: '',
    isRecording: false,
    audioBlob: null,
    transcribedText: '',
    isTranscribing: false,
    isConverting: false,
  });

  // Modal states
  const [showComplaintModal, setShowComplaintModal] = useState(false);
  const [showThankYouModal, setShowThankYouModal] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Voice recording refs
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const audioChunksRef = useRef<Blob[]>([]);
  const recognitionRef = useRef<any>(null);

  useEffect(() => {
    const loadBackgroundImage = async () => {
      const folder = timelineId
        ? `${import.meta.env.BASE_URL}assets/${timelineId}`
        : `${import.meta.env.BASE_URL}assets/default`;
      try {
        const imagePath = await getImageWithFallback(
          folder,
          'splashScreen',
          PLACEHOLDER_IMAGES.HOME
        );
        setBackgroundImage(imagePath);
      } catch (error) {
        console.error('Error loading background image:', error);
        setBackgroundImage(PLACEHOLDER_IMAGES.HOME);
      }
    };
    
    loadBackgroundImage();


  }, [timelineId]);

  const startRecording = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      mediaRecorderRef.current = new MediaRecorder(stream);
      audioChunksRef.current = [];

      mediaRecorderRef.current.ondataavailable = (event) => {
        audioChunksRef.current.push(event.data);
      };

      mediaRecorderRef.current.onstop = () => {
        const audioBlob = new Blob(audioChunksRef.current, { type: 'audio/wav' });
        setComplaintData(prev => ({ ...prev, audioBlob }));
        stream.getTracks().forEach(track => track.stop());
        // Send audio to server for conversion
        sendAudioToServer(audioBlob);
      };

      mediaRecorderRef.current.start();
      setComplaintData(prev => ({ ...prev, isRecording: true }));


    } catch (error) {
      console.error('Error starting recording:', error);
      alert('Unable to access microphone. Please check permissions.');
    }
  };

  const stopRecording = () => {
    if (mediaRecorderRef.current && mediaRecorderRef.current.state === 'recording') {
      mediaRecorderRef.current.stop();
    }
    setComplaintData(prev => ({ ...prev, isRecording: false }));
  };

  const sendAudioToServer = async (audioBlob: Blob) => {
    setComplaintData(prev => ({ ...prev, isConverting: true }));
    
    try {
      // Step 1: Upload the audio file
      const formData = new FormData();
      formData.append('file', audioBlob, 'recording.wav');

      const uploadResponse = await fetch('https://demo.experience.instio.co/api/general/upload', {
        method: 'POST',
        body: formData,
      });

      if (!uploadResponse.ok) {
        throw new Error('Failed to upload audio file');
      }

      const uploadResult = await uploadResponse.json();
      console.log('Audio uploaded successfully:', uploadResult);

      // Step 2: Convert voice to text using the voice-to-text API
      const voiceToTextPayload = {
        filename: uploadResult.data, // Use the filename from upload response
        companyId: companyId || '',
        siteId: siteId || ''
      };

      const voiceToTextResponse = await fetch('https://demo.experience.instio.co/api/agent/voice-to-text', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(voiceToTextPayload),
      });

      if (voiceToTextResponse.ok) {
        const voiceToTextResult = await voiceToTextResponse.json();
        console.log('Voice to text result:', voiceToTextResult);
        
        if (voiceToTextResult.data) {
          let translatedText = voiceToTextResult.data;
          
          // Handle case where data is a JSON string like '{"text":"value"}'
          if (typeof translatedText === 'string') {
            try {
              const parsed = JSON.parse(translatedText);
              if (parsed && typeof parsed === 'object' && parsed.text) {
                translatedText = parsed.text;
              }
            } catch (e) {
              // If JSON parsing fails, try to extract text manually
              const textMatch = translatedText.match(/"text":"([^"]+)"/);
              if (textMatch) {
                translatedText = textMatch[1];
              }
            }
          }
          
          // Extract text from JSON object if it's already parsed
          if (typeof translatedText === 'object' && translatedText.text) {
            translatedText = translatedText.text;
          }
          
          setComplaintData(prev => ({
            ...prev,
            transcribedText: translatedText,
            comment: translatedText,
            isConverting: false
          }));
        } else {
          console.log('No text found in voice-to-text response:', voiceToTextResult);
          setComplaintData(prev => ({ ...prev, isConverting: false }));
          alert('Voice was uploaded but no text was generated. Please try typing your complaint instead.');
        }
      } else {
        throw new Error('Failed to convert voice to text');
      }
    } catch (error) {
      console.error('Error processing audio:', error);
      setComplaintData(prev => ({ ...prev, isConverting: false }));
      alert('Failed to process audio. Please try typing your complaint instead.');
    }
  };

  const clearRecording = () => {
    setComplaintData(prev => ({
      ...prev,
      audioBlob: null,
      transcribedText: '',
      comment: '',
      isConverting: false
    }));
  };

  const handleSubmit = async () => {
    if (!complaintData.comment.trim()) {
      alert('Please provide a complaint description');
      return;
    }

    setIsSubmitting(true);
    try {
             const payload = {
         comment: complaintData.comment,
         companyId: companyId || "",
         siteId: siteId || "",
         description: complaintData.comment,
         guestReferenceId: crmId || "",
         initiatedById: crmId || "",
         location: roomNumber || "",
         notifyCustomer: true,
         priority: 5,
         referenceId: reservationId || "",
         service: "Complaint",
         source: "PMS",
         timelineId: timelineId || "",
         workOrderType: "COMPLAINT",
       };

      const response = await ApiService.workOrder.submitWorkOrder(payload, crmId || "");
      
      if (response.code === 200) {
        setShowComplaintModal(false);
        setShowThankYouModal(true);
        console.log('Complaint submitted successfully:', response);
      } else {
        console.error('Failed to submit complaint:', response);
        alert('Failed to submit complaint. Please try again.');
      }
    } catch (error) {
      console.error('Error submitting complaint:', error);
      alert('Failed to submit complaint. Please try again.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleStartComplaint = () => {
    setShowComplaintModal(true);
  };

  const handleCloseThankYou = () => {
    setShowThankYouModal(false);
    // Reset complaint data for next use
    setComplaintData({
      comment: '',
      description: '',
      isRecording: false,
      audioBlob: null,
      transcribedText: '',
      isTranscribing: false,
      isConverting: false,
    });
  };

  return (
    <div className="app-container">
      <Header />
      
      {/* Main Content with Background Image */}
      <main 
        className="main-content relative flex items-center justify-center min-h-screen"
        style={{
          backgroundImage: `linear-gradient(rgba(0, 0, 0, 0.8), rgba(0, 0, 0, 0.8)), url(${backgroundImage})`,
          backgroundSize: 'cover',
          backgroundPosition: 'center',
          backgroundRepeat: 'no-repeat',
        }}
      >
        <div className="text-center text-white p-6 max-w-md mx-auto">
          <div className="mb-8">
            <img 
              src={`${import.meta.env.BASE_URL}assets/images/instant feedback.svg`}
              alt="Complaints"
              className="w-24 h-24 mx-auto mb-4"
            />
            <h1 className="text-3xl font-bold mb-2">Report an Issue</h1>
            <p className="text-lg opacity-90">
              Having any issues during your stay at {propertyName}?
            </p>
          </div>

          <Button 
            onClick={handleStartComplaint}
            className="bg-red-600 text-white hover:bg-red-700 px-8 py-3 text-lg font-semibold rounded-full"
          >
            <MessageSquare className="mr-2 h-5 w-5" />
            Report Issue
          </Button>

          <div className="mt-8 text-sm opacity-75">
            <p>We're here to help resolve any concerns</p>
            <p>you may have during your stay</p>
          </div>
        </div>
      </main>

      <Footer />

      {/* Main Complaint Modal */}
      <Dialog open={showComplaintModal} onOpenChange={setShowComplaintModal}>
        <DialogContent className="sm:max-w-md max-h-[90vh] overflow-hidden">
          <DialogHeader>
            <DialogTitle className="text-center text-lg">
              Report an Issue at {propertyName}
            </DialogTitle>
            <DialogDescription className="text-center">
              Please describe the issue you're experiencing. You can type or use voice recording which will be automatically converted to English.
            </DialogDescription>
          </DialogHeader>
          
          <div className="space-y-3 my-4 overflow-y-auto max-h-[60vh] pr-2">
                          {/* Voice Recording Section */}
              <div className="space-y-2">
              <div className="flex items-center justify-between">
                <h3 className="text-sm font-medium text-gray-700">Voice Recording</h3>
                <div className="flex items-center space-x-2">
                  {complaintData.isRecording && (
                    <div className="flex items-center space-x-1">
                      <div className="w-2 h-2 bg-red-500 rounded-full animate-pulse"></div>
                      <span className="text-xs text-red-500">Recording...</span>
                    </div>
                  )}
                </div>
              </div>


              
              <div className="flex items-center space-x-3">
                <Button
                  type="button"
                  onClick={complaintData.isRecording ? stopRecording : startRecording}
                  className={`flex-1 py-2 ${
                    complaintData.isRecording
                      ? 'bg-red-600 text-white hover:bg-red-700'
                      : 'bg-blue-600 text-white hover:bg-blue-700'
                  }`}
                  disabled={isSubmitting}
                >
                  {complaintData.isRecording ? (
                    <>
                      <MicOff className="mr-2 h-4 w-4" />
                      Stop Recording
                    </>
                  ) : (
                    <>
                      <Mic className="mr-2 h-4 w-4" />
                      Start Recording
                    </>
                  )}
                </Button>
                
                {complaintData.audioBlob && (
                  <Button
                    type="button"
                    onClick={clearRecording}
                    variant="outline"
                    className="px-3 py-2"
                    disabled={isSubmitting}
                  >
                    <X className="h-4 w-4" />
                  </Button>
                )}
              </div>



              {/* Language Conversion Loading */}
              {complaintData.isConverting && (
                <div className="bg-blue-50 p-3 rounded-lg">
                  <div className="flex items-center space-x-2">
                    <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-blue-600"></div>
                    <span className="text-sm text-blue-700">Converting voice to English...</span>
                  </div>
                </div>
              )}

              {/* Transcribed Text Display */}
              {/* {complaintData.transcribedText && !complaintData.isConverting && (
                <div className="bg-blue-50 p-3 rounded-lg">
                  <p className="text-sm text-blue-800">{complaintData.transcribedText}</p>
                </div>
              )} */}
            </div>

                          {/* Text Input Section */}
              <div className="space-y-2">
              <h3 className="text-sm font-medium text-gray-700">Or Type Your Complaint</h3>
                             <Textarea
                 placeholder="Describe the issue you're experiencing..."
                 value={complaintData.comment}
                 onChange={(e) => setComplaintData(prev => ({ ...prev, comment: e.target.value }))}
                 className="min-h-[80px] resize-none"
                 disabled={isSubmitting}
               />
            </div>

            

            <Button
              onClick={handleSubmit}
              disabled={!complaintData.comment.trim() || isSubmitting}
              className={`w-full py-2 ${
                complaintData.comment.trim() && !isSubmitting
                  ? 'bg-red-600 text-white hover:bg-red-700'
                  : 'bg-gray-300 text-gray-500 cursor-not-allowed'
              }`}
            >
              {isSubmitting ? 'Submitting...' : 'Submit Complaint'}
            </Button>
          </div>
        </DialogContent>
      </Dialog>

      {/* Thank You Modal */}
      <Dialog open={showThankYouModal} onOpenChange={setShowThankYouModal}>
        <DialogContent className="sm:max-w-md max-h-[90vh] overflow-hidden">
          <DialogHeader>
            <DialogTitle className="text-center">Thank You!</DialogTitle>
            <DialogDescription className="text-center">
              Your complaint has been submitted successfully
            </DialogDescription>
          </DialogHeader>
          
          <div className="text-center my-4">
            <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
              <MessageSquare className="h-8 w-8 text-green-600" />
            </div>
            <p className="text-gray-600">
              We have received your complaint and will address it promptly. 
              Our team will work to resolve the issue as quickly as possible.
            </p>
          </div>

          <DialogFooter>
            <Button
              onClick={handleCloseThankYou}
              className="w-full bg-red-600 text-white hover:bg-red-700"
            >
              Close
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default ComplaintsPage;
