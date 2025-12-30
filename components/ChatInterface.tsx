
import React, { useState, useRef, useEffect } from 'react';
import { Message, Product, TrialTask } from '../types';

interface ChatInterfaceProps {
  task: TrialTask;
  trialNumber: number;
  totalTrials: number;
  onFirstMessage: () => void;
  onFinalSelection: (product: Product, interactionCount: number) => void;
}

const ChatInterface: React.FC<ChatInterfaceProps> = ({ 
  task, 
  trialNumber, 
  totalTrials, 
  onFirstMessage, 
  onFinalSelection 
}) => {
  const [messages, setMessages] = useState<Message[]>([]);
  const [inputValue, setInputValue] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const [interactionCount, setInteractionCount] = useState(0);
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages, isTyping]);

  const handleSend = async () => {
    const rawInput = inputValue.trim();
    if (!rawInput || isTyping) return;

    if (interactionCount === 0) {
      onFirstMessage();
    }

    setInteractionCount(prev => prev + 1);

    const userMessage: Message = {
      id: Date.now().toString(),
      role: 'user',
      content: rawInput
    };

    setMessages(prev => [...prev, userMessage]);
    setInputValue('');
    setIsTyping(true);

    // ==========================================
    // 增强型本地指令匹配
    // ==========================================
    
    const sanitize = (str: string) => str.replace(/[\s\p{P}]/gu, '');
    const cleanInput = sanitize(rawInput);
    const cleanInstruction = sanitize(task.instruction);

    if (cleanInput === cleanInstruction || (cleanInput.length > 10 && cleanInstruction.includes(cleanInput))) {
      await new Promise(resolve => setTimeout(resolve, 600)); 
      const aiMessage: Message = {
        id: (Date.now() + 1).toString(),
        role: 'assistant',
        content: `收到！已为您整理了该任务下所有 ${task.products.length} 款备选对象的详细对比信息：`,
        suggestedProducts: task.products,
        isFullComparison: true
      };
      setMessages(prev => [...prev, aiMessage]);
      setIsTyping(false);
      return;
    }

    const specialTriggers: Record<string, string> = {
      "你好": "您好！请复制并发送上方的【当前任务目标】，我将为您生成所有商品的详细维度对比图表。",
      "选择": "请查看下方生成的对比列表，点击您心仪商品下方的“选择此方案”按钮即可完成决策。"
    };

    if (specialTriggers[rawInput]) {
      await new Promise(resolve => setTimeout(resolve, 400));
      const aiMessage: Message = {
        id: (Date.now() + 1).toString(),
        role: 'assistant',
        content: specialTriggers[rawInput]
      };
      setMessages(prev => [...prev, aiMessage]);
      setIsTyping(false);
      return;
    }

    await new Promise(resolve => setTimeout(resolve, 500));
    const fallbackMessage: Message = {
      id: (Date.now() + 1).toString(),
      role: 'assistant',
      content: "系统检测到输入不匹配。为确保实验准确性，请直接【完整复制并发送上方蓝色区域的任务目标文字】。发送后，我将以图文结合的形式为您列出所有对象的详细维度对比。"
    };
    setMessages(prev => [...prev, fallbackMessage]);
    setIsTyping(false);
  };

  return (
    <div className="flex flex-col h-full max-w-4xl mx-auto bg-white rounded-3xl shadow-2xl overflow-hidden border border-gray-100">
      <div className="bg-gradient-to-r from-blue-600 to-indigo-700 p-5 text-white flex justify-between items-center shrink-0">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-white/20 rounded-xl flex items-center justify-center backdrop-blur-sm">
            <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
            </svg>
          </div>
          <div>
            <h1 className="text-lg font-bold">决策辅助系统</h1>
            <p className="text-xs opacity-75">Local Comparison Mode</p>
          </div>
        </div>
        <div className="px-4 py-1.5 bg-white/20 rounded-full text-sm font-black backdrop-blur-md border border-white/10">
          进度: {trialNumber} / {totalTrials}
        </div>
      </div>

      <div className="bg-blue-50 px-6 py-4 border-b border-blue-100">
        <div className="flex items-center gap-2 mb-1">
          <span className="text-[10px] font-black text-blue-400 uppercase tracking-widest">请复制并发送以下指令：</span>
        </div>
        <p className="text-sm text-blue-900 font-bold leading-relaxed select-all cursor-pointer hover:bg-blue-100 transition-colors rounded p-1">
          {task.instruction}
        </p>
      </div>

      <div ref={scrollRef} className="flex-grow overflow-y-auto p-6 space-y-8 bg-gray-50/50">
        {messages.length === 0 && (
          <div className="flex flex-col items-center justify-center h-full text-center space-y-4 opacity-40">
            <div className="w-16 h-16 bg-gray-200 rounded-full flex items-center justify-center">
              <svg xmlns="http://www.w3.org/2000/svg" className="h-8 w-8 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 5H6a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2v-1M8 5a2 2 0 002 2h2a2 2 0 002-2M8 5a2 2 0 012-2h2a2 2 0 012 2" />
              </svg>
            </div>
            <p className="text-sm max-w-xs font-bold italic">“ 复制上方指令并发送，即可开始分析对比 ”</p>
          </div>
        )}

        {messages.map((msg) => (
          <div key={msg.id} className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
            <div className={`max-w-[95%] ${msg.role === 'user' ? 'bg-blue-600 text-white rounded-2xl rounded-tr-none' : 'bg-white border border-gray-100 rounded-2xl rounded-tl-none'} p-5 shadow-sm`}>
              <div className="text-sm leading-relaxed whitespace-pre-wrap">{msg.content}</div>
              
              {msg.isFullComparison && msg.suggestedProducts && (
                <div className="mt-8 space-y-12">
                  {msg.suggestedProducts.map((product, pIdx) => (
                    <div key={product.id} className="space-y-4 animate-in fade-in slide-in-from-bottom-4 duration-700" style={{ animationDelay: `${pIdx * 150}ms` }}>
                      
                      {/* 1. 商品图 (尺寸缩小) */}
                      <div className="group relative rounded-2xl overflow-hidden border-2 border-white shadow-lg bg-gray-100">
                        <img src={product.imageUrl} alt={product.name} className="w-full h-40 object-cover transform group-hover:scale-105 transition-transform duration-500" />
                        <div className="absolute top-2 left-2 bg-blue-600 text-white w-8 h-8 rounded-lg flex items-center justify-center font-black text-sm shadow-md">
                          {pIdx + 1}
                        </div>
                      </div>

                      <div className="space-y-1">
                        <h4 className="text-xl font-black text-gray-900 tracking-tight">{product.name}</h4>
                        <p className="text-xs text-gray-500 font-medium italic">“ {product.summary} ”</p>
                      </div>

                      <div className="grid grid-cols-2 gap-3">
                        <div className="bg-orange-50 p-3 rounded-xl border border-orange-100 flex justify-between items-center">
                          <span className="text-[10px] font-black text-orange-400 uppercase">价格</span>
                          <span className="text-base font-black text-orange-600">¥ {product.price}</span>
                        </div>
                        <div className="bg-blue-50 p-3 rounded-xl border border-blue-100 flex justify-between items-center">
                          <span className="text-[10px] font-black text-blue-400 uppercase">评分</span>
                          <span className="text-base font-black text-blue-600">{product.rating} / 5.0</span>
                        </div>
                      </div>

                      <div className="bg-white rounded-xl border border-gray-100 p-4 shadow-inner">
                         <p className="text-[9px] text-gray-400 font-black uppercase tracking-[0.2em] mb-3 pb-2 border-b border-gray-50">
                           详细对比参数
                         </p>
                         <div className="grid grid-cols-2 gap-y-3 gap-x-4">
                            {product.attributes.map((attr, aIdx) => (
                              <div key={aIdx} className="flex flex-col border-l-2 border-gray-50 pl-2">
                                <span className="text-[9px] text-gray-400 font-bold mb-0.5">{attr.label}</span>
                                <span className="text-xs font-black text-gray-800">{attr.value}</span>
                              </div>
                            ))}
                         </div>
                      </div>

                      <button 
                        onClick={() => onFinalSelection(product, interactionCount)}
                        className="w-full py-3.5 bg-gray-900 text-white rounded-xl font-black text-sm hover:bg-black transition-all active:scale-[0.97] shadow-lg"
                      >
                        选择此商品并进入主观评价
                      </button>

                      {pIdx < msg.suggestedProducts.length - 1 && (
                        <div className="flex flex-col items-center py-4">
                          <div className="w-0.5 h-8 bg-gradient-to-b from-blue-100 to-transparent rounded-full"></div>
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        ))}
        
        {isTyping && (
          <div className="flex justify-start">
            <div className="bg-white border border-gray-100 rounded-2xl rounded-tl-none p-4 shadow-sm flex items-center gap-1.5">
              <span className="w-2 h-2 bg-blue-400 rounded-full animate-bounce"></span>
              <span className="w-2 h-2 bg-blue-400 rounded-full animate-bounce [animation-delay:0.15s]"></span>
              <span className="w-2 h-2 bg-blue-400 rounded-full animate-bounce [animation-delay:0.3s]"></span>
            </div>
          </div>
        )}
      </div>

      <div className="p-6 bg-white border-t border-gray-100 shrink-0">
        <div className="flex gap-3 items-center">
          <input 
            type="text" 
            value={inputValue}
            onChange={(e) => setInputValue(e.target.value)}
            onKeyPress={(e) => e.key === 'Enter' && handleSend()}
            placeholder="请在此粘贴顶部的任务目标文字..."
            disabled={isTyping}
            className="flex-grow p-4 bg-gray-50 border-none rounded-2xl focus:ring-2 focus:ring-blue-500 outline-none text-sm transition-all shadow-inner font-medium"
          />
          <button 
            onClick={handleSend}
            disabled={!inputValue.trim() || isTyping}
            className={`p-4 rounded-2xl transition-all ${
              !inputValue.trim() || isTyping ? 'bg-gray-100 text-gray-300' : 'bg-blue-600 text-white shadow-xl hover:bg-blue-700 active:scale-95'
            }`}
          >
            <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" viewBox="0 0 20 20" fill="currentColor">
              <path d="M10.894 2.553a1 1 0 00-1.788 0l-7 14a1 1 0 001.169 1.409l5-1.429A1 1 0 009 15.571V11a1 1 0 112 0v4.571a1 1 0 00.725.962l5 1.428a1 1 0 001.17-1.408l-7-14z" />
            </svg>
          </button>
        </div>
      </div>
    </div>
  );
};

export default ChatInterface;
