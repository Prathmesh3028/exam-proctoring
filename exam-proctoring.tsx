"use client"

import { useState, useRef, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { Badge } from "@/components/ui/badge"
import { Check, Camera, Eye, Users, Shield, FileText, Info, Loader2, Circle } from 'lucide-react'

export default function Component() {
  const [isMonitoring, setIsMonitoring] = useState(false)
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const videoRef = useRef<HTMLVideoElement>(null)
  const streamRef = useRef<MediaStream | null>(null)

  const handleStartMonitoring = async () => {
    setIsLoading(true)
    setError(null)
    
    try {
      console.log("Starting camera initialization...")
      
      // Check if getUserMedia is supported
      if (!navigator.mediaDevices?.getUserMedia) {
        throw new Error("Camera access is not supported in this browser. Please use Chrome, Firefox, or Safari.")
      }
      
      // Wait a bit to ensure video element is rendered
      await new Promise(resolve => setTimeout(resolve, 100))
      
      // Check if video element exists
      if (!videoRef.current) {
        console.error("Video element not found in DOM")
        throw new Error("Video element not ready. Please try again.")
      }
      
      console.log("Video element found:", videoRef.current)
      console.log("Requesting camera permissions...")
      
      // Request camera permission with simpler constraints
      const stream = await navigator.mediaDevices.getUserMedia({ 
        video: true,
        audio: false 
      })
      
      console.log("Camera stream obtained:", stream)
      console.log("Video tracks:", stream.getVideoTracks())
      
      // Store the stream
      streamRef.current = stream
      
      // Set up video element
      console.log("Setting up video element...")
      videoRef.current.srcObject = stream
      
      // Wait for the video to load and then play
      videoRef.current.onloadedmetadata = async () => {
        try {
          if (videoRef.current) {
            await videoRef.current.play()
            console.log("Video is now playing")
            setIsLoading(false)
            setIsMonitoring(true)
          }
        } catch (playError) {
          console.error("Play error:", playError)
          setError("Failed to start video playback. Please try again.")
          setIsLoading(false)
        }
      }
      
    } catch (err: any) {
      console.error("Camera initialization error:", err)
      setIsLoading(false)
      
      // Clean up any partial stream
      if (streamRef.current) {
        streamRef.current.getTracks().forEach(track => track.stop())
        streamRef.current = null
      }
      
      // Provide specific error messages
      if (err.name === 'NotAllowedError') {
        setError("❌ Camera access denied. Please click the camera icon in your browser's address bar and allow camera access, then try again.")
      } else if (err.name === 'NotFoundError') {
        setError("❌ No camera found. Please connect a camera to your device and try again.")
      } else if (err.name === 'NotSupportedError') {
        setError("❌ Camera access is not supported. Please use Chrome, Firefox, or Safari browser.")
      } else if (err.name === 'NotReadableError') {
        setError("❌ Camera is being used by another application. Please close other apps using the camera and try again.")
      } else {
        setError(`❌ Camera error: ${err.message}`)
      }
    }
  }

  const handleStopMonitoring = () => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach(track => track.stop())
      streamRef.current = null
    }
    
    if (videoRef.current) {
      videoRef.current.srcObject = null
    }
    
    setIsMonitoring(false)
  }

  const testCamera = async () => {
    try {
      console.log("Testing camera availability...")
      
      // Check if video element exists first
      if (!videoRef.current) {
        setError("❌ Video element not ready. Please refresh the page and try again.")
        return
      }
      
      const stream = await navigator.mediaDevices.getUserMedia({ video: true })
      console.log("Camera test successful!")
      
      // Stop the test stream immediately
      stream.getTracks().forEach(track => track.stop())
      
      setError("✅ Camera test successful! You can now start monitoring.")
    } catch (err: any) {
      console.error("Camera test failed:", err)
      setError(`❌ Camera test failed: ${err.message}`)
    }
  }

  // Cleanup on component unmount
  useEffect(() => {
    return () => {
      if (streamRef.current) {
        streamRef.current.getTracks().forEach(track => track.stop())
      }
    }
  }, [])

  const monitoringFeatures = [
    {
      icon: Camera,
      text: "Detects candidate presence via webcam"
    },
    {
      icon: Eye,
      text: "Monitors eye movement and face orientation"
    },
    {
      icon: Users,
      text: "Flags multiple persons or unauthorized devices"
    },
    {
      icon: Shield,
      text: "Logs suspicious behavior with timestamps"
    },
    {
      icon: FileText,
      text: "Generates post-exam proctoring reports"
    }
  ]

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-blue-50">
      <div className="container mx-auto px-4 py-8 max-w-6xl">
        {/* Header */}
        <div className="text-center mb-12">
          <h1 className="text-4xl md:text-5xl font-bold text-slate-800 mb-4">
            AI-Based Online Exam Proctoring System
          </h1>
          <p className="text-lg text-slate-600 max-w-2xl mx-auto">
            Advanced AI monitoring to ensure exam integrity and maintain academic standards
          </p>
        </div>

        {/* Status Badge */}
        {isMonitoring && (
          <div className="flex justify-center mb-6">
            <Badge variant="default" className="bg-green-500 hover:bg-green-600 text-white px-4 py-2 text-sm">
              <Circle className="w-3 h-3 mr-2 fill-current animate-pulse" />
              Monitoring Active
            </Badge>
          </div>
        )}

        {/* Main Content */}
        <div className="grid lg:grid-cols-2 gap-8 mb-8">
          {/* Left Column - Webcam and Button */}
          <div className="space-y-6">
            {/* Webcam Preview Card */}
            <Card className="shadow-lg border-0 bg-white">
              <CardHeader className="pb-4">
                <CardTitle className="text-xl text-slate-800 flex items-center gap-2">
                  <Camera className="w-5 h-5 text-blue-600" />
                  Webcam Preview
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="aspect-video bg-slate-100 rounded-lg border-2 border-dashed border-slate-300 flex items-center justify-center relative overflow-hidden">
                  {/* Video element is always present in DOM */}
                  <video
                    ref={videoRef}
                    className={`w-full h-full object-cover rounded-lg absolute inset-0 ${
                      isMonitoring ? 'block' : 'hidden'
                    }`}
                    autoPlay
                    muted
                    playsInline
                    style={{ transform: 'scaleX(-1)' }} // Mirror the video like a selfie camera
                  />
                  
                  {isMonitoring && (
                    <>
                      <div className="absolute top-4 right-4 z-10">
                        <div className="w-3 h-3 bg-red-500 rounded-full animate-pulse shadow-lg"></div>
                      </div>
                      <div className="absolute bottom-4 left-4 bg-black bg-opacity-70 text-white px-3 py-1 rounded text-sm font-medium z-10">
                        🔴 LIVE
                      </div>
                    </>
                  )}
                  
                  {!isMonitoring && (
                    <div className="text-center p-4 z-10">
                      <Camera className="w-12 h-12 text-slate-400 mx-auto mb-3" />
                      <p className="text-slate-500 font-medium mb-2">
                        {isLoading ? "Connecting to camera..." : "Camera will activate when monitoring starts"}
                      </p>
                      {error && (
                        <div className="bg-red-50 border border-red-200 rounded-lg p-3 mt-3">
                          <p className="text-red-600 text-sm font-medium">
                            {error}
                          </p>
                          <p className="text-red-500 text-xs mt-1">
                            Make sure you're using HTTPS and have granted camera permissions
                          </p>
                        </div>
                      )}
                    </div>
                  )}
                </div>
              </CardContent>
            </Card>

            {/* Important Instructions */}
            <Alert className="border-blue-200 bg-blue-50">
              <Info className="h-4 w-4 text-blue-600" />
              <AlertDescription className="text-blue-800 font-medium">
                <strong>Important:</strong> Once you click Start Monitoring, the system will run in the background while you switch to your actual exam tab. Do not close this tab.
              </AlertDescription>
            </Alert>

            {/* Camera Test Button */}
            {!isMonitoring && (
              <Button
                onClick={testCamera}
                variant="outline"
                className="w-full h-12 text-sm font-medium border-blue-200 text-blue-600 hover:bg-blue-50 mb-4"
              >
                <Camera className="w-4 h-4 mr-2" />
                Test Camera Access
              </Button>
            )}

            {/* Start Monitoring Button */}
            <Button
              onClick={isMonitoring ? handleStopMonitoring : handleStartMonitoring}
              disabled={isLoading}
              className={`w-full h-14 text-lg font-semibold shadow-lg transition-all duration-200 transform hover:scale-[1.02] ${
                isMonitoring 
                  ? 'bg-red-600 hover:bg-red-700' 
                  : 'bg-blue-600 hover:bg-blue-700'
              } disabled:bg-slate-400`}
            >
              {isLoading ? (
                <>
                  <Loader2 className="w-5 h-5 mr-2 animate-spin" />
                  Initializing Camera...
                </>
              ) : isMonitoring ? (
                <>
                  <Circle className="w-5 h-5 mr-2 fill-current" />
                  Stop Monitoring
                </>
              ) : (
                <>
                  <Shield className="w-5 h-5 mr-2" />
                  Start Monitoring
                </>
              )}
            </Button>
          </div>

          {/* Right Column - Features */}
          <div>
            <Card className="shadow-lg border-0 bg-white h-full">
              <CardHeader className="pb-4">
                <CardTitle className="text-xl text-slate-800 flex items-center gap-2">
                  <Shield className="w-5 h-5 text-green-600" />
                  Monitoring Features
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                {monitoringFeatures.map((feature, index) => (
                  <div key={index} className="flex items-start gap-3 p-3 rounded-lg hover:bg-slate-50 transition-colors">
                    <div className="flex-shrink-0 w-8 h-8 bg-green-100 rounded-full flex items-center justify-center">
                      <Check className="w-4 h-4 text-green-600" />
                    </div>
                    <div className="flex items-center gap-3 flex-1">
                      <feature.icon className="w-5 h-5 text-slate-600 flex-shrink-0" />
                      <p className="text-slate-700 font-medium leading-relaxed">
                        {feature.text}
                      </p>
                    </div>
                  </div>
                ))}
              </CardContent>
            </Card>
          </div>
        </div>

        {/* Footer Information */}
        <div className="text-center text-slate-500 text-sm">
          <p>Powered by advanced AI technology • Secure and privacy-compliant • Real-time monitoring</p>
        </div>
      </div>
    </div>
  )
}
