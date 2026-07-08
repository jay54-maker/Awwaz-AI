import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Copy, Edit2, Globe2, Mic, MicOff, Pause, Play, Send, Trash2, Volume2, VolumeX, X } from 'lucide-react';
import ReactMarkdown from 'react-markdown';
import { PageTransition } from '@/components/PageTransition';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Loader, TypingDots } from '@/components/ui/Loader';
import { useToast } from '@/context/ToastContext';
import { useProfileContext } from '@/context/ProfileContext';
import {
  createConversation,
  deleteConversation,
  fetchConversation,
  fetchConversations,
  sendMessage,
  type ChatMessage,
  type ConversationDetail,
  type ConversationSummary,
} from '@/services/chat.service';
import { fetchProfile, type ProfileData } from '@/services/profile.service';

const languageOptions = ['English', 'Hindi', 'Marathi'] as const;
const suggestions = [
  'I am a farmer from Maharashtra.',
  'I am a college student.',
  'I need health insurance.',
  'I want housing support.',
  'My father is a senior citizen.',
];

const profileFields = [
  { key: 'name', label: 'Name' },
  { key: 'age', label: 'Age' },
  { key: 'gender', label: 'Gender' },
  { key: 'occupation', label: 'Occupation' },
  { key: 'income', label: 'Income' },
  { key: 'state', label: 'State' },
  { key: 'district', label: 'District' },
  { key: 'education', label: 'Education' },
  { key: 'maritalStatus', label: 'Marital status' },
  { key: 'preferredLanguage', label: 'Preferred language' },
] as const;

