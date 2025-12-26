import { useEffect, useState, useRef, forwardRef } from "react";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { motion, AnimatePresence } from "framer-motion";
import { Zap, Puzzle, Server, Power, RefreshCw, Sparkles } from "lucide-react";
import { DotLottieReact } from '@lottiefiles/dotlottie-react';

const loadingFacts = [
  "💡 Did you know? AI analysis uses advanced NLP to detect brand sentiment",
  "🔬 Fun fact: Our system processes 40 Gemini API calls in parallel",
  "⚡ Science fact: Each Lambda analyzes 20 questions simultaneously",
  "🎯 Interesting: Brand ranking is determined by position in AI responses",
  "✨ Cool fact: Sentiment analysis detects positive, neutral, and negative tones",
  "🌟 Pro tip: Higher rankings mean better AI visibility for your brand",
  "💫 Amazing: We analyze competitor mentions across all 100 questions",
  "🔥 Insight: Lambda functions complete analysis in ~10-15 seconds each",
];

// --- Component for a single draggable pipeline segment ---
interface PipelineSegmentProps {
  type: 'processor' | 'router' | 'output';
  onSnap: (type: 'processor' | 'router' | 'output') => void;
  isSnapped: boolean;
  targetPosition: { x: number; y: number };
  initialPosition: { x: number; y: number };
  segmentIcon: React.ReactNode;
}

