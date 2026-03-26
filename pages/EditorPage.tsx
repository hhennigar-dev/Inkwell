import React, { useState, useEffect, useRef, useCallback } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { User } from 'firebase/auth';
import { doc, onSnapshot, setDoc, collection, query, where, addDoc, deleteDoc, updateDoc } from 'firebase/firestore';
import { db } from '../firebase';
import { 
  ChevronLeft, Book, Trash2, Plus, Loader2, X, Check,
  Bold, Italic, Underline, Strikethrough, List, ListOrdered, Quote, Undo, Redo, Highlighter, ArrowRight, Link as LinkIcon,
  FlaskConical, Download, ChevronDown, AlertCircle, MessageSquare
} from 'lucide-react';
import { Document as DocType, KnowledgeSnippet, ChatMessage } from '../types';
import { generateWritingAssistance } from '../geminiService';
import { jsPDF } from "jspdf";

const EditorPage: React.FC<{ user: User }> = ({ user }) => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [documentState, setDocumentState] = useState<DocType | null>(null);
  const [localTitle, setLocalTitle] = useState('');
  const [knowledge, setKnowledge] = useState<KnowledgeSnippet[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [lastSavedText, setLastSavedText] = useState('Saved just now');

  const [knowledgeOpen, setKnowledgeOpen] = useState(window.innerWidth > 1024);
  const [chatOpen, setChatOpen] = useState(window.innerWidth > 1024);
  const [isEditingInstructions, setIsEditingInstructions] = useState(false);
  const [showExportMenu, setShowExportMenu] = useState(false);
  const [showResetConfirm, setShowResetConfirm] = useState(false);
  const [showExitConfirm, setShowExitConfirm] = useState(false);

  const editorRef = useRef<HTMLDivElement>(null);
  const saveTimeoutRef = useRef<number | null>(null);
  const titleSaveTimeoutRef = useRef<number | null>(null);
  const isEditingRef = useRef<boolean>(false);
  const hasUnsavedChangesRef = useRef<boolean>(false);

  const [showAddKnowledge, setShowAddKnowledge] = useState(false);
  const [newKTitle, setNewKTitle] = useState('');
  const [newKContent, setNewKContent] = useState('');

  const [chatHistory, setChatHistory] = useState<ChatMessage[]>([]);
  const [chatInput, setChatInput] = useState('');
  const [aiLoading, setAiLoading] = useState(false);
  const chatEndRef = useRef<HTMLDivElement>(null);

  const [aiInstructions, setAiInstructions] = useState('');

  useEffect(() => {
    if (!id) return;

    const docRef = doc(db, 'documents', id);
    const unsubscribeDoc = onSnapshot(docRef, (snapshot) => {
      if (snapshot.exists()) {
        const data = snapshot.data() as DocType;
        if (data.userId !== user.uid) {
          navigate('/dashboard');
          return;
        }
        
        if (!isEditingRef.current && editorRef.current) {
          const currentHTML = editorRef.current.innerHTML;
          if (currentHTML !== (data.content || '')) {
            editorRef.current.innerHTML = data.content || '';
          }
        }
        
        setDocumentState({ id: snapshot.id, ...data });
        setLocalTitle(prev => prev || data.title);
        
        if (data.chatHistory && chatHistory.length === 0) {
          setChatHistory(data.chatHistory);
        }
        
        setLoading(false);
      } else {
        const timer = setTimeout(() => {
          if (!documentState) navigate('/dashboard');
        }, 5000);
        return () => clearTimeout(timer);
      }
    });

    const qK = query(collection(db, 'knowledge'), where('documentId', '==', id));
    const unsubscribeK = onSnapshot(qK, (snapshot) => {
      setKnowledge(snapshot.docs.map(d => ({ id: d.id, ...d.data() })) as KnowledgeSnippet[]);
    });

    return () => {
      unsubscribeDoc();
      unsubscribeK();
    };
  }, [id, user.uid, navigate]);

  useEffect(() => {
    const handleBeforeUnload = (e: BeforeUnloadEvent) => {
      if (hasUnsavedChangesRef.current) {
        e.preventDefault();
        e.returnValue = 'You have unsaved changes. Are you sure you want to leave?';
      }
    };
    window.addEventListener('beforeunload', handleBeforeUnload);
    return () => window.removeEventListener('beforeunload', handleBeforeUnload);
  }, []);

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [chatHistory, aiLoading]);

  const saveToFirestore = useCallback(async (content: string, title: string, updatedChat?: ChatMessage[]) => {
    if (!id) return;
    setSaving(true);
    try {
      const payload: any = {
        content,
        title,
        updatedAt: Date.now()
      };
      if (updatedChat) {
        payload.chatHistory = updatedChat;
      }

      await setDoc(doc(db, 'documents', id), payload, { merge: true });
      setLastSavedText(`Saved ${new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}`);
      hasUnsavedChangesRef.current = false;
    } catch (err) {
      console.error("Auto-save error:", err);
    } finally {
      setSaving(false);
    }
  }, [id]);

  const handleInput = () => {
    isEditingRef.current = true;
    hasUnsavedChangesRef.current = true;
    if (!documentState) return;
    const content = editorRef.current?.innerHTML || '';
    
    if (saveTimeoutRef.current) window.clearTimeout(saveTimeoutRef.current);
    saveTimeoutRef.current = window.setTimeout(() => {
      saveToFirestore(content, localTitle, chatHistory);
      isEditingRef.current = false;
    }, 400);
  };

  const execCommand = (command: string, value: any = null) => {
    if (editorRef.current) {
      editorRef.current.focus();
    }
    document.execCommand(command, false, value);
    handleInput();
  };

  const handleSendMessage = async () => {
    if (!chatInput.trim() || !documentState || aiLoading) return;
    
    const prompt = chatInput;
    const userMsg: ChatMessage = { role: 'user', text: prompt };
    const newHistory = [...chatHistory, userMsg];
    setChatHistory(newHistory);
    setChatInput('');
    setAiLoading(true);

    const result = await generateWritingAssistance(
      prompt,
      editorRef.current?.innerHTML || '',
      knowledge,
      chatHistory
    );

    let finalHistory = [...newHistory];
    if (result.functionCalls && result.functionCalls.length > 0) {
      for (const fc of result.functionCalls) {
        if (fc.name === 'modify_document' && editorRef.current) {
          const { new_html } = fc.args as any;
          editorRef.current.innerHTML = new_html;
          handleInput();
        }
      }
    }

    const aiMsg: ChatMessage = { role: 'model', text: result.text || "I'm here to help. What else would you like to do?" };
    finalHistory = [...finalHistory, aiMsg];
    setChatHistory(finalHistory);
    setAiLoading(false);
    
    saveToFirestore(editorRef.current?.innerHTML || '', localTitle, finalHistory);
  };

  const insertAiText = (text: string) => {
    if (!editorRef.current) return;
    editorRef.current.focus();
    const p = document.createElement('p');
    p.textContent = text;
    const selection = window.getSelection();
    if (selection && selection.rangeCount > 0) {
      const range = selection.getRangeAt(0);
      range.deleteContents();
      range.insertNode(p);
      range.setStartAfter(p);
      range.collapse(true);
      selection.removeAllRanges();
      selection.addRange(range);
    } else {
      editorRef.current.appendChild(p);
    }
    handleInput();
  };

  const handleTitleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const val = e.target.value;
    setLocalTitle(val);
    hasUnsavedChangesRef.current = true;
    if (titleSaveTimeoutRef.current) window.clearTimeout(titleSaveTimeoutRef.current);
    titleSaveTimeoutRef.current = window.setTimeout(() => {
      saveToFirestore(editorRef.current?.innerHTML || '', val, chatHistory);
    }, 400);
  };

  const resetChat = async () => {
    setChatHistory([]);
    if (id) {
      await updateDoc(doc(db, 'documents', id), { chatHistory: [] });
    }
    setShowResetConfirm(false);
  };

  const exportAsTxt = () => {
    if (!editorRef.current) return;
    const tempDiv = document.createElement('div');
    tempDiv.innerHTML = editorRef.current.innerHTML;
    const text = tempDiv.innerText || tempDiv.textContent || "";
    const blob = new Blob([text], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${localTitle || 'Document'}.txt`;
    a.click();
    URL.revokeObjectURL(url);
    setShowExportMenu(false);
  };

  const handleBackClick = (e: React.MouseEvent) => {
    if (hasUnsavedChangesRef.current) {
      e.preventDefault();
      setShowExitConfirm(true);
    }
  };

  if (loading || !documentState) return (
    <div className="h-screen flex items-center justify-center theme-bg-foundation">
      <div className="animate-pulse flex flex-col items-center">
        <Loader2 className="animate-spin theme-text-main opacity-10" size={32} />
      </div>
    </div>
  );

  const toggleSidebar = (type: 'knowledge' | 'chat') => {
    if (window.innerWidth < 1024) {
      if (type === 'knowledge') {
        setKnowledgeOpen(!knowledgeOpen);
        setChatOpen(false);
      } else {
        setChatOpen(!chatOpen);
        setKnowledgeOpen(false);
      }
    } else {
      if (type === 'knowledge') setKnowledgeOpen(!knowledgeOpen);
      else setChatOpen(!chatOpen);
    }
  };

  return (
    <div className="h-screen flex flex-col theme-bg-foundation overflow-hidden theme-text-main">
      <header className="h-14 border-b theme-border flex items-center justify-between px-3 md:px-4 theme-bg-surface shrink-0 z-50">
        <div className="flex items-center gap-2 md:gap-4 overflow-hidden flex-1">
          <Link to="/dashboard" onClick={handleBackClick} className="p-1.5 md:p-2 hover:theme-bg-foundation rounded-full theme-text-muted transition-all shrink-0">
            <ChevronLeft size={18} className="md:w-5 md:h-5" />
          </Link>
          <div className="hidden sm:flex items-center gap-2 md:gap-3 shrink-0">
            <img src="https://www.getinkwell.app/logo.png" alt="Inkwise" className="w-6 h-6 md:w-8 md:h-8 object-contain" />
            <span className="font-display text-sm md:text-lg font-bold tracking-tight theme-text-main italic font-light">Inkwise</span>
          </div>
          <div className="hidden sm:block h-4 w-[1px] bg-zinc-200 mx-1 md:mx-2 shrink-0"></div>
          <input 
            type="text" 
            value={localTitle}
            onChange={handleTitleChange}
            className="font-serif text-sm md:text-lg outline-none bg-transparent hover:theme-bg-foundation px-2 py-1 rounded-lg transition-all focus:theme-bg-foundation w-full max-w-[150px] md:max-w-[400px] truncate theme-text-main"
            placeholder="Untitled Document"
          />
        </div>
        
        <div className="flex items-center gap-1 md:gap-4">
          <div className="flex items-center gap-2 text-[8px] md:text-[11px] font-medium text-zinc-400 uppercase tracking-widest font-sans">
            {saving ? <Loader2 size={10} className="animate-spin md:w-[12px] md:h-[12px]" /> : <span className="text-[10px] md:text-[12px]">✓</span>}
            <span className="truncate max-w-[60px] md:max-w-none">{saving ? 'Saving...' : lastSavedText}</span>
          </div>

          <div className="relative">
            <button onClick={() => setShowExportMenu(!showExportMenu)} className="p-1.5 md:p-2 theme-text-muted hover:theme-bg-foundation rounded-lg transition-all flex items-center gap-1 text-[10px] md:text-[11px] font-bold uppercase tracking-widest font-sans">
              <Download size={16} className="md:w-[18px] md:h-[18px]" />
              <ChevronDown size={12} className="hidden md:block" />
            </button>
            {showExportMenu && (
              <div className="absolute right-0 mt-2 w-48 theme-bg-surface rounded-xl shadow-xl border theme-border z-[60] overflow-hidden animate-in fade-in zoom-in duration-200">
                <button onClick={exportAsTxt} className="w-full text-left px-4 py-3 text-xs font-medium theme-text-main hover:theme-bg-foundation transition-colors">Plain Text (.txt)</button>
              </div>
            )}
          </div>

          <div className="flex items-center gap-1 md:gap-2 md:border-l theme-border md:pl-4">
            <button onClick={() => toggleSidebar('knowledge')} className={`p-1.5 md:p-2 rounded-lg transition-all ${knowledgeOpen ? 'theme-bg-foundation theme-text-main' : 'theme-text-muted hover:theme-bg-foundation'}`} title="Knowledge Base">
              <Book size={18} className="md:w-5 md:h-5" />
            </button>
            <button onClick={() => setIsEditingInstructions(type => !type)} className={`p-1.5 md:p-2 rounded-lg transition-all ${isEditingInstructions ? 'theme-bg-foundation theme-text-main' : 'theme-text-muted hover:theme-bg-foundation'}`} title="Inky's Memory">
              <FlaskConical size={18} className="md:w-5 md:h-5" />
            </button>
            <button onClick={() => toggleSidebar('chat')} className={`p-1.5 md:p-2 rounded-lg transition-all ${chatOpen ? 'theme-bg-foundation theme-text-main' : 'theme-text-muted hover:theme-bg-foundation'}`} title="AI Assistant">
              <MessageSquare size={18} className={`md:w-5 md:h-5 ${!chatOpen ? 'opacity-50' : ''}`} />
            </button>
          </div>
        </div>
      </header>

      <div className="flex-grow flex overflow-hidden relative">
        <aside className={`${knowledgeOpen ? 'translate-x-0' : '-translate-x-full'} absolute lg:relative lg:translate-x-0 z-40 w-full md:w-80 h-full border-r theme-border flex flex-col theme-bg-foundation transition-transform duration-300 ease-in-out`}>
          <div className="p-4 md:p-6 border-b theme-border flex items-center justify-between">
            <div className="flex flex-col">
              <h2 className="font-serif text-lg md:text-xl theme-text-main">Knowledge</h2>
              <p className="text-[10px] md:text-[12px] theme-text-muted opacity-60 font-medium font-sans">
                References for Inky
              </p>
            </div>
            <div className="flex items-center gap-2">
              <button onClick={() => setShowAddKnowledge(!showAddKnowledge)} className="p-2 hover:theme-bg-surface rounded-full text-zinc-400 transition-colors">
                <Plus size={18} />
              </button>
              <button onClick={() => setKnowledgeOpen(false)} className="lg:hidden p-2 hover:theme-bg-surface rounded-full theme-text-muted">
                <X size={20} />
              </button>
            </div>
          </div>
          <div className="flex-grow overflow-y-auto p-4 md:p-6 space-y-4 md:space-y-6 no-scrollbar">
            {showAddKnowledge && (
              <div className="theme-bg-surface p-4 rounded-xl border theme-border space-y-3 shadow-md animate-in fade-in zoom-in duration-300">
                <input type="text" placeholder="Title" value={newKTitle} onChange={(e) => setNewKTitle(e.target.value)} className="w-full theme-bg-foundation border theme-border rounded-lg px-3 py-2 text-xs font-bold outline-none" />
                <textarea placeholder="Paste content here..." value={newKContent} onChange={(e) => setNewKContent(e.target.value)} rows={4} className="w-full theme-bg-foundation border theme-border rounded-lg px-3 py-2 text-xs font-medium outline-none resize-none" />
                <div className="flex justify-end gap-2">
                  <button onClick={() => setShowAddKnowledge(false)} className="text-[10px] font-bold theme-text-muted uppercase tracking-wider px-3 py-1.5 hover:theme-bg-foundation rounded-lg transition-colors">Cancel</button>
                  <button onClick={async () => {
                    if (!newKTitle.trim() || !newKContent.trim()) return;
                    await addDoc(collection(db, 'knowledge'), { documentId: id, title: newKTitle, content: newKContent, createdAt: Date.now() });
                    setNewKTitle(''); setNewKContent(''); setShowAddKnowledge(false);
                  }} className="bg-black text-white text-[10px] font-bold px-4 py-1.5 rounded-lg uppercase tracking-wider transition-all hover:opacity-80">Add</button>
                </div>
              </div>
            )}
            {knowledge.length === 0 ? (
              <div className="text-center py-12 opacity-30 flex flex-col items-center">
                <Book className="mb-4" size={32} strokeWidth={1} />
                <p className="text-xs font-bold uppercase tracking-widest mb-1 font-sans">No knowledge Base</p>
                <button onClick={() => setShowAddKnowledge(true)} className="text-[11px] text-[#5B5BD6] font-bold hover:underline">Add Snippet</button>
              </div>
            ) : (
              knowledge.map(snippet => (
                <div key={snippet.id} className="group p-4 theme-bg-surface rounded-xl border theme-border relative transition-all hover:shadow-sm">
                  <button onClick={async () => await deleteDoc(doc(db, 'knowledge', snippet.id))} className="absolute top-2 right-2 p-1.5 theme-text-muted hover:text-red-500 rounded-lg lg:opacity-0 lg:group-hover:opacity-100 transition-opacity">
                    <Trash2 size={12} />
                  </button>
                  <h3 className="text-[10px] md:text-xs font-bold mb-2 pr-6 theme-text-main uppercase tracking-wider font-sans">{snippet.title}</h3>
                  <p className="text-[10px] md:text-[11px] theme-text-muted line-clamp-3 leading-relaxed font-sans">{snippet.content}</p>
                </div>
              ))
            )}
          </div>
        </aside>

        <main className="flex-grow flex flex-col theme-bg-foundation overflow-hidden relative p-3 md:p-8">
          <div className="max-w-3xl w-full mx-auto flex flex-col h-full theme-bg-surface md:rounded-xl border-0 md:shadow-sm overflow-hidden">
            <div className="flex items-center p-2 border-b theme-border theme-bg-surface gap-1 shrink-0 overflow-x-auto no-scrollbar justify-start md:justify-center">
              <button onClick={() => execCommand('undo')} className="p-2 hover:theme-bg-foundation rounded-lg theme-text-muted" title="Undo"><Undo size={14} /></button>
              <button onClick={() => execCommand('redo')} className="p-2 hover:theme-bg-foundation rounded-lg theme-text-muted" title="Redo"><Redo size={14} /></button>
              <div className="w-[1px] h-4 bg-zinc-100 dark:bg-zinc-800 mx-1"></div>
              <button onClick={() => execCommand('bold')} className="p-2 hover:theme-bg-foundation rounded-lg theme-text-muted" title="Bold"><Bold size={14} /></button>
              <button onClick={() => execCommand('italic')} className="p-2 hover:theme-bg-foundation rounded-lg theme-text-muted" title="Italic"><Italic size={14} /></button>
              <button onClick={() => execCommand('underline')} className="p-2 hover:theme-bg-foundation rounded-lg theme-text-muted" title="Underline"><Underline size={14} /></button>
              <div className="w-[1px] h-4 bg-zinc-100 dark:bg-zinc-800 mx-1"></div>
              <button onClick={() => execCommand('formatBlock', '<h1>')} className="px-2 py-1 hover:theme-bg-foundation rounded-lg theme-text-muted font-sans font-bold text-xs" title="H1">H1</button>
              <button onClick={() => execCommand('formatBlock', '<h2>')} className="px-2 py-1 hover:theme-bg-foundation rounded-lg theme-text-muted font-sans font-bold text-xs" title="H2">H2</button>
              <div className="w-[1px] h-4 bg-zinc-100 dark:bg-zinc-800 mx-1"></div>
              <button onClick={() => execCommand('insertUnorderedList')} className="p-2 hover:theme-bg-foundation rounded-lg theme-text-muted" title="Bullet List"><List size={14} /></button>
              <button onClick={() => execCommand('formatBlock', '<blockquote>')} className="p-2 hover:theme-bg-foundation rounded-lg theme-text-muted" title="Quote"><Quote size={14} /></button>
              <div className="w-[1px] h-4 bg-zinc-100 dark:bg-zinc-800 mx-1"></div>
              <button onClick={() => execCommand('hiliteColor')} className="p-2 hover:theme-bg-foundation rounded-lg theme-text-muted" title="Highlight"><Highlighter size={14} /></button>
              <button onClick={() => execCommand('createLink')} className="p-2 hover:theme-bg-foundation rounded-lg theme-text-muted" title="Link"><LinkIcon size={14} /></button>
            </div>
            
            <div className="flex-grow overflow-y-auto p-6 md:p-16">
              <div 
                ref={editorRef}
                contentEditable
                onInput={handleInput}
                onFocus={() => { isEditingRef.current = true; }}
                onBlur={() => { isEditingRef.current = false; }}
                className="w-full outline-none font-sans text-base md:text-lg leading-relaxed theme-text-main editor-content min-h-full"
                placeholder="Spill your thoughts here..."
              />
            </div>
          </div>
        </main>

        <aside className={`${chatOpen ? 'translate-x-0' : 'translate-x-full'} absolute lg:relative right-0 lg:translate-x-0 z-40 w-full md:w-80 h-full border-l theme-border flex flex-col theme-bg-foundation transition-transform duration-300 ease-in-out`}>
          <div className="p-4 md:p-6 border-b theme-border flex items-center justify-between">
             <div className="flex items-center gap-2 md:gap-3 overflow-hidden">
               <div className="w-6 h-6 md:w-8 md:h-8 bg-transparent shrink-0">
                 <img src="https://www.getinkwell.app/logo.png" className="w-full h-full object-contain" alt="Inky" />
               </div>
               <h2 className="font-serif text-lg md:text-2xl theme-text-main truncate">Inky</h2>
             </div>
             <div className="flex items-center gap-2">
               <button onClick={() => setShowResetConfirm(true)} className="p-2 theme-text-muted hover:text-red-500 rounded-lg transition-all" title="Reset Chat">
                 <Trash2 size={18} />
               </button>
               <button onClick={() => setChatOpen(false)} className="p-2 hover:theme-bg-surface rounded-full theme-text-muted">
                 <X size={20} />
               </button>
             </div>
          </div>

          <div className="flex-grow overflow-y-auto p-4 flex flex-col gap-4 no-scrollbar">
            {chatHistory.length === 0 ? (
              <div className="flex flex-col items-center justify-center h-full text-center opacity-30">
                <div className="w-16 h-16 mb-4 flex items-center justify-center">
                  <MessageSquare size={48} strokeWidth={1} className="theme-text-muted" />
                </div>
                <p className="text-[10px] font-bold uppercase tracking-widest mb-1 font-sans">No history</p>
                <p className="text-[11px] italic font-medium font-sans">"Help me summarize this..."</p>
              </div>
            ) : (
              chatHistory.map((msg, i) => (
                <div key={i} className="flex flex-col gap-1 w-full">
                  <div className={`flex gap-3 items-end ${msg.role === 'user' ? 'flex-row-reverse' : 'flex-row'}`}>
                    {msg.role === 'model' && (
                      <div className="w-6 h-6 rounded-full overflow-hidden shrink-0 border theme-border mb-1 shadow-sm flex items-center justify-center bg-white">
                        <img src="https://www.getinkwell.app/logo.png" className="w-full h-full object-contain p-0.5" alt="Inky" />
                      </div>
                    )}
                    <div className={`max-w-[85%] p-4 rounded-lg text-xs font-medium leading-relaxed animate-in fade-in duration-300 ${msg.role === 'user' ? 'bg-black text-white rounded-br-none' : 'bg-white text-black border theme-border self-start shadow-sm rounded-bl-none'}`}>
                      {msg.text}
                    </div>
                  </div>
                  {msg.role === 'model' && (
                    <button onClick={() => insertAiText(msg.text)} className="self-start ml-9 text-[10px] font-bold text-[#5B5BD6] flex items-center gap-1 hover:underline font-sans">
                      <Plus size={10} /> Insert into Doc
                    </button>
                  )}
                </div>
              ))
            )}
            {aiLoading && (
              <div className="flex gap-3 items-end flex-row">
                <div className="w-6 h-6 rounded-full overflow-hidden shrink-0 border theme-border mb-1 shadow-sm animate-pulse flex items-center justify-center bg-white">
                  <img src="https://www.getinkwell.app/logo.png" className="w-full h-full object-contain p-0.5" alt="Inky" />
                </div>
                <div className="bg-white p-3 rounded-lg self-start flex gap-1 border theme-border shadow-sm animate-in fade-in duration-300 rounded-bl-none">
                  <div className="w-1.5 h-1.5 bg-zinc-400 rounded-full animate-bounce"></div>
                  <div className="w-1.5 h-1.5 bg-zinc-400 rounded-full animate-bounce delay-100"></div>
                  <div className="w-1.5 h-1.5 bg-zinc-400 rounded-full animate-bounce delay-200"></div>
                </div>
              </div>
            )}
            <div ref={chatEndRef} />
          </div>

          <div className="p-4 md:p-6 border-t theme-border">
            <div className="relative theme-bg-surface rounded-lg border theme-border transition-all overflow-hidden shadow-sm">
              <textarea 
                value={chatInput} 
                onChange={(e) => setChatInput(e.target.value)} 
                onKeyDown={(e) => {
                  if (e.key === 'Enter' && !e.shiftKey) {
                    e.preventDefault();
                    handleSendMessage();
                  }
                }} 
                placeholder="Message Inky..." 
                className="w-full bg-transparent p-3 md:p-4 text-xs font-medium outline-none resize-none placeholder-zinc-300 theme-text-main focus:ring-0" 
                rows={2} 
              />
              <button 
                onClick={handleSendMessage} 
                disabled={!chatInput.trim() || aiLoading} 
                className={`absolute right-3 bottom-3 p-1.5 text-white rounded-lg shadow-sm active:scale-95 transition-all ${!chatInput.trim() || aiLoading ? 'bg-black opacity-20 cursor-not-allowed' : 'bg-black dark:bg-white dark:text-black'}`}
              >
                <ArrowRight size={14} />
              </button>
            </div>
          </div>
        </aside>
      </div>

      {isEditingInstructions && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/40 backdrop-blur-sm animate-in fade-in duration-200">
          <div className="theme-bg-surface rounded-[2rem] w-full max-w-xl p-6 md:p-8 shadow-2xl border theme-border mx-4 max-h-[90vh] overflow-y-auto">
            <div className="flex justify-between items-center mb-6">
              <div className="flex items-center gap-3">
                <div className="p-2 md:p-3 bg-[#5B5BD6]/10 rounded-2xl text-[#5B5BD6]">
                  <FlaskConical size={20} className="md:w-6 md:h-6" />
                </div>
                <h3 className="font-serif text-2xl md:text-3xl theme-text-main">Inky's Memory</h3>
              </div>
              <button onClick={() => setIsEditingInstructions(false)} className="p-2 theme-text-muted hover:theme-bg-foundation rounded-full">
                <X size={20} className="md:w-6 md:h-6" />
              </button>
            </div>
            <p className="theme-text-muted text-xs md:text-sm mb-6 leading-relaxed font-medium font-sans opacity-70">
              Customize how Inky behaves and writes for you.
            </p>
            <div className="space-y-4">
              <textarea 
                value={aiInstructions}
                onChange={(e) => setAiInstructions(e.target.value)}
                placeholder="Instructions for Inky..."
                className="w-full theme-bg-foundation border theme-border rounded-2xl p-4 md:p-6 text-xs md:text-sm outline-none focus:ring-1 focus:ring-[#5B5BD6] min-h-[150px] resize-none theme-text-main font-medium leading-relaxed font-sans"
              />
              <button onClick={() => setIsEditingInstructions(false)} className="w-full bg-[#5B5BD6] text-white py-3 rounded-2xl text-[10px] font-bold uppercase tracking-widest flex items-center justify-center gap-2 hover:opacity-80 transition-all shadow-lg">
                <Check size={16} /> Save Memory
              </button>
            </div>
          </div>
        </div>
      )}

      {showResetConfirm && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/40 backdrop-blur-sm animate-in fade-in duration-200">
          <div className="theme-bg-surface rounded-[1.5rem] w-full max-w-sm p-6 shadow-2xl border theme-border mx-4">
            <h3 className="font-serif text-xl theme-text-main mb-3">Reset Chat</h3>
            <p className="theme-text-muted text-xs mb-8 font-medium font-sans">
              Clear the current conversation history?
            </p>
            <div className="flex items-center justify-end gap-3 font-sans">
              <button onClick={() => setShowResetConfirm(false)} className="px-4 py-2 text-xs font-medium theme-text-muted font-bold uppercase tracking-widest">Cancel</button>
              <button onClick={resetChat} className="px-5 py-2 bg-red-500 text-white rounded-xl text-xs font-bold shadow-lg uppercase tracking-widest">Clear</button>
            </div>
          </div>
        </div>
      )}

      {showExitConfirm && (
        <div className="fixed inset-0 z-[110] flex items-center justify-center p-4 bg-black/50 backdrop-blur-md animate-in fade-in duration-200">
          <div className="theme-bg-surface rounded-[2rem] w-full max-w-md p-8 shadow-2xl border theme-border mx-4 text-center">
            <h3 className="font-serif text-3xl theme-text-main mb-3">Unsaved Changes</h3>
            <p className="theme-text-muted text-sm leading-relaxed mb-8 font-medium font-sans">
              Your document is still saving. Leave anyway?
            </p>
            <div className="flex flex-col sm:flex-row items-center justify-center gap-3 font-sans w-full">
              <button onClick={() => setShowExitConfirm(false)} className="w-full sm:w-auto px-8 py-3 bg-black text-white rounded-xl text-sm font-bold uppercase tracking-widest shadow-lg">Keep Writing</button>
              <button onClick={() => { hasUnsavedChangesRef.current = false; navigate('/dashboard'); }} className="w-full sm:w-auto px-8 py-3 border-2 theme-border theme-text-muted rounded-xl text-sm font-bold uppercase tracking-widest">Exit</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default EditorPage;