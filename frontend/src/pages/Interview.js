import React, { useState, useEffect, useRef, useCallback } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import axios from 'axios';
import { toast } from 'react-toastify';
import { ClipLoader } from 'react-spinners';
import './Interview.css';

const Interview = () => {
  const { id } = useParams();
  const navigate = useNavigate();

  const [interview, setInterview] = useState(null);
  const [questions, setQuestions] = useState([]);
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  const [answer, setAnswer] = useState('');
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [finalizing, setFinalizing] = useState(false);

  const [mediaPermissionGranted, setMediaPermissionGranted] = useState(false);
  const [isRecording, setIsRecording] = useState(false);
  const [isListening, setIsListening] = useState(false);
  const [isQuestionSpeaking, setIsQuestionSpeaking] = useState(false);
  const [canStartMic, setCanStartMic] = useState(false);
  const [recordedVideo, setRecordedVideo] = useState({ base64: null, mimeType: null });

  const previewVideoRef = useRef(null);
  const streamRef = useRef(null);
  const mediaRecorderRef = useRef(null);
  const recordingChunksRef = useRef([]);
  const recognitionRef = useRef(null);

  const speechSupported = typeof window !== 'undefined' && ('webkitSpeechRecognition' in window || 'SpeechRecognition' in window);

  const getQuestionText = (question) => question?.question_text || question?.text || '';

  const stopSpeechRecognition = useCallback(() => {
    if (recognitionRef.current) {
      try {
        recognitionRef.current.stop();
      } catch (_) {
        // no-op
      }
      setIsListening(false);
    }
  }, []);

  const startSpeechRecognition = useCallback(() => {
    if (!speechSupported) {
      return;
    }

    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SpeechRecognition) {
      return;
    }

    if (!recognitionRef.current) {
      const recognition = new SpeechRecognition();
      recognition.continuous = true;
      recognition.interimResults = true;
      recognition.lang = 'en-US';

      recognition.onresult = (event) => {
        let transcript = '';
        for (let i = 0; i < event.results.length; i += 1) {
          transcript += event.results[i][0].transcript;
        }
        setAnswer(transcript.trim());
      };

      recognition.onerror = () => {
        setIsListening(false);
      };

      recognition.onend = () => {
        setIsListening(false);
      };

      recognitionRef.current = recognition;
    }

    try {
      recognitionRef.current.start();
      setIsListening(true);
    } catch (_) {
      // can throw if already started
    }
  }, [speechSupported]);

  const readQuestionOutLoud = useCallback((text) => {
    if (!text || !window.speechSynthesis) {
      setIsQuestionSpeaking(false);
      setCanStartMic(true);
      return;
    }

    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = 'en-US';
    utterance.rate = 0.92;
    utterance.pitch = 1;
    utterance.volume = 1;
    utterance.onstart = () => {
      setIsQuestionSpeaking(true);
      setCanStartMic(false);
    };
    utterance.onend = () => {
      setIsQuestionSpeaking(false);
      setCanStartMic(true);
      toast.info('Question finished. Click "Start Microphone" when you are ready.');
    };
    utterance.onerror = () => {
      setIsQuestionSpeaking(false);
      setCanStartMic(true);
    };
    window.speechSynthesis.speak(utterance);
  }, []);

  const startRecording = useCallback(() => {
    if (!streamRef.current || typeof MediaRecorder === 'undefined') {
      return;
    }
    if (mediaRecorderRef.current && mediaRecorderRef.current.state === 'recording') {
      return;
    }

    try {
      recordingChunksRef.current = [];
      const recorder = new MediaRecorder(streamRef.current, {
        mimeType: 'video/webm'
      });

      recorder.ondataavailable = (event) => {
        if (event.data && event.data.size > 0) {
          recordingChunksRef.current.push(event.data);
        }
      };

      recorder.onstop = () => {
        setIsRecording(false);
      };

      recorder.start();
      mediaRecorderRef.current = recorder;
      setIsRecording(true);
    } catch (error) {
      console.error('Recording start error:', error);
      toast.error('Could not start camera recording.');
    }
  }, []);

  const stopRecordingAndGetBase64 = useCallback(async () => {
    const recorder = mediaRecorderRef.current;
    if (!recorder || recorder.state === 'inactive') {
      return { base64: null, mimeType: null };
    }

    return new Promise((resolve) => {
      recorder.onstop = () => {
        setIsRecording(false);
        const chunks = recordingChunksRef.current;
        if (!chunks.length) {
          resolve({ base64: null, mimeType: null });
          return;
        }

        const mimeType = recorder.mimeType || 'video/webm';
        const blob = new Blob(chunks, { type: mimeType });
        const reader = new FileReader();

        reader.onloadend = () => {
          const result = reader.result;
          const base64 = typeof result === 'string' ? result.split(',')[1] : null;
          resolve({ base64, mimeType });
        };

        reader.onerror = () => {
          resolve({ base64: null, mimeType: null });
        };

        reader.readAsDataURL(blob);
      };

      recorder.stop();
    });
  }, []);

  const requestMediaPermission = useCallback(async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ video: true, audio: true });
      streamRef.current = stream;
      setMediaPermissionGranted(true);

      if (previewVideoRef.current) {
        previewVideoRef.current.srcObject = stream;
      }

      toast.success('Camera and microphone enabled.');
    } catch (error) {
      console.error('Permission error:', error);
      setMediaPermissionGranted(false);
      toast.error('Please allow camera and microphone access for video interview mode.');
    }
  }, []);

  const fetchInterview = useCallback(async () => {
    try {
      const response = await axios.get(`/api/interviews/${id}`);
      setInterview(response.data.interview);
      setQuestions(response.data.questions || []);
    } catch (error) {
      console.error('Error fetching interview:', error);
      toast.error('Failed to load interview');
      navigate('/dashboard');
    } finally {
      setLoading(false);
    }
  }, [id, navigate]);

  useEffect(() => {
    fetchInterview();
  }, [fetchInterview]);

  useEffect(() => {
    return () => {
      stopSpeechRecognition();
      if (window.speechSynthesis) {
        window.speechSynthesis.cancel();
      }
      if (streamRef.current) {
        streamRef.current.getTracks().forEach((track) => track.stop());
      }
    };
  }, [stopSpeechRecognition]);

  useEffect(() => {
    if (mediaPermissionGranted && previewVideoRef.current && streamRef.current) {
      previewVideoRef.current.srcObject = streamRef.current;
      previewVideoRef.current
        .play()
        .catch(() => {
          // Browser may block autoplay until user interaction; stream stays attached.
        });
    }
  }, [mediaPermissionGranted]);

  useEffect(() => {
    if (questions.length === 0) {
      return;
    }

    const currentQuestion = questions[currentQuestionIndex];
    const questionText = getQuestionText(currentQuestion);
    stopSpeechRecognition();
    setAnswer('');
    setCanStartMic(false);
    setRecordedVideo({ base64: null, mimeType: null });
    readQuestionOutLoud(questionText);
  }, [
    currentQuestionIndex,
    questions,
    readQuestionOutLoud,
    stopSpeechRecognition
  ]);

  const handleMicrophoneToggle = async () => {
    if (isListening || isRecording) {
      stopSpeechRecognition();
      const stoppedRecording = await stopRecordingAndGetBase64();
      setRecordedVideo(stoppedRecording);
      toast.info('Microphone stopped for this question.');
      return;
    }

    if (!canStartMic) {
      return;
    }

    setRecordedVideo({ base64: null, mimeType: null });
    startSpeechRecognition();
    startRecording();
    toast.success('Microphone started. Speak your answer now.');
  };

  const handleSubmitAnswer = async () => {
    if (!answer.trim()) {
      toast.warning('Please provide an answer');
      return;
    }

    const currentQuestion = questions[currentQuestionIndex];
    if (!currentQuestion) {
      return;
    }

    setSubmitting(true);
    stopSpeechRecognition();

    try {
      let recording = recordedVideo;
      if (isRecording) {
        recording = await stopRecordingAndGetBase64();
      }

      await axios.post('/api/interviews/answer', {
        questionId: currentQuestion.id,
        answer: answer.trim(),
        transcript: answer.trim(),
        videoBase64: recording.base64,
        videoMimeType: recording.mimeType,
        deferEvaluation: true
      });

      const isLastQuestion = currentQuestionIndex >= questions.length - 1;

      if (!isLastQuestion) {
        setCurrentQuestionIndex((prev) => prev + 1);
        setAnswer('');
        toast.success('Answer saved. Moving to next question.');
      } else {
        setFinalizing(true);
        await axios.post(`/api/interviews/${id}/finalize`);
        toast.success('Interview completed. Final feedback is ready.');
        navigate(`/results/${id}`);
      }
    } catch (error) {
      console.error('Error submitting answer:', error);
      toast.error(error.response?.data?.error || 'Failed to submit answer');
    } finally {
      setSubmitting(false);
      setFinalizing(false);
    }
  };

  if (loading) {
    return (
      <div className="loading-container">
        <ClipLoader size={50} color="#667eea" />
        <p>Loading your interview...</p>
      </div>
    );
  }

  if (!interview || questions.length === 0) {
    return (
      <div className="error-container">
        <h2>Interview not found</h2>
        <p>The interview you are looking for does not exist or has been deleted.</p>
        <button onClick={() => navigate('/dashboard')} className="back-btn">
          Back to Dashboard
        </button>
      </div>
    );
  }

  const currentQuestion = questions[currentQuestionIndex];
  const questionText = getQuestionText(currentQuestion);
  const progress = ((currentQuestionIndex + 1) / questions.length) * 100;
  const working = submitting || finalizing;

  return (
    <div className="interview-page">
      <div className="interview-container">
        <div className="progress-container">
          <div className="progress-bar">
            <div className="progress-fill" style={{ width: `${progress}%` }}></div>
          </div>
          <div className="progress-text">
            Question {currentQuestionIndex + 1} of {questions.length}
          </div>
        </div>

        <div className="interview-header">
          <h1>{interview.job_title}</h1>
          {interview.role && <p className="role">{interview.role}</p>}
        </div>

        <div className="question-card">
          <div className="question-type">{currentQuestion.type} Question</div>
          <div className="question-text">{questionText}</div>

          <div className="media-tools">
            <div className="status-row">
              <span className={mediaPermissionGranted ? 'status ok' : 'status warn'}>
                Camera/Mic: {mediaPermissionGranted ? 'Enabled' : 'Disabled'}
              </span>
              <span className={isRecording ? 'status ok' : 'status warn'}>
                Recording: {isRecording ? 'On' : 'Off'}
              </span>
              <span className={isListening ? 'status ok' : 'status warn'}>
                Speech-to-Text: {isListening ? 'Listening' : 'Idle'}
              </span>
            </div>

            {!mediaPermissionGranted && (
              <button type="button" className="media-btn" onClick={requestMediaPermission}>
                Enable Camera and Microphone
              </button>
            )}

            {mediaPermissionGranted && (
              <div className="mic-controls">
                <button
                  type="button"
                  className="media-btn"
                  onClick={handleMicrophoneToggle}
                  disabled={!canStartMic && !isListening && !isRecording}
                >
                  {isQuestionSpeaking
                    ? 'Reading Question...'
                    : (isListening || isRecording)
                      ? 'Stop Microphone'
                      : 'Start Microphone'}
                </button>
              </div>
            )}

            {!speechSupported && (
              <p className="speech-warning">
                Your browser does not support live speech-to-text. You can still type your answer.
              </p>
            )}
          </div>

          <div className="answer-section">
            <label htmlFor="answer">Your Answer:</label>
            <textarea
              id="answer"
              value={answer}
              onChange={(e) => setAnswer(e.target.value)}
              placeholder="Speak or type your answer here..."
              rows="8"
              disabled={working}
            />
            <button onClick={handleSubmitAnswer} disabled={working || !answer.trim()} className="submit-btn">
              {working ? (
                <>
                  <ClipLoader size={20} color="#fff" />
                  {finalizing ? 'Finalizing Interview...' : 'Saving...'}
                </>
              ) : currentQuestionIndex < questions.length - 1 ? (
                'Save and Next Question'
              ) : (
                'Finish Interview and Get Final Feedback'
              )}
            </button>
          </div>
        </div>
      </div>
      {mediaPermissionGranted && (
        <div className="camera-card">
          <div className="camera-card-head">
            <span className={isRecording ? 'rec-dot active' : 'rec-dot'}></span>
            <span>{isRecording ? 'Recording' : 'Camera On'}</span>
          </div>
          <video ref={previewVideoRef} className="camera-preview" autoPlay muted playsInline />
        </div>
      )}
    </div>
  );
};

export default Interview;
