'use client';
import { useEffect, useRef, useState } from "react";
import { BarChart2, Clock, Laptop, MessageCircle, Mic, MicOff, Plus, Save, Scissors, Send, Server, Settings, Users, Volume2, VolumeX, X } from "lucide-react";
import { ApiConfig, sendMessageToGemini } from "@/app/services/geminiService";
import { ChatMessage } from "./types";
import ChatMessageComponent from "./ChatMessage";
import { ExplorePopular, ExplorePopularProps } from "@/types/HomeViewModel";
import { useAuth } from "@/context/AuthContext"; 
import { BizInfo } from "@/types/BizInfo";
import AppColor from "@/lib/config/AppColors";
import { ImgContainer } from "../../ImgContainer";
import { AnimatePresence, motion } from "framer-motion";
import { useCart } from "@/context/cart_context";
 

export default function ChatBizAssistant({
  bizData,
  accessToken,
  isShowSettings
}: {
  bizData: BizInfo;
  accessToken: string;
  isShowSettings: boolean;
}) {
  const colorScheme = bizData.business.profile.colorScheme;

  const [bizInfo, setBizInfo] = useState<BizInfo>();

  useEffect(() => {
    setBizInfo(bizData);
  }, [bizData]);
    
  const [isOpen, setIsOpen] = useState(false);

  const toggleChat = () => setIsOpen(!isOpen);

  

  // Settings State
  const [showSettings, setShowSettings] = useState(isShowSettings);
  const [apiConfig, setApiConfig] = useState<ApiConfig>({
    businessId: `${bizData?.bizId}`,
    name: `${bizData?.ogTitle}`,
    token: accessToken,
    mode: 'server'
  }); 

  // App State
  const [isSoundEnabled, setIsSoundEnabled] = useState(false); // Default off

  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: 'welcome',
      role: 'model',
      text: `Hello! I am connected to ${bizData.ogTitle}, May i help you!`,
      timestamp: Date.now()
    }
  ]);
  const [inputText, setInputText] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [isListening, setIsListening] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const { items } = useCart();
  const cartHasItem = items.length > 0;

  // Load Settings from LocalStorage on Mount
  useEffect(() => {
    const savedConfig = localStorage.getItem('salon_app_config');
    if (savedConfig) {
      const parsed = JSON.parse(savedConfig);
      // Ensure mode exists for legacy configs
      if (!parsed.mode) parsed.mode = 'server';

      setApiConfig(parsed); 
    }
  }, []);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);
 

  // Text to Speech Function
  const speakText = (text: string) => {
    if (!window.speechSynthesis) return;

    window.speechSynthesis.cancel();

    let textToSpeak = text
      .replace(/\*{1,2}/g, '')
      .replace(/#{1,6}\s?/g, '')
      .replace(/\b(\d+)\.0\b/g, '$1');

    const utterance = new SpeechSynthesisUtterance(textToSpeak);
    utterance.rate = 1;
    utterance.pitch = 1;
    window.speechSynthesis.speak(utterance);
  };

  const handleSendMessage = async () => {
    if (!inputText.trim()) return;

    if (isListening) setIsListening(false);

    const userMsg: ChatMessage = {
      id: Date.now().toString(),
      role: 'user',
      text: inputText,
      timestamp: Date.now()
    };

    setMessages(prev => [...prev, userMsg]);
    setInputText('');
    setIsLoading(true);

    try {
      // Pass the current config to the API service
      const response = await sendMessageToGemini(userMsg.text || '', apiConfig);

      const modelMsg: ChatMessage = {
        id: (Date.now() + 1).toString(),
        role: 'model',
        text: response.text,
        data: response.toolResult,
        timestamp: Date.now()
      };

      setMessages(prev => [...prev, modelMsg]);

      if (isSoundEnabled) {
        speakText(response.text);
      }

    } catch (error) {
      console.error(error);
      const errorMsg: ChatMessage = {
        id: Date.now().toString(),
        role: 'model',
        text: "Sorry, I could not reach the server.",
        timestamp: Date.now()
      };
      setMessages(prev => [...prev, errorMsg]);
      if (isSoundEnabled) speakText(errorMsg.text || '');
    } finally {
      setIsLoading(false);
    }
  };

  const toggleListening = () => {
    if (isListening) {
      setIsListening(false);
      return;
    }

    if (!('webkitSpeechRecognition' in window) && !('SpeechRecognition' in window)) {
      alert("Speech recognition is not supported in this browser.");
      return;
    }

    setIsListening(true);
    const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    const recognition = new SpeechRecognition();
    recognition.continuous = false;
    recognition.interimResults = false;
    recognition.lang = 'en-US';

    recognition.onresult = (event: any) => {
      const transcript = event.results[0][0].transcript;
      setInputText(transcript);
      setIsListening(false);
    };

    recognition.onerror = (event: any) => {
      console.error("Speech error", event.error);
      setIsListening(false);
    };

    recognition.onend = () => {
      setIsListening(false);
    };

    recognition.start();
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSendMessage();
    }
  };
  const imageUrl = bizData.image;
  const ogName = (bizData.ogTitle);
  const nameFirstLetter: string = ogName.length > 0 ? ogName.substring(0, 2).toUpperCase() : "";

  return (
    <>
      {/* Floating Button */}

      <ChatButton colorScheme={colorScheme} expanded={isOpen} setExpanded={toggleChat} cartHasItem={cartHasItem}/>
      {/* <button
        onClick={toggleChat}
        className={`fixed bottom-20 md:bottom-8 right-2 z-50 text-white rounded-full p-3 shadow-lg hover:bg-primaryDark transition-all`}
        style={{ backgroundColor: colorScheme.primary }}
        aria-label="Chat with QTick Assistant"
      >
        {isOpen ? <X size={22} /> : <MessageCircle size={22} />}
      </button> */}

      {/* Chat Box */}
      {isOpen && (
        <div className={`fixed bottom-32 ${cartHasItem ? "md:bottom-36 top-16" : "md:bottom-24 top-24"} right-6 bg-white border border-gray-200 rounded-xl shadow-2xl z-50 overflow-hidden animate-fadeIn`}>

          <div className="flex flex-col h-full  bg-slate-50 max-w-md mx-auto relative shadow-2xl overflow-hidden">
            {/* Header */}
            <header className="flex-none px-6 py-5  border-b border-slate-100 flex items-center justify-between z-10 sticky top-0"
                style={{
              backgroundColor: colorScheme.primary
            }}>
              <div className="flex items-center gap-2"> 
                    <ImgContainer
                        className="overflow-hidden rounded-md h-[40px] w-[40px]"
                        imgClassName="h-full w-full "
                        src={imageUrl}
                        alt={`${bizData.name}`}
                        color={`${colorScheme.onPrimaryBg}`}
                        borderColor={colorScheme.primaryLight}
                        backgroundColor={colorScheme.primaryBg}
                        placeHolderStr={nameFirstLetter}
                      />
                  {/* <JobIcon
                    agentType={bizData.business.agentType}
                    color={AppColor.grey_dark}
                  /> */}  
                <div>
                  <h1 className="text-xl font-bold text-white tracking-tight">{bizInfo?.ogTitle}</h1>
                  <div className="flex items-center gap-1.5">
                    <p className="text-xs text-white font-medium">ID: {bizInfo?.bizId}</p>
                    {/* <div className={`w-1.5 h-1.5 rounded-full ${apiConfig.mode === 'local' ? 'bg-amber-500' : 'bg-green-500'}`} title={apiConfig.mode === 'local' ? 'Local Mode' : 'Server Mode'}></div> */}
                  </div>
                </div>
              </div>

              <div className="flex items-center gap-3">
                {/* Settings Button */}
                {/* <button
                  onClick={() => setShowSettings(true)}
                  className="w-8 h-8 rounded-full flex items-center justify-center bg-slate-100 text-slate-600 hover:bg-slate-200 transition-colors"
                  title="API Settings"
                >
                  <Settings size={18} />
                </button> */}

                {/* Audio Toggle */}
                <button
                  onClick={() => setIsSoundEnabled(!isSoundEnabled)}
                  className={`w-8 h-8 rounded-full flex items-center justify-center transition-colors ${isSoundEnabled ? 'bg-indigo-100 text-indigo-600' : 'bg-slate-100 text-slate-400'}`}
                  title={isSoundEnabled ? "Mute Text-to-Speech" : "Enable Text-to-Speech"}
                >
                  {isSoundEnabled ? <Volume2 size={16} /> : <VolumeX size={16} />}
                </button>
              </div>
            </header>

            {/* Settings Modal */}
            {showSettings && (
              <div className="absolute inset-0 z-50 bg-black/50 backdrop-blur-sm flex items-center justify-center p-4 animate-fade-in">
                <div className="bg-white p-4 rounded-2xl w-full max-w-sm shadow-2xl overflow-hidden">
                  <div className="p-4 border-b border-slate-100 flex justify-between items-center bg-slate-50">
                    <h2 className="font-bold text-slate-800 flex items-center gap-2">
                      <Settings size={18} /> Connection Settings
                    </h2>
                    <button onClick={() => setShowSettings(false)} className="text-slate-400 hover:text-slate-600">
                      <X size={20} />
                    </button>
                  </div>

                  <div className="p-6 space-y-5">

                    {/* Connection Mode Toggle */}
                    <div>
                      <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-2">Connection Mode</label>
                      <div className="flex bg-slate-100 p-1 rounded-xl">
                        <button
                          onClick={() => setApiConfig({ ...apiConfig, mode: 'server' })}
                          className={`flex-1 flex items-center justify-center gap-2 py-2 rounded-lg text-sm font-semibold transition-all ${apiConfig.mode === 'server' ? 'bg-white text-indigo-600 shadow-sm' : 'text-slate-500 hover:text-slate-700'
                            }`}
                        >
                          <Server size={14} /> Server
                        </button>
                        <button
                          onClick={() => setApiConfig({ ...apiConfig, mode: 'local' })}
                          className={`flex-1 flex items-center justify-center gap-2 py-2 rounded-lg text-sm font-semibold transition-all ${apiConfig.mode === 'local' ? 'bg-white text-amber-600 shadow-sm' : 'text-slate-500 hover:text-slate-700'
                            }`}
                        >
                          <Laptop size={14} /> Local
                        </button>
                      </div>
                      <p className="text-[10px] text-slate-400 mt-1.5 text-center">
                        {apiConfig.mode === 'server' ? 'Using DigitalOcean Cloud API' : 'Using Localhost:8081'}
                      </p>
                    </div>  
                  </div>
                </div>
              </div>
            )}

            {/* Chat Area */}
            <main className="flex-1 overflow-y-auto p-4 scroll-smooth no-scrollbar">
              <div className="flex flex-col pb-4">
                {messages.map((msg) => (
                  <ChatMessageComponent
                    key={msg.id}
                    message={msg}
                    colorScheme={colorScheme}
                    onSpeak={(text) => speakText(text)}
                  />
                ))}

                {isLoading && (
                  <div className="flex justify-start mb-6">
                    <div className="w-8 h-8 rounded-full bg-indigo-600 flex items-center justify-center flex-shrink-0 mr-3 mt-1">
                      <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                    </div>
                    <div className="bg-white text-slate-500 px-5 py-3.5 rounded-r-2xl rounded-bl-2xl shadow-sm text-sm italic border border-slate-100">
                      Thinking...
                    </div>
                  </div>
                )}

                <div ref={messagesEndRef} />
              </div>
            </main>

            {/* Input Area */}
            <footer className="flex-none *:first-letter: bg-white border-t border-slate-100 z-20 p-4">

              {/* Quick Actions - Always Visible */}
              <div className="flex gap-2 mb-3 p-2 overflow-x-auto "> 
                {/* no-scrollbar */}
                <button
                  onClick={() => { setInputText("Get daily summary"); handleSendMessage(); }}
                  className="flex items-center gap-1.5 px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg text-xs font-semibold text-slate-600 hover:bg-slate-100 whitespace-nowrap"
                >
                  <BarChart2 size={14} /> Daily Pulse
                </button>
                <button
                  onClick={() => { setInputText("List all leads"); handleSendMessage(); }}
                  className="flex items-center gap-1.5 px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg text-xs font-semibold text-slate-600 hover:bg-slate-100 whitespace-nowrap"
                >
                  <Users size={14} /> Leads
                </button>
                <button
                  onClick={() => { setInputText("Is available today?"); handleSendMessage(); }}
                  className="flex items-center gap-1.5 px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg text-xs font-semibold text-slate-600 hover:bg-slate-100 whitespace-nowrap"
                >
                  <Clock size={14} /> Availability
                </button>
                <button
                  onClick={() => setInputText("Create lead for phone enquiry")}
                  className="flex items-center gap-1.5 px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg text-xs font-semibold text-slate-600 hover:bg-slate-100 whitespace-nowrap"
                >
                  <Plus size={14} /> New Client
                </button>
              </div>

              <div className="flex items-end gap-2 bg-slate-50 p-1.5 rounded-3xl border border-slate-200 focus-within:ring-2 focus-within:ring-indigo-500/20 focus-within:border-indigo-500 transition-all">
                <button
                  onClick={toggleListening}
                  className={`p-3 rounded-full transition-all duration-200 ${isListening ? 'bg-red-500 text-white animate-pulse' : 'text-slate-400 hover:text-slate-600 hover:bg-slate-200'}`}
                >
                  {isListening ? <MicOff size={20} /> : <Mic size={20} />}
                </button>

                <textarea
                  value={inputText}
                  onChange={(e) => setInputText(e.target.value)}
                  onKeyDown={handleKeyPress}
                  placeholder={isListening ? "Listening..." : "Ask your business assistant..."}
                  className="flex-1 bg-transparent border-0 focus:ring-0 p-3 max-h-32 resize-none text-slate-800 placeholder:text-slate-400 text-base"
                  rows={1}
                  style={{ minHeight: '44px' }}
                />

                <button
                  onClick={handleSendMessage}
                  disabled={!inputText.trim() || isLoading}
                  className={`p-3 rounded-full transition-all duration-200 ${inputText.trim() && !isLoading
                      ? ' text-white shadow-md hover:bg-indigo-700 transform hover:scale-105'
                      : 'bg-slate-200 text-slate-400 cursor-not-allowed'
                    }`}
                    style={{
                      backgroundColor: !isLoading ? colorScheme.primary : colorScheme.primaryBgLight
                    }}
                >
                  <Send size={20} />
                </button>
              </div>
            </footer>
          </div>
        </div>
      )}
    </>
  );
}
export function ChatButton({colorScheme, expanded, setExpanded, cartHasItem}) {
  const [ripples, setRipples] = useState<number[]>([]);
  const [isExpanded, setIsExpanded] = useState(false);

  const handleClick = (e: React.MouseEvent<HTMLButtonElement>) => {
    setIsExpanded(!expanded);
    setExpanded(prev => !prev);

    const id = Date.now();
    setRipples((prev) => [...prev, id]);

    setTimeout(() => {
      setRipples((prev) => prev.filter((r) => r !== id));
    }, 600);
  };

  return (
    <motion.button
      whileHover={{ scale: 1.05 }}
      whileTap={{ scale: 0.9 }}
      animate={isExpanded ? { boxShadow: "0 0 20px 6px rgba(255,255,255,0.5)" } : {}}
      transition={{ type: "spring", stiffness: 300 }}
      onClick={handleClick}
      className={`fixed ${cartHasItem ? "bottom-20 md:bottom-[90px]" : "bottom-8"} right-4 md:right-2 z-50 text-white rounded-full p-3 shadow-lg hover:bg-primaryDark transition-all overflow-hidden btn-shimmer`}
      style={{ backgroundColor: colorScheme.primary }}
    >
      <AnimatePresence>
        {ripples.map((id) => (
          <motion.span
            key={id}
            initial={{ opacity: 0.4, scale: 0 }}
            animate={{ opacity: 0, scale: 3 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.6, ease: "easeOut" }}
            className="absolute inset-0 bg-white rounded-full"
          />
        ))}
      </AnimatePresence>
      
        {expanded ? <X size={22} /> : <MessageCircle size={22} />}
    </motion.button>
  );
}