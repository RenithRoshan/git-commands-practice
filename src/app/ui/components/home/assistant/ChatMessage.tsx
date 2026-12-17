import React from 'react';
import { ChatMessage as ChatMessageType } from './types';
import LeadCard from './LeadCard';
import LeadList from './LeadList';
import SummaryChart from './SummaryChart';
import { Bot, User, Volume2 } from 'lucide-react';
import clsx from 'clsx';
import { ColorScheme } from '@/types/BizInfo';
import AppColor from '@/lib/config/AppColors';

interface Props {
  message: ChatMessageType;
  colorScheme?: ColorScheme;
  onSpeak?: (text: string) => void;
}

const ChatMessageComponent=({ message, colorScheme, onSpeak }: Props) => {
  const isUser = message.role === 'user';

  return (
    <div className={clsx("flex w-full mb-6", isUser ? "justify-end" : "justify-start")}>
      {!isUser && (
        <div className="w-8 h-8 rounded-full flex items-center justify-center flex-shrink-0 mr-3 mt-1 shadow-md"
       style={{
          backgroundColor: colorScheme?.primaryColor
        }}>
          <Bot size={16} className="text-white" />
        </div>
      )}
      
      <div className={clsx(
        "max-w-[85%] flex flex-col gap-2",
        isUser ? "items-end" : "items-start"
      )}>
        {message.text && (
          <div className="relative group">
            <div className={clsx(
              "px-5 py-3.5 rounded-2xl text-base leading-relaxed shadow-sm whitespace-pre-wrap relative z-10",
              isUser 
                ? "bg-slate-900 text-white rounded-tr-sm" 
                : "bg-white text-slate-800 border border-slate-100 rounded-tl-sm"
            )}>
              {message.text}
            </div>
            
            {/* Play Button for AI messages */}
            {!isUser && onSpeak && (
              <button 
                onClick={() => onSpeak(message.text || '')}
                className="absolute -right-8 top-1/2 -translate-y-1/2 p-1.5 text-slate-400 hover:text-indigo-600 opacity-0 group-hover:opacity-100 transition-opacity"
                title="Read aloud"
              >
                <Volume2 size={16} />
              </button>
            )}
          </div>
        )}

        {message.data && message.data.type === 'lead_created' && (
          <div className="w-full max-w-sm mt-1">
            <LeadCard lead={message.data.payload} />
          </div>
        )}

        {message.data && message.data.type === 'lead_list' && (
          <div className="w-full mt-2">
            <LeadList leads={message.data.payload} />
          </div>
        )}

        {message.data && message.data.type === 'summary' && (
          <div className="w-full max-w-sm mt-1">
            <SummaryChart data={message.data.payload} />
          </div>
        )}
      </div>

       {isUser && (
        <div className="w-8 h-8 rounded-full bg-slate-200 flex items-center justify-center flex-shrink-0 ml-3 mt-1">
          <User size={16} className="text-slate-500" />
        </div>
      )}
    </div>
  );
};
 

const ChatMessageComponentOld: React.FC<Props> = ({ message, onSpeak }) => {
  const isUser = message.role === 'user';

  return (
    <div className={clsx("flex w-full mb-6", isUser ? "justify-end" : "justify-start")}>
      {!isUser && (
        <div className="w-8 h-8 rounded-full bg-indigo-600 flex items-center justify-center flex-shrink-0 mr-3 mt-1 shadow-md">
          <Bot size={16} className="text-white" />
        </div>
      )}
      
      <div className={clsx(
        "max-w-[85%] flex flex-col gap-2",
        isUser ? "items-end" : "items-start"
      )}>
        {message.text && (
          <div className="relative group">
            <div className={clsx(
              "px-5 py-3.5 rounded-2xl text-base leading-relaxed shadow-sm whitespace-pre-wrap relative z-10",
              isUser 
                ? "bg-slate-900 text-white rounded-tr-sm" 
                : "bg-white text-slate-800 border border-slate-100 rounded-tl-sm"
            )}>
              {message.text}
            </div>
            
            {/* Play Button for AI messages */}
            {!isUser && onSpeak && (
              <button 
                onClick={() => onSpeak(message.text || '')}
                className="absolute -right-8 top-1/2 -translate-y-1/2 p-1.5 text-slate-400 hover:text-indigo-600 opacity-0 group-hover:opacity-100 transition-opacity"
                title="Read aloud"
              >
                <Volume2 size={16} />
              </button>
            )}
          </div>
        )}

        {message.data && message.data.type === 'lead_created' && (
          <div className="w-full max-w-sm mt-1">
            <LeadCard lead={message.data.payload} />
          </div>
        )}

        {message.data && message.data.type === 'lead_list' && (
          <div className="w-full mt-2">
            <LeadList leads={message.data.payload} />
          </div>
        )}

        {message.data && message.data.type === 'summary' && (
          <div className="w-full max-w-sm mt-1">
            <SummaryChart data={message.data.payload} />
          </div>
        )}
      </div>

       {isUser && (
        <div className="w-8 h-8 rounded-full bg-slate-200 flex items-center justify-center flex-shrink-0 ml-3 mt-1">
          <User size={16} className="text-slate-500" />
        </div>
      )}
    </div>
  );
};

export default ChatMessageComponent;