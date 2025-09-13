
'use client';

import { useEffect, useState, useRef } from 'react';
import 'regenerator-runtime/runtime';
import SpeechRecognition, { useSpeechRecognition } from 'react-speech-recognition';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Bot, User, Volume2, Loader2, Send, Sparkles, StopCircle, Mic, MicOff } from 'lucide-react';
import { askAiTutor } from '@/ai/flows/ask-ai-tutor';
import { useToast } from '@/hooks/use-toast';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { cn } from '@/lib/utils';

type Message = {
  role: 'user' | 'assistant';
  content: string;
};

interface AiTutorModalProps {
  isOpen: boolean;
  onOpenChange: (open: boolean) => void;
  courseTitle: string;
}

export default function AiTutorModal({ isOpen, onOpenChange, courseTitle }: AiTutorModalProps) {
  const [messages, setMessages] = useState<Message[]>([]);
  const [userInput, setUserInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [voices, setVoices] = useState<SpeechSynthesisVoice[]>([]);
  const [selectedVoice, setSelectedVoice] = useState<string>('');
  const [ttsState, setTtsState] = useState<{ isPlaying: boolean, content: string, highlightedWord: number }>({ isPlaying: false, content: '', highlightedWord: -1 });

  const scrollAreaRef = useRef<HTMLDivElement>(null);
  const { toast } = useToast();
  
  const {
    transcript,
    listening,
    resetTranscript,
    browserSupportsSpeechRecognition
  } = useSpeechRecognition();

  useEffect(() => {
    if (isOpen && messages.length === 0 && courseTitle === 'General') {
        setMessages([{role: 'assistant', content: 'Hello! You can ask me a general question, or select a course to ask specific questions about it.'}])
    }
  }, [isOpen, messages.length, courseTitle]);

  useEffect(() => {
    if (!browserSupportsSpeechRecognition && isOpen) {
      toast({ variant: 'destructive', title: 'Unsupported Browser', description: 'Voice commands are not supported in this browser.'})
    }
  }, [browserSupportsSpeechRecognition, isOpen, toast]);

  useEffect(() => {
    if (transcript) {
      setUserInput(transcript);
    }
  }, [transcript]);

  useEffect(() => {
    // When the modal is closed, stop listening
    if (!isOpen) {
      SpeechRecognition.stopListening();
      resetTranscript();
    }
  }, [isOpen, resetTranscript]);


  useEffect(() => {
    const loadVoices = () => {
      const availableVoices = window.speechSynthesis.getVoices();
      setVoices(availableVoices);
      if (availableVoices.length > 0) {
        const defaultVoice = availableVoices.find(v => v.lang.startsWith('en') && v.default) || availableVoices[0];
        setSelectedVoice(defaultVoice.name);
      }
    };
    window.speechSynthesis.onvoiceschanged = loadVoices;
    loadVoices();
    return () => { window.speechSynthesis.onvoiceschanged = null; };
  }, []);

  useEffect(() => {
    if (scrollAreaRef.current) {
      scrollAreaRef.current.scrollTo({ top: scrollAreaRef.current.scrollHeight, behavior: 'smooth' });
    }
  }, [messages]);

  const handleSendMessage = async () => {
    if (!userInput.trim() || isLoading) return;

    SpeechRecognition.stopListening();
    resetTranscript();

    const newUserMessage: Message = { role: 'user', content: userInput };
    setMessages((prev) => [...prev, newUserMessage]);
    setUserInput('');
    setIsLoading(true);

    try {
      const { answer } = await askAiTutor({ courseTitle, userQuestion: userInput });
      const newAiMessage: Message = { role: 'assistant', content: answer };
      setMessages((prev) => [...prev, newAiMessage]);
    } catch (error) {
      console.error("Error asking AI tutor:", error);
      toast({ variant: 'destructive', title: 'AI Error', description: 'Could not get a response from the AI tutor.' });
      const lastMessage = messages[messages.length-1];
      if (lastMessage.role === 'user') {
        setMessages((prev) => prev.slice(0, -1)); // Remove user message on error if it was the last one
      }
    } finally {
      setIsLoading(false);
    }
  };

  const handleReadAloud = (text: string) => {
    if (ttsState.isPlaying && ttsState.content === text) {
      window.speechSynthesis.cancel();
      setTtsState({ isPlaying: false, content: '', highlightedWord: -1 });
      return;
    }
    
    const utterance = new SpeechSynthesisUtterance(text);
    const voice = voices.find(v => v.name === selectedVoice);
    if (voice) utterance.voice = voice;

    let wordIndex = 0;
    
    utterance.onboundary = (event) => {
      if (event.name === 'word') {
          // This is a rough estimation of word highlighting
          const textUpToChar = text.substring(0, event.charIndex);
          wordIndex = textUpToChar.split(/\s+/).length - 1;
          setTtsState(s => ({ ...s, highlightedWord: wordIndex }));
      }
    };

    utterance.onend = () => {
      setTtsState({ isPlaying: false, content: '', highlightedWord: -1 });
    }
    utterance.onerror = () => {
      toast({ variant: "destructive", title: "Speech Error", description: "Could not read the text aloud." });
      setTtsState({ isPlaying: false, content: '', highlightedWord: -1 });
    }

    setTtsState({ isPlaying: true, content: text, highlightedWord: -1 });
    window.speechSynthesis.cancel(); // Stop any previous speech
    window.speechSynthesis.speak(utterance);
  };
  
  const renderMessageContent = (message: Message) => {
    if (ttsState.isPlaying && ttsState.content === message.content) {
      const words = message.content.split(/\s+/);
      return words.map((word, index) => (
        <span key={index} className={cn(index === ttsState.highlightedWord && 'bg-primary/20 rounded', 'mr-1')}>
          {word}
        </span>
      ));
    }
    return message.content;
  };
  
  const toggleListening = () => {
    if (listening) {
      SpeechRecognition.stopListening();
    } else {
      resetTranscript();
      SpeechRecognition.startListening({ continuous: true });
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={onOpenChange}>
      <DialogContent className="w-[95vw] max-w-2xl h-[80vh] flex flex-col p-0 gap-0">
        <DialogHeader className="p-4 border-b">
          <DialogTitle className="flex items-center gap-2 text-xl">
            <Sparkles className="text-accent" />
            Ask Naviya AI
          </DialogTitle>
          <DialogDescription>
            {courseTitle !== 'General' ? `Your personal tutor for "${courseTitle}"` : 'Your personal AI assistant'}
          </DialogDescription>
        </DialogHeader>
        <ScrollArea className="flex-1" ref={scrollAreaRef}>
          <div className="p-4 space-y-6">
            {messages.map((message, index) => (
              <div key={index} className={cn('flex items-start gap-3', message.role === 'user' ? 'justify-end' : '')}>
                {message.role === 'assistant' && (
                  <Avatar className="w-8 h-8 border-2 border-primary">
                    <AvatarFallback className="bg-primary text-primary-foreground"><Bot size={18}/></AvatarFallback>
                  </Avatar>
                )}
                <div className={cn('max-w-[80%] rounded-lg p-3 text-sm', message.role === 'user' ? 'bg-primary text-primary-foreground' : 'bg-secondary')}>
                  <p className="leading-relaxed prose prose-sm">{renderMessageContent(message)}</p>
                  {message.role === 'assistant' && (
                    <Button variant="ghost" size="icon" className="w-7 h-7 mt-2" onClick={() => handleReadAloud(message.content)}>
                        {ttsState.isPlaying && ttsState.content === message.content ? <StopCircle className="w-4 h-4 text-accent" /> : <Volume2 className="w-4 h-4 text-accent" />}
                    </Button>
                  )}
                </div>
                 {message.role === 'user' && (
                  <Avatar className="w-8 h-8">
                    <AvatarFallback><User size={18}/></AvatarFallback>
                  </Avatar>
                )}
              </div>
            ))}
            {isLoading && (
              <div className="flex items-start gap-3">
                <Avatar className="w-8 h-8 border-2 border-primary">
                   <AvatarFallback className="bg-primary text-primary-foreground"><Bot size={18}/></AvatarFallback>
                </Avatar>
                <div className="bg-secondary rounded-lg p-3 flex items-center">
                    <Loader2 className="w-5 h-5 animate-spin"/>
                </div>
              </div>
            )}
          </div>
        </ScrollArea>
        <DialogFooter className="p-4 border-t gap-2 sm:gap-0 flex-col sm:flex-row">
          <div className="flex-1 flex gap-2 items-center">
             <Select value={selectedVoice} onValueChange={setSelectedVoice}>
              <SelectTrigger className="w-full sm:w-[180px]">
                <SelectValue placeholder="Select a voice" />
              </SelectTrigger>
              <SelectContent>
                {voices.map(voice => (
                  <SelectItem key={voice.name} value={voice.name}>{voice.name} ({voice.lang})</SelectItem>
                ))}
              </SelectContent>
            </Select>
            <div className="relative w-full">
              <Input
                placeholder="Ask a question..."
                value={userInput}
                onChange={(e) => setUserInput(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && !e.shiftKey && (e.preventDefault(), handleSendMessage())}
                disabled={isLoading}
                className="pr-20 sm:pr-24"
              />
              <div className="absolute right-1 top-1/2 -translate-y-1/2 flex items-center">
                {browserSupportsSpeechRecognition && (
                    <Button type="button" size="icon" variant={listening ? 'destructive' : 'ghost'} className="h-8 w-8" onClick={toggleListening} disabled={isLoading}>
                      {listening ? <MicOff className="h-4 w-4" /> : <Mic className="h-4 w-4" />}
                      <span className="sr-only">{listening ? 'Stop listening' : 'Start listening'}</span>
                    </Button>
                )}
                <Button type="submit" size="icon" className="h-8 w-8" onClick={handleSendMessage} disabled={isLoading || !userInput.trim()}>
                    <Send className="h-4 w-4" />
                    <span className="sr-only">Send</span>
                </Button>
              </div>
            </div>
          </div>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

    