function PipelineSegment({ type, onSnap, isSnapped, targetPosition, initialPosition, segmentIcon }: PipelineSegmentProps) {
  const [dragOffset, setDragOffset] = useState({ x: 0, y: 0 });

  const segmentSize = 96; 
  const segmentCenterOffset = { x: segmentSize / 2, y: segmentSize / 2 };

  const snapTranslation = {
    x: targetPosition.x - initialPosition.x - segmentCenterOffset.x,
    y: targetPosition.y - initialPosition.y - segmentCenterOffset.y,
  };

  const handleDragEnd = (_: any, info: any) => {
    const currentDragX = dragOffset.x + info.offset.x;
    const currentDragY = dragOffset.y + info.offset.y;

    const pieceCenterAbsX = initialPosition.x + currentDragX + segmentCenterOffset.x;
    const pieceCenterAbsY = initialPosition.y + currentDragY + segmentCenterOffset.y;

    const distanceX = pieceCenterAbsX - targetPosition.x;
    const distanceY = pieceCenterAbsY - targetPosition.y;
    const distance = Math.sqrt(distanceX * distanceX + distanceY * distanceY);

    if (distance < 60) {
      onSnap(type);
    } else {
      setDragOffset({ x: currentDragX, y: currentDragY });
    }
  };

  const dragConstraints = { left: -500, right: 500, top: -500, bottom: 500 };

  return (
    <motion.div
      drag={!isSnapped}
      dragConstraints={dragConstraints}
      dragElastic={0.1}
      dragMomentum={false}
      onDragEnd={handleDragEnd}
      initial={{ opacity: 0, scale: 0.5 }}
      animate={{ 
        opacity: 1, 
        scale: 1, 
        x: isSnapped ? snapTranslation.x : dragOffset.x, 
        y: isSnapped ? snapTranslation.y : dragOffset.y,
        rotate: isSnapped ? 0 : [0, 5, -5, 0] 
      }}
      transition={{ type: isSnapped ? "spring" : "tween", stiffness: 200, damping: 20 }}
      whileHover={{ scale: isSnapped ? 1 : 1.1 }}
      whileDrag={{ scale: 1.15, zIndex: 50 }}
      className={`absolute w-24 h-24 rounded-xl shadow-2xl transition-colors ${
        isSnapped ? 'bg-green-600/90 border-green-400' : 'bg-gray-700/90 border-gray-500'
      } border-4 flex items-center justify-center cursor-${isSnapped ? 'default' : 'grab'}`}
      style={{
        zIndex: isSnapped ? 10 : 20, 
        left: initialPosition.x,
        top: initialPosition.y,
      }}
    >
      <AnimatePresence mode="wait">
        {isSnapped ? (
          <motion.span
            key="check"
            initial={{ opacity: 0, scale: 0.5 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.5 }}
            className="text-4xl text-white"
          >
            ✅
          </motion.span>
        ) : (
          <motion.div
            key="icon"
            initial={{ opacity: 0, scale: 0.5 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.5 }}
            className="text-white/70"
          >
            {segmentIcon}
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
}

const TargetSocket = forwardRef<HTMLDivElement, { children: React.ReactNode, isActive: boolean }>(
  ({ children, isActive }, ref) => {
    return (
      <div 
        ref={ref}
        className={`w-28 h-28 rounded-xl border-4 flex items-center justify-center transition-all duration-300 ${
          isActive 
            ? 'border-dashed border-yellow-400/80 bg-gray-900/40 scale-105' 
            : 'border-gray-600/50 bg-gray-800/30'
        }`}
      >
        {children}
      </div>
    );
  }
);
TargetSocket.displayName = "TargetSocket";

interface ChemistryGameLoadingProps {
  lambdaStatuses: {
    lambda0?: string;
    lambda1?: string;
    lambda2?: string;
    lambda3?: string;
    lambda4?: string;
  };
}

export function ChemistryGameLoading({ lambdaStatuses }: ChemistryGameLoadingProps) {
  const [pipelineSegments, setPipelineSegments] = useState({
    processor: false,
    router: false,
    output: false,
  });
  const [isSwitchOn, setIsSwitchOn] = useState(false);
  const [showFlow, setShowFlow] = useState(false);
  const [currentFact, setCurrentFact] = useState(0);
  const [score, setScore] = useState(0);

  const containerRef = useRef<HTMLDivElement>(null);
  const processorTargetRef = useRef<HTMLDivElement>(null);
  const routerTargetRef = useRef<HTMLDivElement>(null);
  const outputTargetRef = useRef<HTMLDivElement>(null);

  const [targetPositions, setTargetPositions] = useState({
    processor: { x: 0, y: 0 }, 
    router: { x: 0, y: 0 },
    output: { x: 0, y: 0 }, 
  });

  const completedCount = Object.values(lambdaStatuses).filter(s => s === "completed").length;
  const totalLambdas = 5;
  const isCircuitConnected = pipelineSegments.processor && pipelineSegments.router && pipelineSegments.output;
  const isLightOn = isCircuitConnected && isSwitchOn;
  const gameDisabled = completedCount >= totalLambdas;

  const initialSegmentPositions = {
    processor: { x: 40, y: 80 }, 
    router: { x: 40, y: 240 },
    output: { x: 40, y: 400 }, 
  };

  useEffect(() => {
    const updateMeasurements = () => {
      if (!containerRef.current || !processorTargetRef.current || !routerTargetRef.current || !outputTargetRef.current) return;

      const containerRect = containerRef.current.getBoundingClientRect();

      const getRelativeCenter = (elem: HTMLElement) => {
        const rect = elem.getBoundingClientRect();
        return {
          x: (rect.left - containerRect.left) + (rect.width / 2),
          y: (rect.top - containerRect.top) + (rect.height / 2)
        };
      };

      setTargetPositions({
        processor: getRelativeCenter(processorTargetRef.current),
        router: getRelativeCenter(routerTargetRef.current),
        output: getRelativeCenter(outputTargetRef.current),
      });
    };

    updateMeasurements();
    window.addEventListener('resize', updateMeasurements);
    setTimeout(updateMeasurements, 100);
    return () => window.removeEventListener('resize', updateMeasurements);
  }, []); 

  useEffect(() => {
    const interval = setInterval(() => {
      setCurrentFact((prev) => (prev + 1) % loadingFacts.length);
    }, 6000);
    return () => clearInterval(interval);
  }, []);

  useEffect(() => {
    if (isLightOn) {
      setShowFlow(true);
      setTimeout(() => setShowFlow(false), 1500);
    } else {
      if (showFlow) setShowFlow(false);
    }
  }, [isLightOn, showFlow]);

  const handleSnap = (type: keyof typeof pipelineSegments) => {
    setPipelineSegments((prev) => ({ ...prev, [type]: true }));
  };

  const handleSwitchToggle = () => {
    if (isCircuitConnected && !gameDisabled) {
      setIsSwitchOn((prev) => {
          const newState = !prev;
          if (newState === true) setScore((s) => s + 1);
          return newState;
      });
    }
  };

  const handleReset = () => {
    setPipelineSegments({ processor: false, router: false, output: false });
    setIsSwitchOn(false);
  };

  let instructionText = "";
  if (gameDisabled) instructionText = "Analysis Complete! 🎉";
  else if (!pipelineSegments.processor) instructionText = "Drag the Processor (⚡) into the top target.";
  else if (!pipelineSegments.router) instructionText = "Drag the Router (🔄) into the middle target.";
  else if (!pipelineSegments.output) instructionText = "Drag the Output (💾) into the bottom target.";
  else if (!isSwitchOn) instructionText = "Pipeline Connected! Click the Power Switch! 💡";
  else instructionText = "System Active! Keep power ON for analysis. ⚡";

  const segmentsData: { type: 'processor' | 'router' | 'output', icon: React.ReactNode, key: number }[] = [
    { type: 'processor', icon: <Zap className="size-10 text-yellow-300" />, key: 1 },
    { type: 'router', icon: <RefreshCw className="size-10 text-blue-300" />, key: 2 },
    { type: 'output', icon: <Server className="size-10 text-red-300" />, key: 3 },
  ];

  return (
    <div className="w-full max-w-4xl space-y-6">
      <Card className="bg-card/50 backdrop-blur-xl border-white/10 shadow-2xl overflow-hidden">
        <CardHeader className="text-center pb-4">
          {/* Lottie Rocket Animation */}
          <div className="flex justify-center -mb-8 -mt-8 pointer-events-none">
             <div className="w-[250px] h-[250px]">
                <DotLottieReact
                  src="https://lottie.host/25f5ae4c-2d2b-4ec3-996b-fab96343ebd0/nB1uKulsjx.lottie"
                  loop
                  autoplay
                />
             </div>
          </div>

          <h2 className="text-2xl font-display font-bold mb-2 relative z-10">
            AI Data Pipeline Initialization
          </h2>
          <p className="text-muted-foreground text-sm relative z-10">
            Assemble the data flow pipeline to start the Lambda analysis.
          </p>
        </CardHeader>

        <CardContent className="space-y-6">
          {/* Lambda Progress Bar */}
          <div className="grid grid-cols-5 gap-2">
            {[0, 1, 2, 3, 4].map((i) => {
              const status = lambdaStatuses[`lambda${i}` as keyof typeof lambdaStatuses];
              const isCompleted = status === "completed";
              return (
                <div key={i} className="text-center space-y-2">
                  <motion.div
                    animate={{
                      scale: isCompleted ? [1, 1.2, 1] : 1,
                      backgroundColor: isCompleted ? "#10b981" : "#374151",
                    }}
                    transition={{ duration: 0.5 }}
                    className="h-2 rounded-full"
                  />
                  <div className="text-xs text-muted-foreground">
                    {isCompleted ? "✓" : "⏳"} Lambda {i}
                  </div>
                </div>
              );
            })}
          </div>

          <div className="text-center space-y-2">
            <div className="text-4xl font-bold text-primary">
              {completedCount} / {totalLambdas}
            </div>
            <div className="text-sm text-muted-foreground">
              Lambda Functions Completed
            </div>
          </div>

          {/* Game Container */}
          <div ref={containerRef} className="relative h-[600px] bg-gradient-to-br from-indigo-900/20 to-purple-900/20 rounded-lg border-2 border-white/10 overflow-hidden select-none">

            {/* Instructions */}
            <div className="absolute top-4 left-1/2 -translate-x-1/2 w-full max-w-md text-center z-30">
                <motion.div
                    key={instructionText}
                    initial={{ opacity: 0, y: -10 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="bg-black/60 backdrop-blur px-4 py-2 rounded-full border border-white/10 text-sm inline-block"
                >
                    {instructionText}
                </motion.div>
            </div>

            {/* Static Visual Layout */}
            <div className="absolute inset-0 flex flex-col items-center justify-center pt-12 pb-4 pointer-events-none">
                {/* Target 1 */}
                <TargetSocket ref={processorTargetRef} isActive={!pipelineSegments.processor}>
                    <Zap className="size-8 text-yellow-300/50" />
                </TargetSocket>
                <div className="h-12 w-1 bg-gray-700/50 rounded-full my-2" />

                {/* Target 2 */}
                <TargetSocket ref={routerTargetRef} isActive={pipelineSegments.processor && !pipelineSegments.router}>
                    <RefreshCw className="size-8 text-blue-300/50" />
                </TargetSocket>
                <div className="h-12 w-1 bg-gray-700/50 rounded-full my-2" />

                {/* Target 3 */}
                <TargetSocket ref={outputTargetRef} isActive={pipelineSegments.router && !pipelineSegments.output}>
                    <Server className="size-8 text-red-300/50" />
                </TargetSocket>
            </div>

            {/* Draggable Segments Layer */}
            {segmentsData.map((data) => (
                <PipelineSegment
                    key={data.key}
                    type={data.type}
                    onSnap={handleSnap}
                    isSnapped={pipelineSegments[data.type]}
                    targetPosition={targetPositions[data.type]}
                    initialPosition={initialSegmentPositions[data.type]}
                    segmentIcon={data.icon}
                />
            ))}

            {/* Data Flow Effect */}
            <AnimatePresence>
              {showFlow && (
                <div className="absolute inset-0 flex justify-center pointer-events-none z-20">
                    <motion.div 
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        className="relative w-4 h-full overflow-hidden"
                    >
                        {[...Array(8)].map((_, i) => (
                            <motion.div
                                key={i}
                                initial={{ y: targetPositions.processor.y, opacity: 0 }}
                                animate={{ 
                                    y: targetPositions.output.y + 50, 
                                    opacity: [0, 1, 1, 0] 
                                }}
                                transition={{ 
                                    duration: 2, 
                                    repeat: Infinity, 
                                    delay: i * 0.25,
                                    ease: "linear"
                                }}
                                className="absolute left-1 w-2 h-2 rounded-full bg-yellow-400 shadow-[0_0_8px_rgba(250,204,21,1)]"
                            />
                        ))}
                    </motion.div>
                </div>
              )}
            </AnimatePresence>

            {/* Switch (Bottom Right) */}
            <div className="absolute bottom-8 right-8 z-40">
              <motion.button
                onClick={handleSwitchToggle}
                disabled={gameDisabled || !isCircuitConnected}
                whileHover={{ scale: 1.1 }}
                whileTap={{ scale: 0.95 }}
                className={`relative w-20 h-12 rounded-full border-4 transition-colors ${
                  isSwitchOn 
                    ? 'bg-green-500 border-green-600' 
                    : 'bg-gray-600 border-gray-700'
                } ${(!isCircuitConnected || gameDisabled) ? 'opacity-50 cursor-default' : 'cursor-pointer'}`}
              >
                <motion.div
                  animate={{ x: isSwitchOn ? 32 : 0 }}
                  transition={{ type: "spring", stiffness: 500, damping: 30 }}
                  className="absolute top-0 left-0 w-10 h-10 bg-white rounded-full shadow-lg flex items-center justify-center"
                >
                  <Power className={`size-6 ${isSwitchOn ? 'text-green-500' : 'text-gray-500'}`} />
                </motion.div>
              </motion.button>
              <div className="text-center text-xs text-muted-foreground mt-2 font-mono">
                {isSwitchOn ? 'PWR ON' : 'PWR OFF'}
              </div>
            </div>

            {/* Reset Button (Bottom Left) */}
            <div className="absolute bottom-8 left-8 z-40">
                <motion.button
                    onClick={handleReset}
                    whileHover={{ scale: 1.05 }}
                    whileTap={{ scale: 0.95 }}
                    className="flex items-center gap-2 bg-gray-800/80 hover:bg-gray-700 text-white/80 text-xs px-4 py-2 rounded-lg border border-white/10 backdrop-blur"
                >
                    <Puzzle className="size-3" /> Reset
                </motion.button>
            </div>

            {/* Score (Top Right) */}
            <div className="absolute top-4 right-4 bg-black/40 px-3 py-2 rounded-lg border border-white/10 backdrop-blur">
              <div className="text-[10px] uppercase tracking-wider text-muted-foreground">Activated</div>
              <div className="text-xl font-bold text-primary font-mono text-center">{score}</div>
            </div>
          </div>

          {/* Fun Facts Carousel */}
          <div className="min-h-[60px] bg-gradient-to-r from-primary/10 to-purple-500/10 rounded-lg p-4 border border-white/10">
            <AnimatePresence mode="wait">
              <motion.div
                key={currentFact}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -20 }}
                transition={{ duration: 0.5 }}
                className="flex items-center gap-3"
              >
                <Sparkles className="size-5 text-primary flex-shrink-0" />
                <p className="text-sm font-medium">{loadingFacts[currentFact]}</p>
              </motion.div>
            </AnimatePresence>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}