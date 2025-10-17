import React, { useState, useEffect, useRef } from 'react';
import { Button } from '../../components/ui/Button';
import { Badge } from '../../components/ui/Badge';
import { LoadingSpinner } from '../../components/ui/LoadingSpinner';
import { Avatar, AvatarImage, AvatarFallback } from '../../components/ui/Avatar';
import { useAuth } from '../../contexts/AuthContext';
import { videoCallAPI } from '../../services/api';
import { 
  Video, 
  VideoOff, 
  Mic, 
  MicOff,
  Phone,
  PhoneOff,
  Settings,
  Users,
  MessageCircle,
  MoreVertical,
  Volume2,
  VolumeX,
  Monitor,
  Maximize,
  Minimize
} from 'lucide-react';

const VideoCallPage = () => {
  const { user } = useAuth();
  const [callState, setCallState] = useState('idle'); // idle, calling, in-call, ended
  const [isVideoEnabled, setIsVideoEnabled] = useState(true);
  const [isAudioEnabled, setIsAudioEnabled] = useState(true);
  const [isSpeakerEnabled, setIsSpeakerEnabled] = useState(true);
  const [isScreenSharing, setIsScreenSharing] = useState(false);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [callDuration, setCallDuration] = useState(0);
  const [participants, setParticipants] = useState([]);
  const [currentCall, setCurrentCall] = useState(null);
  const [callHistory, setCallHistory] = useState([]);
  const [loading, setLoading] = useState(false);

  const localVideoRef = useRef(null);
  const remoteVideoRef = useRef(null);
  const callTimerRef = useRef(null);

  useEffect(() => {
    fetchCallHistory();
    // Initialize Agora SDK here
    initializeAgoraSDK();
    
    return () => {
      // Cleanup Agora SDK
      cleanupAgoraSDK();
    };
  }, []);

  useEffect(() => {
    if (callState === 'in-call') {
      startCallTimer();
    } else {
      stopCallTimer();
    }
  }, [callState]);

  const initializeAgoraSDK = async () => {
    // Initialize Agora RTC SDK
    // This would be implemented with actual Agora SDK
    console.log('Initializing Agora SDK...');
  };

  const cleanupAgoraSDK = () => {
    // Cleanup Agora SDK resources
    console.log('Cleaning up Agora SDK...');
  };

  const fetchCallHistory = async () => {
    try {
      const response = await videoCallAPI.getCallHistory();
      setCallHistory(response.data.data || []);
    } catch (error) {
      console.error('Failed to fetch call history:', error);
    }
  };

  const startCallTimer = () => {
    callTimerRef.current = setInterval(() => {
      setCallDuration(prev => prev + 1);
    }, 1000);
  };

  const stopCallTimer = () => {
    if (callTimerRef.current) {
      clearInterval(callTimerRef.current);
      callTimerRef.current = null;
    }
  };

  const formatCallDuration = (seconds) => {
    const hours = Math.floor(seconds / 3600);
    const minutes = Math.floor((seconds % 3600) / 60);
    const secs = seconds % 60;
    
    if (hours > 0) {
      return `${hours.toString().padStart(2, '0')}:${minutes.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
    }
    return `${minutes.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  const initiateCall = async (recipientId, callType = 'video') => {
    try {
      setLoading(true);
      setCallState('calling');
      
      const response = await videoCallAPI.initiateCall({
        recipient_id: recipientId,
        type: callType
      });
      
      setCurrentCall(response.data.call);
      
      // Get Agora token and join channel
      const tokenResponse = await videoCallAPI.getAgoraToken(
        response.data.call.channel_name,
        user.id
      );
      
      // Join Agora channel with token
      await joinAgoraChannel(response.data.call.channel_name, tokenResponse.data.token);
      
    } catch (error) {
      console.error('Failed to initiate call:', error);
      setCallState('idle');
      alert('Failed to initiate call. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const acceptCall = async (callId) => {
    try {
      setLoading(true);
      await videoCallAPI.acceptCall(callId);
      setCallState('in-call');
      setCallDuration(0);
    } catch (error) {
      console.error('Failed to accept call:', error);
      alert('Failed to accept call. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const rejectCall = async (callId) => {
    try {
      await videoCallAPI.rejectCall(callId);
      setCallState('idle');
      setCurrentCall(null);
    } catch (error) {
      console.error('Failed to reject call:', error);
    }
  };

  const endCall = async () => {
    try {
      if (currentCall) {
        await videoCallAPI.endCall(currentCall.id);
      }
      
      // Leave Agora channel
      await leaveAgoraChannel();
      
      setCallState('ended');
      setTimeout(() => {
        setCallState('idle');
        setCurrentCall(null);
        setCallDuration(0);
      }, 3000);
      
    } catch (error) {
      console.error('Failed to end call:', error);
    }
  };

  const joinAgoraChannel = async (channelName, token) => {
    // Implement Agora channel joining logic
    console.log('Joining Agora channel:', channelName);
    setCallState('in-call');
    setCallDuration(0);
  };

  const leaveAgoraChannel = async () => {
    // Implement Agora channel leaving logic
    console.log('Leaving Agora channel');
  };

  const toggleVideo = () => {
    setIsVideoEnabled(!isVideoEnabled);
    // Toggle video track in Agora
  };

  const toggleAudio = () => {
    setIsAudioEnabled(!isAudioEnabled);
    // Toggle audio track in Agora
  };

  const toggleSpeaker = () => {
    setIsSpeakerEnabled(!isSpeakerEnabled);
    // Toggle speaker in Agora
  };

  const toggleScreenShare = () => {
    setIsScreenSharing(!isScreenSharing);
    // Toggle screen sharing in Agora
  };

  const toggleFullscreen = () => {
    setIsFullscreen(!isFullscreen);
    if (!isFullscreen) {
      document.documentElement.requestFullscreen();
    } else {
      document.exitFullscreen();
    }
  };

  if (callState === 'calling' || callState === 'in-call') {
    return (
      <div className={`fixed inset-0 bg-black z-50 flex flex-col ${isFullscreen ? '' : 'rounded-xl m-4'}`}>
        {/* Call Header */}
        <div className="flex items-center justify-between p-4 bg-black bg-opacity-50 text-white">
          <div className="flex items-center space-x-3">
            <Avatar className="h-10 w-10">
              <AvatarImage src={currentCall?.participant?.avatar} alt={currentCall?.participant?.name} />
              <AvatarFallback>{currentCall?.participant?.name?.charAt(0)}</AvatarFallback>
            </Avatar>
            <div>
              <h3 className="font-semibold">{currentCall?.participant?.name}</h3>
              <p className="text-sm text-gray-300">
                {callState === 'calling' ? 'Calling...' : formatCallDuration(callDuration)}
              </p>
            </div>
          </div>
          <div className="flex items-center space-x-2">
            <Button size="icon" variant="ghost" onClick={toggleFullscreen}>
              {isFullscreen ? <Minimize className="h-5 w-5" /> : <Maximize className="h-5 w-5" />}
            </Button>
            <Button size="icon" variant="ghost">
              <MoreVertical className="h-5 w-5" />
            </Button>
          </div>
        </div>

        {/* Video Area */}
        <div className="flex-1 relative">
          {/* Remote Video */}
          <div className="absolute inset-0">
            <video
              ref={remoteVideoRef}
              className="w-full h-full object-cover"
              autoPlay
              playsInline
            />
            {!isVideoEnabled && (
              <div className="absolute inset-0 bg-gray-900 flex items-center justify-center">
                <Avatar className="h-32 w-32">
                  <AvatarImage src={currentCall?.participant?.avatar} alt={currentCall?.participant?.name} />
                  <AvatarFallback className="text-4xl">
                    {currentCall?.participant?.name?.charAt(0)}
                  </AvatarFallback>
                </Avatar>
              </div>
            )}
          </div>

          {/* Local Video (Picture-in-Picture) */}
          <div className="absolute top-4 right-4 w-48 h-36 bg-gray-900 rounded-lg overflow-hidden">
            <video
              ref={localVideoRef}
              className="w-full h-full object-cover"
              autoPlay
              playsInline
              muted
            />
            {!isVideoEnabled && (
              <div className="absolute inset-0 bg-gray-800 flex items-center justify-center">
                <Avatar>
                  <AvatarImage src={user?.avatar} alt={user?.name} />
                  <AvatarFallback>{user?.name?.charAt(0)}</AvatarFallback>
                </Avatar>
              </div>
            )}
          </div>

          {/* Call Status Overlay */}
          {callState === 'calling' && (
            <div className="absolute inset-0 bg-black bg-opacity-50 flex items-center justify-center">
              <div className="text-center text-white">
                <LoadingSpinner size="lg" className="mb-4" />
                <p className="text-xl">Connecting...</p>
              </div>
            </div>
          )}
        </div>

        {/* Call Controls */}
        <div className="p-6 bg-black bg-opacity-50">
          <div className="flex items-center justify-center space-x-4">
            <Button
              size="icon"
              variant={isAudioEnabled ? "secondary" : "destructive"}
              onClick={toggleAudio}
              className="h-12 w-12 rounded-full"
            >
              {isAudioEnabled ? <Mic className="h-6 w-6" /> : <MicOff className="h-6 w-6" />}
            </Button>

            <Button
              size="icon"
              variant={isVideoEnabled ? "secondary" : "destructive"}
              onClick={toggleVideo}
              className="h-12 w-12 rounded-full"
            >
              {isVideoEnabled ? <Video className="h-6 w-6" /> : <VideoOff className="h-6 w-6" />}
            </Button>

            <Button
              size="icon"
              variant="destructive"
              onClick={endCall}
              className="h-14 w-14 rounded-full"
            >
              <PhoneOff className="h-7 w-7" />
            </Button>

            <Button
              size="icon"
              variant={isSpeakerEnabled ? "secondary" : "outline"}
              onClick={toggleSpeaker}
              className="h-12 w-12 rounded-full"
            >
              {isSpeakerEnabled ? <Volume2 className="h-6 w-6" /> : <VolumeX className="h-6 w-6" />}
            </Button>

            <Button
              size="icon"
              variant={isScreenSharing ? "default" : "secondary"}
              onClick={toggleScreenShare}
              className="h-12 w-12 rounded-full"
            >
              <Monitor className="h-6 w-6" />
            </Button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold text-secondary-900">Video Calls</h1>
          <p className="text-secondary-600 mt-1">
            Connect with trainers and community members
          </p>
        </div>
        <Button onClick={() => initiateCall(1)}>
          <Video className="h-4 w-4 mr-2" />
          Start Call
        </Button>
      </div>

      {/* Quick Actions */}
      <div className="grid md:grid-cols-3 gap-6">
        <div className="bg-white rounded-xl shadow-sm border border-secondary-200 p-6 text-center">
          <div className="bg-primary-100 w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4">
            <Video className="h-8 w-8 text-primary-600" />
          </div>
          <h3 className="text-lg font-semibold text-secondary-900 mb-2">Video Call</h3>
          <p className="text-secondary-600 mb-4">Start a video call with your trainer</p>
          <Button className="w-full">Start Video Call</Button>
        </div>

        <div className="bg-white rounded-xl shadow-sm border border-secondary-200 p-6 text-center">
          <div className="bg-green-100 w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4">
            <Phone className="h-8 w-8 text-green-600" />
          </div>
          <h3 className="text-lg font-semibold text-secondary-900 mb-2">Audio Call</h3>
          <p className="text-secondary-600 mb-4">Start an audio-only consultation</p>
          <Button variant="outline" className="w-full">Start Audio Call</Button>
        </div>

        <div className="bg-white rounded-xl shadow-sm border border-secondary-200 p-6 text-center">
          <div className="bg-blue-100 w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4">
            <Users className="h-8 w-8 text-blue-600" />
          </div>
          <h3 className="text-lg font-semibold text-secondary-900 mb-2">Group Call</h3>
          <p className="text-secondary-600 mb-4">Join a group fitness session</p>
          <Button variant="outline" className="w-full">Join Group</Button>
        </div>
      </div>

      {/* Call History */}
      <div className="bg-white rounded-xl shadow-sm border border-secondary-200">
        <div className="p-6 border-b border-secondary-200">
          <h2 className="text-lg font-semibold text-secondary-900">Recent Calls</h2>
        </div>
        <div className="p-6">
          {callHistory.length === 0 ? (
            <div className="text-center py-8">
              <Phone className="h-12 w-12 text-secondary-400 mx-auto mb-4" />
              <p className="text-secondary-600">No call history yet</p>
            </div>
          ) : (
            <div className="space-y-4">
              {callHistory.map((call) => (
                <div key={call.id} className="flex items-center justify-between p-4 bg-secondary-50 rounded-lg">
                  <div className="flex items-center space-x-3">
                    <Avatar>
                      <AvatarImage src={call.participant?.avatar} alt={call.participant?.name} />
                      <AvatarFallback>{call.participant?.name?.charAt(0)}</AvatarFallback>
                    </Avatar>
                    <div>
                      <h3 className="font-medium text-secondary-900">{call.participant?.name}</h3>
                      <div className="flex items-center space-x-2 text-sm text-secondary-600">
                        <span>{call.type === 'video' ? 'Video call' : 'Audio call'}</span>
                        <span>•</span>
                        <span>{new Date(call.created_at).toLocaleDateString()}</span>
                        <span>•</span>
                        <span>{call.duration ? formatCallDuration(call.duration) : 'Missed'}</span>
                      </div>
                    </div>
                  </div>
                  <div className="flex items-center space-x-2">
                    <Badge variant={call.status === 'completed' ? 'success' : 'secondary'}>
                      {call.status}
                    </Badge>
                    <Button size="sm" variant="outline">
                      <Phone className="h-4 w-4 mr-1" />
                      Call Back
                    </Button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default VideoCallPage;