export function Chat() {
  const [conversations, setConversations] = useState<ConversationSummary[]>([]);
  const [selectedConversationId, setSelectedConversationId] = useState<string | null>(null);
  const [conversation, setConversation] = useState<ConversationDetail | null>(null);
  const [profile, setProfile] = useState<ProfileData>({});
  const [messageText, setMessageText] = useState('');
  const [language, setLanguage] = useState<(typeof languageOptions)[number]>('English');
  const [search, setSearch] = useState('');
  const [loadingConversations, setLoadingConversations] = useState(true);
  const [sending, setSending] = useState(false);
  const [recording, setRecording] = useState(false);
  const [speechTranscript, setSpeechTranscript] = useState('');
  const [speechError, setSpeechError] = useState('');
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [voiceMode, setVoiceMode] = useState(false);
  const [speakingMessageIndex, setSpeakingMessageIndex] = useState<number | null>(null);
  const [renameMode, setRenameMode] = useState(false);
  const [renameText, setRenameText] = useState('');
  const [streamingReply, setStreamingReply] = useState<string | null>(null);
  const [isNearBottom, setIsNearBottom] = useState(true);

  const messageEndRef = useRef<HTMLDivElement | null>(null);
  const scrollContainerRef = useRef<HTMLDivElement | null>(null);
  const recognitionRef = useRef<any>(null);
  const streamTimerRef = useRef<number | null>(null);
  const speechUtteranceRef = useRef<SpeechSynthesisUtterance | null>(null);
  const lastSpokenMessageIdRef = useRef<string | null>(null);
  const prevMessageCountRef = useRef<number>(0);

  const toast = useToast();

  const filteredConversations = useMemo(
    () =>
      conversations.filter((item) =>
        `${item.title} ${item.lastMessage}`.toLowerCase().includes(search.toLowerCase()),
      ),
    [conversations, search],
  );

  const completionPercentage = useMemo(() => {
    const filled = profileFields.filter((field) => Boolean(profile[field.key as keyof ProfileData])).length;
    return Math.round((filled / profileFields.length) * 100);
  }, [profile]);

  const knownFields = useMemo(
    () => profileFields.filter((field) => Boolean(profile[field.key as keyof ProfileData])),
    [profile],
  );

  const missingFields = useMemo(
    () => profileFields.filter((field) => !Boolean(profile[field.key as keyof ProfileData])),
    [profile],
  );

  useEffect(() => {
    loadInitialData();
    setTtsSupport();
    return () => {
      if (streamTimerRef.current) window.clearInterval(streamTimerRef.current);
      window.speechSynthesis.cancel();
    };
  }, []);

  // Auto-speak new assistant messages when Voice Mode is ON
  useEffect(() => {
    if (!voiceMode || !conversation?.messages.length) {
      prevMessageCountRef.current = conversation?.messages.length ?? 0;
      return;
    }

    const messages = conversation.messages;
    const currentCount = messages.length;
    const prevCount = prevMessageCountRef.current;
    prevMessageCountRef.current = currentCount;

    // Only trigger when a new message was added (not on initial load or conversation switch)
    if (currentCount <= prevCount) return;

    const lastMessage = messages[messages.length - 1];
    if (lastMessage.role !== 'assistant') return;

    // Prevent duplicate: don't speak the same message twice
    const messageId = `${conversation._id}-${messages.length - 1}-${lastMessage.createdAt}`;
    if (lastSpokenMessageIdRef.current === messageId) return;
    lastSpokenMessageIdRef.current = messageId;

    // Wait for streaming animation to finish before speaking
    const waitForStream = () => {
      if (streamingReply !== null) {
        setTimeout(waitForStream, 200);
        return;
      }
      speakText(lastMessage.content, messages.length - 1);
    };
    waitForStream();
  }, [voiceMode, conversation?.messages.length, streamingReply]);

  useEffect(() => {
    if (conversation?.language) {
      setLanguage(conversation.language as typeof language);
    }
  }, [conversation?.language]);

  useEffect(() => {
    if (isNearBottom) {
      scrollToBottom();
    }
  }, [conversation?.messages, streamingReply]);

  const scrollToBottom = () => {
    messageEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  const handleScroll = () => {
    if (!scrollContainerRef.current) return;
    const { scrollTop, scrollHeight, clientHeight } = scrollContainerRef.current;
    // Consider near bottom if within 100px of the bottom
    setIsNearBottom(scrollHeight - scrollTop - clientHeight < 100);
  };

  const setTtsSupport = () => {
    const supported = typeof window !== 'undefined' && 'speechSynthesis' in window;
    setIsSpeaking(false);
    if (!supported) return;

    // Preload voices — Chrome loads them asynchronously
    window.speechSynthesis.getVoices();
    if (window.speechSynthesis.onvoiceschanged !== undefined) {
      window.speechSynthesis.onvoiceschanged = () => {
        const voices = window.speechSynthesis.getVoices();
        console.log(`[TTS] ${voices.length} voices loaded:`, voices.map((v) => `${v.name} (${v.lang})`).slice(0, 10));
      };
    }
  };

  const loadInitialData = async () => {
    try {
      const [conversationsResponse, profileResponse] = await Promise.all([fetchConversations(), fetchProfile()]);
      setConversations(conversationsResponse);
      setProfile(profileResponse);
      if (conversationsResponse.length > 0) {
        await selectConversation(conversationsResponse[0].id);
      }
    } catch (error) {
      toast.showToast({ type: 'error', title: 'Load failed', description: 'Unable to load chat history.' });
    } finally {
      setLoadingConversations(false);
    }
  };

  const selectConversation = useCallback(
    async (id: string) => {
      try {
        const result = await fetchConversation(id);
        if (!result) {
          throw new Error('Conversation not found');
        }
        setConversation(result);
        setSelectedConversationId(id);
        setRenameText(result.title);
        setLanguage(result.language as typeof language);
      } catch (error) {
        toast.showToast({ type: 'error', title: 'Unable to open conversation', description: 'Try again later.' });
      }
    },
    [toast],
  );

  const handleSend = async () => {
    if (!messageText.trim()) return;
    setSending(true);
    const content = messageText.trim();
    setMessageText('');
    setSpeechTranscript('');

    try {
      const updated = selectedConversationId
        ? await sendMessage(selectedConversationId, content, language)
        : await createConversation(content, language);
      if (!updated) {
        throw new Error('Unable to update conversation');
      }
      setConversation(updated);
      setSelectedConversationId(updated._id);
      setRenameText(updated.title);
      await refreshConversations();
      await refreshData();
      streamAssistantResponse(updated.messages.at(-1)?.content ?? '');
    } catch (error) {
      toast.showToast({ type: 'error', title: 'Send failed', description: 'Unable to deliver your message.' });
    } finally {
      setSending(false);
    }
  };

  const refreshConversations = async () => {
    try {
      const items = await fetchConversations();
      setConversations(items);
    } catch {
      // ignore
    }
  };

  const streamAssistantResponse = (text: string) => {
    if (!text) return;
    setStreamingReply('');
    if (streamTimerRef.current) {
      window.clearInterval(streamTimerRef.current);
    }
    let index = 0;
    streamTimerRef.current = window.setInterval(() => {
      index += 14;
      if (index >= text.length) {
        setStreamingReply(null);
        if (streamTimerRef.current) window.clearInterval(streamTimerRef.current);
        return;
      }
      setStreamingReply(text.slice(0, index) + '▌');
    }, 30);
  };

  const handleCopyResponse = async () => {
    const message = conversation?.messages.find((message) => message.role === 'assistant')?.content ?? '';
    await navigator.clipboard.writeText(message);
    toast.showToast({ type: 'success', title: 'Copied', description: 'AI response copied to clipboard.' });
  };

  const handleRenameConversation = async () => {
    if (!conversation || !renameText.trim()) return;
    try {
      await fetch(`/api/chat/conversations/${conversation._id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${localStorage.getItem('awaaz_token') ?? sessionStorage.getItem('awaaz_token')}` },
        body: JSON.stringify({ title: renameText.trim() }),
      });
      setConversation({ ...conversation, title: renameText.trim() });
      await refreshConversations();
      setRenameMode(false);
      toast.showToast({ type: 'success', title: 'Renamed', description: 'Conversation title updated.' });
    } catch {
      toast.showToast({ type: 'error', title: 'Unable to rename', description: 'Please try again.' });
    }
  };

  const handleDeleteConversation = async (id: string) => {
    try {
      await deleteConversation(id);
      setConversations((items) => items.filter((item) => item.id !== id));
      if (selectedConversationId === id) {
        setConversation(null);
        setSelectedConversationId(null);
      }
      toast.showToast({ type: 'success', title: 'Deleted', description: 'Conversation removed.' });
    } catch {
      toast.showToast({ type: 'error', title: 'Delete failed', description: 'Unable to remove conversation.' });
    }
  };

  const handleStartRecording = () => {
    const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    if (!SpeechRecognition) {
      setSpeechError('Speech recognition is not supported in this browser.');
      return;
    }

    setSpeechError('');
    const recognition = new SpeechRecognition();
    recognition.lang = language === 'Hindi' ? 'hi-IN' : language === 'Marathi' ? 'mr-IN' : 'en-IN';
    recognition.interimResults = true;
    recognition.continuous = false;

    recognition.onresult = (event: any) => {
      const transcriptText = Array.from(event.results)
        .map((res: any) => res[0].transcript)
        .join('');
      setSpeechTranscript(transcriptText);
      setMessageText(transcriptText);
    };

    recognition.onerror = () => {
      setSpeechError('Voice input stopped unexpectedly.');
      setRecording(false);
    };

    recognition.onend = () => {
      setRecording(false);
    };

    recognition.start();
    recognitionRef.current = recognition;
    setRecording(true);
  };

  const handleStopRecording = () => {
    recognitionRef.current?.stop();
    setRecording(false);
  };

  const getLangCode = useCallback((lang: string) => {
    if (lang === 'Hindi') return 'hi-IN';
    if (lang === 'Marathi') return 'mr-IN';
    return 'en-US';
  }, []);

  const stopSpeaking = useCallback(() => {
    window.speechSynthesis.cancel();
    setIsSpeaking(false);
    setSpeakingMessageIndex(null);
  }, []);

  const speakText = useCallback((text: string, messageIndex?: number) => {
    if (!text || !('speechSynthesis' in window)) return;

    // Cancel any ongoing speech first
    window.speechSynthesis.cancel();

    // Strip markdown formatting so SpeechSynthesis gets clean plaintext
    const plainText = text
      .replace(/```[\s\S]*?```/g, '')   // code blocks
      .replace(/`([^`]*)`/g, '$1')       // inline code
      .replace(/\*\*([^*]*)\*\*/g, '$1') // bold
      .replace(/\*([^*]*)\*/g, '$1')     // italic
      .replace(/__([^_]*)__/g, '$1')     // bold alt
      .replace(/_([^_]*)_/g, '$1')       // italic alt
      .replace(/#{1,6}\s*/g, '')         // headings
      .replace(/\[([^\]]*)\]\([^)]*\)/g, '$1') // links
      .replace(/!\[([^\]]*)\]\([^)]*\)/g, '$1') // images
      .replace(/^\s*[-*+]\s+/gm, '')     // list markers
      .replace(/^\s*\d+\.\s+/gm, '')     // ordered list markers
      .replace(/---/g, '')               // horizontal rules
      .replace(/\n{2,}/g, '. ')          // paragraph breaks → pause
      .replace(/\n/g, ' ')              // remaining newlines
      .trim();

    // Debug: log exactly what's being spoken
    console.log('=== TTS DEBUG ===');
    console.log('TEXT TO SPEAK:', plainText);
    console.log('ORIGINAL TEXT:', text.substring(0, 100));
    console.log('LANG:', language);

    if (!plainText) return;

    const langCode = getLangCode(language);
    const utterance = new SpeechSynthesisUtterance(plainText);
    utterance.lang = langCode;
    utterance.rate = 1.0;
    utterance.pitch = 1.0;

    // Select the best matching voice for the language
    const voices = window.speechSynthesis.getVoices();
    if (voices.length > 0) {
      const voice =
        voices.find((v) => v.lang === langCode) ||
        voices.find((v) => v.lang.startsWith(langCode.split('-')[0])) ||
        voices.find((v) => v.lang.startsWith('en'));
      if (voice) {
        utterance.voice = voice;
        console.log('SELECTED VOICE:', voice.name, voice.lang);
      } else {
        console.log('NO MATCHING VOICE FOUND, using default');
      }
    } else {
      console.log('VOICES NOT LOADED YET');
    }

    utterance.onstart = () => {
      setIsSpeaking(true);
      if (messageIndex !== undefined) setSpeakingMessageIndex(messageIndex);
    };
    utterance.onend = () => {
      setIsSpeaking(false);
      setSpeakingMessageIndex(null);
    };
    utterance.onerror = (e) => {
      console.error('TTS Error:', e.error);
      setIsSpeaking(false);
      setSpeakingMessageIndex(null);
    };

    speechUtteranceRef.current = utterance;
    window.speechSynthesis.speak(utterance);
  }, [language, getLangCode]);

  const speakLastResponse = () => {
    if (isSpeaking) {
      stopSpeaking();
      return;
    }
    const messages = conversation?.messages ?? [];
    const lastAssistantIdx = messages.reduce((acc, msg, i) => msg.role === 'assistant' ? i : acc, -1);
    if (lastAssistantIdx < 0) return;
    speakText(messages[lastAssistantIdx].content, lastAssistantIdx);
  };

  const toggleVoiceMode = () => {
    setVoiceMode((prev) => {
      if (prev) {
        // Turning OFF → stop any ongoing speech
        stopSpeaking();
      }
      return !prev;
    });
  };

  return (
    <PageTransition className="flex h-full min-h-0 flex-1 flex-col">
      <div className="grid h-full min-h-0 flex-1 gap-6 xl:grid-cols-[320px_1fr_320px]">
        {/* Left Column - Conversations */}
        <section className="glass flex h-full min-h-0 flex-col overflow-y-auto rounded-[24px] p-5">
          {/* Header */}
          <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
            <div>
              <p className="text-sm font-medium text-orange-200">Conversations</p>
              <h1 className="mt-2 text-2xl font-semibold text-white">Recent chats</h1>
            </div>
            <Button size="sm" variant="secondary" onClick={() => setSelectedConversationId(null)}>
              New
            </Button>
          </div>
          <Input
            placeholder="Search conversations"
            value={search}
            onChange={(event) => setSearch(event.target.value)}
          />
          <div className="mt-4 space-y-2 overflow-hidden">
            {loadingConversations ? (
              <div className="space-y-3">
                {[...Array(4)].map((_, index) => (
                  <div key={index} className="h-16 rounded-2xl bg-white/5" />
                ))}
              </div>
            ) : filteredConversations.length === 0 ? (
              <div className="rounded-3xl bg-white/5 p-6 text-sm text-slate-300">No conversations yet.</div>
            ) : (
              filteredConversations.map((item) => (
                <motion.div
                  key={item.id}
                  whileHover={{ y: -2 }}
                  className={`group flex items-start justify-between gap-3 rounded-3xl border border-white/10 p-4 transition ${
                    item.id === selectedConversationId ? 'bg-white/10' : 'bg-white/5 hover:bg-white/10'
                  }`}
                >
                  <button
                    type="button"
                    onClick={() => selectConversation(item.id)}
                    className="text-left"
                  >
                    <p className="font-semibold text-white">{item.title || 'New conversation'}</p>
                    <p className="mt-1 text-sm text-muted-foreground">{item.lastMessage || 'Start the chat'}</p>
                  </button>
                  <button
                    type="button"
                    className="rounded-2xl p-2 text-muted-foreground transition hover:text-white"
                    onClick={() => handleDeleteConversation(item.id)}
                    aria-label="Delete conversation"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </motion.div>
              ))
            )}
          </div>
        </section>

        {/* Middle Column - Chat Area */}
        <section className="glass flex h-full min-h-0 flex-col rounded-[24px] p-4">
          <div className="mb-4 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <p className="text-sm font-medium text-orange-200">AI Chat</p>
              <h1 className="mt-2 text-3xl font-semibold text-white">Talk to AWAAZ</h1>
            </div>
            <div className="flex flex-wrap items-center gap-3">
              <div className="flex items-center gap-2 rounded-2xl border border-white/10 bg-white/5 px-4 py-3 text-sm text-slate-200">
                <Globe2 className="h-4 w-4 text-orange-200" />
                <select
                  className="bg-transparent text-slate-200 outline-none"
                  value={language}
                  onChange={(event) => setLanguage(event.target.value as typeof language)}
                >
                  {languageOptions.map((option) => (
                    <option key={option} value={option} className="bg-slate-950 text-white">
                      {option}
                    </option>
                  ))}
                </select>
              </div>
              <button
                type="button"
                onClick={toggleVoiceMode}
                className={`flex items-center gap-2 rounded-2xl border px-4 py-3 text-sm font-medium transition-all duration-300 ${
                  voiceMode
                    ? 'border-orange-400/50 bg-orange-500/20 text-orange-200 shadow-[0_0_12px_rgba(255,153,51,0.25)]'
                    : 'border-white/10 bg-white/5 text-slate-400 hover:border-white/20 hover:text-slate-200'
                }`}
              >
                {voiceMode ? <Volume2 className="h-4 w-4" /> : <VolumeX className="h-4 w-4" />}
                {voiceMode ? 'Voice ON' : 'Voice OFF'}
              </button>
              <Button size="sm" variant="secondary" onClick={handleCopyResponse}>
                <Copy className="h-4 w-4" /> Copy
              </Button>
            </div>
          </div>

          <div className="relative flex min-h- flex-1 flex-col overflow-hidden rounded-[28px] border border-white/10 bg-slate-950/70 p-4 shadow-inner shadow-black/30">
            <div className="absolute inset-x-0 top-0 z-10 h-1 bg-gradient-to-r from-orange-400 via-orange-300 to-sky-400 opacity-30" />
            <div className="pointer-events-none absolute inset-x-0 top-1 z-10 h-8 bg-gradient-to-b from-slate-950/90 to-transparent" />
            <div className="pointer-events-none absolute inset-x-0 bottom-0 z-10 h-8 bg-gradient-to-t from-slate-950/90 to-transparent" />
            
            <div 
              ref={scrollContainerRef}
              onScroll={handleScroll}
              className="flex-1 overflow-y-auto pr-2"
            >
              {conversation?.messages.length ? (
                conversation.messages.map((message, index) => (
                  <MessageBubble
                    key={`${message.role}-${index}-${message.createdAt}`}
                    role={message.role}
                    content={message.role === 'assistant' && streamingReply && index === conversation.messages.length - 1 ? streamingReply : message.content}
                    isCurrentlySpeaking={speakingMessageIndex === index}
                    onSpeakClick={() => {
                      if (isSpeaking && speakingMessageIndex === index) {
                        stopSpeaking();
                      } else {
                        speakText(message.content, index);
                      }
                    }}
                  />
                ))
              ) : (
                <div className="grid h-full place-items-center text-center text-sm text-slate-300">
                  <div>
                    <p className="font-semibold text-white">Start a new conversation</p>
                    <p className="mt-2 max-w-xs">Ask AWAAZ about schemes, documents, or the right support for you.</p>
                  </div>
                </div>
              )}
              <div ref={messageEndRef} />
            </div>
          </div>

          <div className="mt-3 space-y-2">
            <div className="grid gap-2 sm:grid-cols-[1fr_auto]">
              <Input
                value={messageText}
                onChange={(event) => setMessageText(event.target.value)}
                placeholder="Ask about schemes, documents, or eligibility..."
                rightElement={
                  recording ? (
                    <button type="button" onClick={handleStopRecording} className="text-slate-200">
                      <Pause className="h-4 w-4" />
                    </button>
                  ) : (
                    <button type="button" onClick={handleStartRecording} className="text-orange-200">
                      <Mic className="h-4 w-4" />
                    </button>
                  )
                }
              />
              <Button size="lg" disabled={sending} onClick={handleSend}>
                {sending ? <Loader /> : <Send className="h-4 w-4" />} Send
              </Button>
            </div>
            {speechTranscript ? (
              <div className="rounded-3xl border border-orange-300/20 bg-orange-400/5 px-4 py-3 text-sm text-orange-100">
                Voice preview: {speechTranscript}
              </div>
            ) : null}
            {speechError ? <p className="text-sm text-red-300">{speechError}</p> : null}
            <AnimatePresence>
              {isSpeaking && (
                <motion.div
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: 8 }}
                  className="flex items-center gap-3 rounded-2xl border border-orange-400/30 bg-orange-500/10 px-4 py-3"
                >
                  <div className="flex items-center gap-1">
                    {[0, 1, 2, 3, 4].map((i) => (
                      <motion.div
                        key={i}
                        className="h-3 w-1 rounded-full bg-orange-400"
                        animate={{ scaleY: [0.4, 1, 0.4] }}
                        transition={{ duration: 0.6, repeat: Infinity, delay: i * 0.1 }}
                      />
                    ))}
                  </div>
                  <span className="text-sm font-medium text-orange-200">Speaking...</span>
                  <button
                    type="button"
                    onClick={stopSpeaking}
                    className="ml-auto rounded-xl bg-orange-500/20 px-3 py-1 text-xs font-medium text-orange-200 transition hover:bg-orange-500/30"
                  >
                    Stop
                  </button>
                </motion.div>
              )}
            </AnimatePresence>
            <div className="flex flex-wrap items-center gap-3 text-sm text-slate-300">
              <span className="flex items-center gap-2 rounded-2xl bg-white/5 px-3 py-2">
                <Volume2 className="h-4 w-4 text-orange-200" />
                <button type="button" onClick={speakLastResponse} className="font-medium text-white">
                  {isSpeaking ? 'Stop voice' : 'Play AI response'}
                </button>
              </span>
              <span className="rounded-2xl bg-white/5 px-3 py-2 text-slate-400">
                {voiceMode ? '🔊 Auto-speak enabled' : 'Click to hear last AI reply'}
              </span>
            </div>
          </div>
          {(!conversation || conversation.messages.length === 0) && (

          <div className="mt-6 rounded-[24px] border border-white/10 bg-white/5 p-4">
            <p className="text-sm font-semibold text-white">Quick prompts</p>
            <div className="mt-4 grid gap-3 sm:grid-cols-2">
              {suggestions.map((suggestion) => (
                <button
                  key={suggestion}
                  type="button"
                  onClick={() => setMessageText(suggestion)}
                  className="rounded-3xl border border-white/10 bg-white/5 px-4 py-3 text-left text-sm text-slate-200 transition hover:border-orange-300/30 hover:bg-white/10"
                >
                  {suggestion}
                </button>
              ))}
            </div>
          </div>
          )}
        </section>

        {/* Right Column - Profile Panel */}
        <section className="glass flex h-full min-h-0 flex-col overflow-y-auto rounded-[24px] p-5">
          <div className="flex shrink-0 items-start justify-between gap-3">
            <div>
              <p className="text-sm font-medium text-orange-200">Profile panel</p>
              <h2 className="mt-2 text-2xl font-semibold text-white">Live profile signals</h2>
            </div>
            <Button variant="secondary" size="sm" onClick={loadInitialData}>
              Refresh
            </Button>
          </div>

          <div className="mt-6 space-y-5">
            <div className="rounded-[24px] border border-white/10 bg-slate-950/70 p-4">
              <p className="text-sm text-muted-foreground">Completion</p>
              <div className="mt-3 flex items-center justify-between gap-3">
                <span className="text-3xl font-semibold text-white">{completionPercentage}%</span>
                <span className="text-sm text-slate-300">{knownFields.length} of {profileFields.length} fields</span>
              </div>
              <div className="mt-4 h-2 overflow-hidden rounded-full bg-white/10">
                <div className="h-2 rounded-full bg-gradient-to-r from-orange-400 to-orange-200" style={{ width: `${completionPercentage}%` }} />
              </div>
            </div>

            <div className="rounded-[24px] border border-white/10 bg-white/5 p-4">
              <div className="mb-4 flex items-center justify-between">
                <p className="font-semibold text-white">Known information</p>
                <span className="text-xs uppercase tracking-[0.18em] text-orange-200">Live</span>
              </div>
              <div className="space-y-3">
                {knownFields.length ? (
                  knownFields.map((field) => (
                    <div key={field.key} className="rounded-2xl bg-white/5 p-3">
                      <p className="text-sm text-muted-foreground">{field.label}</p>
                      <p className="mt-1 text-sm text-white">{String(profile[field.key as keyof ProfileData])}</p>
                    </div>
                  ))
                ) : (
                  <p className="text-sm text-slate-400">Share more details in the chat to build your profile.</p>
                )}
              </div>
            </div>

            <div className="rounded-[24px] border border-white/10 bg-white/5 p-4">
              <div className="mb-4 flex items-center justify-between">
                <p className="font-semibold text-white">Missing signals</p>
                <span className="text-xs text-muted-foreground">Suggested</span>
              </div>
              <div className="space-y-2">
                {missingFields.length ? (
                  missingFields.slice(0, 5).map((field) => (
                    <div key={field.key} className="rounded-2xl bg-white/5 p-3 text-sm text-slate-200">
                      {field.label}
                    </div>
                  ))
                ) : (
                  <p className="text-sm text-slate-400">Your profile looks strong. Keep the chat focused for more accurate matches.</p>
                )}
              </div>
            </div>

            <div className="rounded-[24px] border border-white/10 bg-white/5 p-4">
              <div className="mb-4 flex items-center justify-between">
                <p className="font-semibold text-white">Conversation actions</p>
                <span className="text-xs text-muted-foreground">Quick edit</span>
              </div>
              <div className="space-y-3">
                <Button variant="secondary" size="sm" onClick={() => setRenameMode((current) => !current)}>
                  <Edit2 className="h-4 w-4" />
                  {renameMode ? 'Cancel rename' : 'Rename conversation'}
                </Button>
                {renameMode ? (
                  <div className="space-y-3">
                    <Input value={renameText} onChange={(event) => setRenameText(event.target.value)} placeholder="Conversation title" />
                    <Button size="sm" onClick={handleRenameConversation}>
                      Save title
                    </Button>
                  </div>
                ) : null}
              </div>
            </div>
          </div>
        </section>
      </div>
    </PageTransition>
  );
}

function MessageBubble({
  role,
  content,
  isCurrentlySpeaking,
  onSpeakClick,
}: {
  role: 'user' | 'assistant';
  content: string;
  isCurrentlySpeaking?: boolean;
  onSpeakClick?: () => void;
}) {
  const isAssistant = role === 'assistant';
  return (
    <div className={isAssistant ? 'mb-4 flex justify-start' : 'mb-4 flex justify-end'}>
      <motion.div
        animate={
          isCurrentlySpeaking
            ? { boxShadow: ['0 0 0px rgba(255,153,51,0)', '0 0 16px rgba(255,153,51,0.4)', '0 0 0px rgba(255,153,51,0)'] }
            : { boxShadow: '0 0 0px rgba(255,153,51,0)' }
        }
        transition={isCurrentlySpeaking ? { duration: 1.5, repeat: Infinity } : { duration: 0.3 }}
        className={`group relative max-w-[85%] rounded-3xl p-4 text-sm leading-6 ${
          isAssistant
            ? `text-slate-200 ${isCurrentlySpeaking ? 'border border-orange-400/30 bg-orange-500/5' : 'bg-white/5'}`
            : 'bg-gradient-to-r from-[#FF9933] to-[#FF6B00] text-white'
        }`}
      >
        {isAssistant ? (
          <>
            <ReactMarkdown
              components={{
                code({ inline, className, children, ...props }: any) {
                  return inline ? (
                    <code className="rounded-md bg-slate-900 px-1 py-0.5 text-xs text-slate-100">{children}</code>
                  ) : (
                    <pre className="rounded-2xl bg-slate-900 p-3 text-xs text-slate-100">
                      <code {...props}>{children}</code>
                    </pre>
                  );
                },
                table({ children }: any) {
                  return <table className="mt-4 w-full table-auto border-collapse text-sm">{children}</table>;
                },
                th({ children }) {
                  return <th className="border border-white/10 bg-white/5 px-3 py-2 text-left text-xs text-white">{children}</th>;
                },
                td({ children }) {
                  return <td className="border border-white/10 px-3 py-2 text-sm text-slate-200">{children}</td>;
                },
              }}
            >
              {content}
            </ReactMarkdown>
            {onSpeakClick && (
              <button
                type="button"
                onClick={onSpeakClick}
                className={`mt-2 flex items-center gap-1.5 rounded-xl px-2.5 py-1 text-xs transition-all ${
                  isCurrentlySpeaking
                    ? 'bg-orange-500/20 text-orange-300'
                    : 'bg-white/5 text-slate-400 opacity-0 group-hover:opacity-100 hover:text-orange-300'
                }`}
              >
                {isCurrentlySpeaking ? (
                  <>
                    <Pause className="h-3 w-3" /> Stop
                  </>
                ) : (
                  <>
                    <Play className="h-3 w-3" /> Listen
                  </>
                )}
              </button>
            )}
          </>
        ) : (
          <p>{content}</p>
        )}
      </motion.div>
    </div>
  );
}
