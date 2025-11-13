import React, { useState, useEffect } from 'react';
import { useParams } from 'react-router-dom';
import { MessageSquare } from 'lucide-react';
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
import { Checkbox } from '../components/ui/checkbox';

interface FeedbackData {
  experience: 'yes' | 'no' | null;
  highlights: string;
  issues: string[];
  additionalFeedback: string;
  requiresCallback: boolean;
  timestamp: Date;
}

const FeedbackInstant: React.FC = () => {
  const { timelineId, reservationId, crmId } = useParams();
  const { roomNumber, propertyName, companyId, siteId } = useAppContext();
  const [backgroundImage, setBackgroundImage] = useState(PLACEHOLDER_IMAGES.HOME);
  const [feedbackData, setFeedbackData] = useState<FeedbackData>({
    experience: null,
    highlights: '',
    issues: [],
    additionalFeedback: '',
    requiresCallback: false,
    timestamp: new Date(),
  });

  // Modal states
  const [showFeedbackModal, setShowFeedbackModal] = useState(false);
  const [showThankYouModal, setShowThankYouModal] = useState(false);

  useEffect(() => {
    const loadBackgroundImage = async () => {
      const folder = timelineId
        ? `${import.meta.env.BASE_URL}assets/${timelineId}`
        : `${import.meta.env.BASE_URL}assets/default`;
      try {
        const imagePath = await getImageWithFallback(
          folder,
          'home',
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

  const issueOptions = [
    'Check-in Experience',
    'Room Comfort & Cleanliness',
    'Resort Upkeep & Facilities',
    'Food & Beverage',
    'Interaction at the resort',
    'Location'
  ];

  const handleExperienceSelect = (experience: 'yes' | 'no') => {
    setFeedbackData(prev => ({ ...prev, experience }));
  };

  const handleIssueToggle = (issue: string) => {
    setFeedbackData(prev => ({
      ...prev,
      issues: prev.issues.includes(issue)
        ? prev.issues.filter(i => i !== issue)
        : [...prev.issues, issue]
    }));
  };

  const handleCallbackToggle = (checked: boolean) => {
    setFeedbackData(prev => ({ ...prev, requiresCallback: checked }));
  };

  const handleSubmit = async () => {
    // Validate that a comment is provided
    if (feedbackData.experience === 'yes' && !feedbackData.highlights.trim()) {
      return; // Don't submit if no highlights provided for positive feedback
    }
    if (feedbackData.experience === 'no' && !feedbackData.additionalFeedback.trim()) {
      return; // Don't submit if no additional feedback provided for negative feedback
    }
    
    try {
      // Format the payload according to the API structure
      const payload: any = {
        category: "feedback",
        rating: feedbackData.experience === 'yes' ? 5 : 1, // 5 for positive, 1 for negative
        comment: feedbackData.experience === 'yes' ? feedbackData.highlights : feedbackData.additionalFeedback,
        roomNumber: roomNumber || "",
        crmId: crmId || "",
        initiatedById: -1,
        companyId: companyId || "",
        siteId: siteId || "",
        isAnonymous: false,
        feedbackDateTime: new Date().toISOString(),
        callMeBackFromGuest: feedbackData.requiresCallback
      };

      // Add services array for negative feedback
      if (feedbackData.experience === 'no' && feedbackData.issues.length > 0) {
        payload.services = feedbackData.issues;
      }

      // Submit feedback to API
      const response = await ApiService.workOrder.submitFeedback(payload);
      
      if (response.code === 200) {
        setShowFeedbackModal(false);
        setShowThankYouModal(true);
        console.log('Feedback submitted successfully:', response);
      } else {
        console.error('Failed to submit feedback:', response);
        // You might want to show an error message to the user here
      }
    } catch (error) {
      console.error('Error submitting feedback:', error);
      // You might want to show an error message to the user here
    }
  };

  const handleStartFeedback = () => {
    setShowFeedbackModal(true);
  };

  const handleCloseThankYou = () => {
    setShowThankYouModal(false);
    // Reset feedback data for next use
    setFeedbackData({
      experience: null,
      highlights: '',
      issues: [],
      additionalFeedback: '',
      requiresCallback: false,
      timestamp: new Date(),
    });
  };

  return (
    <div className="app-container">
      <Header />
      
      {/* Main Content with Background Image */}
      <main 
        className="main-content relative flex items-center justify-center min-h-screen"
        style={{
          backgroundImage: `linear-gradient(rgba(0, 0, 0, 0.4), rgba(0, 0, 0, 0.4)), url(${backgroundImage})`,
          backgroundSize: 'cover',
          backgroundPosition: 'center',
          backgroundRepeat: 'no-repeat',
        }}
      >
        <div className="text-center text-white p-6 max-w-md mx-auto">
          <div className="mb-8">
            <img 
              src={`${import.meta.env.BASE_URL}assets/images/instant feedback.svg`}
              alt="Instant Feedback"
              className="w-24 h-24 mx-auto mb-4"
            />
            <h1 className="text-3xl font-bold mb-2">In Stay Feedback</h1>
            <p className="text-lg opacity-90">
              Are you having an amazing experience at {propertyName}?
            </p>
          </div>

          <Button 
            onClick={handleStartFeedback}
            className="bg-kondody-secondary text-kondody-primary hover:bg-kondody-secondary/90 px-8 py-3 text-lg font-semibold rounded-full"
          >
            <MessageSquare className="mr-2 h-5 w-5" />
            Share Your Feedback
          </Button>

          <div className="mt-8 text-sm opacity-75">
            <p>Your feedback helps us provide better service</p>
            <p>to all our guests</p>
          </div>
        </div>
      </main>

      <Footer />

      {/* Main Feedback Modal */}
      <Dialog open={showFeedbackModal} onOpenChange={setShowFeedbackModal}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle className="text-center text-lg">
              Are you having an amazing time at {propertyName}?
            </DialogTitle>
          </DialogHeader>
          
          {/* Yes/No Buttons */}
          <div className="flex space-x-4 my-6">
            <Button
              onClick={() => handleExperienceSelect('yes')}
              className={`flex-1 py-3 ${
                feedbackData.experience === 'yes'
                  ? 'bg-green-600 text-white'
                  : 'bg-gray-200 text-gray-700 hover:bg-gray-300'
              }`}
            >
              Yes
            </Button>
            <Button
              onClick={() => handleExperienceSelect('no')}
              className={`flex-1 py-3 ${
                feedbackData.experience === 'no'
                  ? 'bg-red-600 text-white'
                  : 'bg-gray-200 text-gray-700 hover:bg-gray-300'
              }`}
            >
              No
            </Button>
          </div>

          {/* Conditional Content Based on Selection */}
          {feedbackData.experience === 'yes' && (
            <div className="space-y-4">
              <p className="text-center text-gray-700">
                That's wonderful to hear! Could you share one highlight of your holiday with us?
              </p>
              
              <Textarea
                placeholder="Share your highlights here"
                value={feedbackData.highlights}
                onChange={(e) => setFeedbackData(prev => ({ ...prev, highlights: e.target.value }))}
                className="min-h-[100px] resize-none"
              />

              <div className="flex items-center space-x-2">
                <Checkbox
                  id="callback-yes"
                  checked={feedbackData.requiresCallback}
                  onCheckedChange={handleCallbackToggle}
                />
                <label htmlFor="callback-yes" className="text-sm text-gray-700">
                  Requires call back
                </label>
              </div>

              <Button
                onClick={handleSubmit}
                disabled={!feedbackData.highlights.trim()}
                className={`w-full py-3 ${
                  feedbackData.highlights.trim()
                    ? 'bg-gray-600 text-white hover:bg-gray-700'
                    : 'bg-gray-300 text-gray-500 cursor-not-allowed'
                }`}
              >
                Submit
              </Button>
            </div>
          )}

          {feedbackData.experience === 'no' && (
            <div className="space-y-4">
              <p className="text-center text-gray-700">
                Sorry to hear that. Is there anything specific you are unhappy with?
              </p>
              
              <div className="space-y-3">
                {issueOptions.map((issue) => (
                  <div key={issue} className="flex items-center space-x-2">
                    <Checkbox
                      id={issue}
                      checked={feedbackData.issues.includes(issue)}
                      onCheckedChange={() => handleIssueToggle(issue)}
                    />
                    <label htmlFor={issue} className="text-sm text-gray-700">
                      {issue}
                    </label>
                  </div>
                ))}
              </div>

              <p className="text-center text-gray-700 text-sm">
                If you have any additional feedback that could help us improve our services, we would love to hear it. Your input is invaluable to us!
              </p>

              <Textarea
                placeholder="Share your inputs here"
                value={feedbackData.additionalFeedback}
                onChange={(e) => setFeedbackData(prev => ({ ...prev, additionalFeedback: e.target.value }))}
                className="min-h-[100px] resize-none"
              />

              <div className="flex items-center space-x-2">
                <Checkbox
                  id="callback-no"
                  checked={feedbackData.requiresCallback}
                  onCheckedChange={handleCallbackToggle}
                />
                <label htmlFor="callback-no" className="text-sm text-gray-700">
                  Requires call back
                </label>
              </div>

              <Button
                onClick={handleSubmit}
                disabled={!feedbackData.additionalFeedback.trim()}
                className={`w-full py-3 ${
                  feedbackData.additionalFeedback.trim()
                    ? 'bg-gray-600 text-white hover:bg-gray-700'
                    : 'bg-gray-300 text-gray-500 cursor-not-allowed'
                }`}
              >
                Submit
              </Button>
            </div>
          )}
        </DialogContent>
      </Dialog>

      {/* Thank You Modal */}
      <Dialog open={showThankYouModal} onOpenChange={setShowThankYouModal}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle className="text-center">Thank You!</DialogTitle>
            <DialogDescription className="text-center">
              Your feedback has been submitted successfully
            </DialogDescription>
          </DialogHeader>
          
          <div className="text-center my-6">
            <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
              <MessageSquare className="h-8 w-8 text-green-600" />
            </div>
            <p className="text-gray-600">
              We appreciate your time and will use your feedback to improve our services.
            </p>
          </div>

          <DialogFooter>
            <Button
              onClick={handleCloseThankYou}
              className="w-full bg-kondody-secondary text-kondody-primary hover:bg-kondody-secondary/90"
            >
              Close
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default FeedbackInstant;
