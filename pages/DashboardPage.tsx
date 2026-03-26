import React, { useState, useEffect, useRef } from 'react';
import { User, signOut } from 'firebase/auth';
import { collection, query, where, onSnapshot, orderBy, deleteDoc, doc, setDoc } from 'firebase/firestore';
import { auth, db } from '../firebase';
import { useNavigate, Link } from 'react-router-dom';
import { Plus, LogOut, FileText, Trash2, Clock, Loader2, ChevronRight, X, Upload } from 'lucide-react';
import { Document } from '../types';

const DashboardPage: React.FC<{ user: User }> = ({ user }) => {
  const [documents, setDocuments] = useState<Document[]>([]);
  const [loading, setLoading] = useState(true);
  const [deleteModal, setDeleteModal] = useState<{ isOpen: boolean; docId: string; docTitle: string }>({
    isOpen: false,
    docId: '',
    docTitle: ''
  });
  const fileInputRef = useRef<HTMLInputElement>(null);
  const navigate = useNavigate();

  useEffect(() => {
    const q = query(
      collection(db, 'documents'),
      where('userId', '==', user.uid),
      orderBy('updatedAt', 'desc')
    );

    const unsubscribe = onSnapshot(q, (snapshot) => {
      const docsData = snapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      })) as Document[];
      setDocuments(docsData);
      setLoading(false);
    }, (error) => {
      console.error("Error fetching documents:", error);
      setLoading(false);
    });

    return () => unsubscribe();
  }, [user]);

  const createNewDocument = (initialContent = '', initialTitle = 'Untitled Document') => {
    const docRef = doc(collection(db, 'documents'));
    const newDocId = docRef.id;
    const timestamp = Date.now();
    const newDocData = {
      title: initialTitle,
      content: initialContent,
      userId: user.uid,
      createdAt: timestamp,
      updatedAt: timestamp
    };
    setDoc(docRef, newDocData).catch(err => console.error("Sync error:", err));
    navigate(`/editor/${newDocId}`);
  };

  const handleImportTxt = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      const content = event.target?.result as string;
      const htmlContent = content
        .split('\n')
        .map(line => line.trim() ? `<p>${line}</p>` : '<p><br></p>')
        .join('');
      createNewDocument(htmlContent, file.name.replace('.txt', ''));
    };
    reader.readAsText(file);
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  const handleDeleteClick = (id: string, title: string, e: React.MouseEvent | React.TouchEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setDeleteModal({ isOpen: true, docId: id, docTitle: title });
  };

  const confirmDelete = async () => {
    if (!deleteModal.docId) return;
    const currentId = deleteModal.docId;
    setDeleteModal({ isOpen: false, docId: '', docTitle: '' });
    try {
      await deleteDoc(doc(db, 'documents', currentId));
    } catch (error) {
      console.error("Error deleting document:", error);
    }
  };

  return (
    <div className="min-h-screen theme-bg-foundation transition-colors duration-300">
      <header className="theme-bg-surface border-b theme-border px-4 py-3 md:px-12 md:py-6 flex justify-between items-center sticky top-0 z-50">
        <Link to="/" className="flex items-center gap-3 md:gap-5 group">
          <img src="https://www.getinkwell.app/logo.png" alt="Inkwise" className="w-12 h-12 md:w-20 md:h-20 object-contain transition-transform group-hover:scale-105" />
          <span className="font-display text-xl md:text-3xl font-bold tracking-tight theme-text-main italic font-light">Inkwise</span>
        </Link>
        
        <div className="flex items-center gap-2 md:gap-4">
          <Link to="/profile" className="flex items-center gap-2 group">
            <div className="w-8 h-8 md:w-12 md:h-12 bg-[#5B5BD6] text-white rounded-full flex items-center justify-center font-serif font-bold text-xs md:text-base shadow-sm transition-transform group-hover:scale-110">
              {user.displayName?.[0] || user.email?.[0]?.toUpperCase()}
            </div>
          </Link>
          <button 
            onClick={() => signOut(auth)}
            className="p-2 theme-text-muted hover:theme-text-main rounded-full transition-all"
            title="Sign Out"
          >
            <LogOut size={18} className="md:w-6 md:h-6" />
          </button>
        </div>
      </header>

      <main className="max-w-4xl mx-auto px-4 py-8 md:px-6 md:py-16">
        <div className="flex flex-col md:flex-row md:justify-between md:items-start gap-6 mb-12 md:mb-16">
          <div>
            <h1 className="font-serif text-3xl md:text-4xl theme-text-main mb-1 md:mb-2">Your Documents</h1>
            <p className="theme-text-muted text-xs md:text-sm font-medium opacity-60 font-sans">Create and manage your writing projects</p>
          </div>
          <div className="flex flex-col sm:flex-row gap-3 w-full md:w-auto">
            <input 
              type="file" 
              accept=".txt" 
              ref={fileInputRef} 
              onChange={handleImportTxt} 
              className="hidden" 
            />
            <button 
              onClick={() => fileInputRef.current?.click()}
              className="btn-ink-animate border-2 theme-border theme-text-main px-5 py-2.5 md:px-6 md:py-3 rounded-full font-bold shadow-sm flex items-center justify-center gap-2 active:scale-95 text-xs md:text-sm font-sans w-full md:w-auto"
            >
              <Upload size={16} />
              Import TXT
            </button>
            <button 
              onClick={() => createNewDocument()}
              className="btn-ink-animate bg-black text-white px-5 py-2.5 md:px-6 md:py-3 rounded-full font-bold shadow-lg flex items-center justify-center gap-2 active:scale-95 text-xs md:text-sm font-sans w-full md:w-auto"
            >
              <Plus size={16} />
              New Document
            </button>
          </div>
        </div>

        {loading ? (
          <div className="flex justify-center py-20 md:py-32">
            <Loader2 className="animate-spin theme-text-main opacity-10" size={32} />
          </div>
        ) : documents.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-16 md:py-24 text-center animate-in fade-in slide-in-from-bottom-4 duration-700">
            <div className="w-16 h-16 bg-transparent rounded-2xl flex items-center justify-center mb-6">
              <FileText className="theme-text-muted opacity-30" size={32} strokeWidth={1} />
            </div>
            <h2 className="font-serif text-xl md:text-2xl theme-text-main mb-2">No documents yet</h2>
            <p className="theme-text-muted text-xs md:text-sm mb-8 opacity-60 font-medium font-sans">Create or import your first document to get started.</p>
            <button 
              onClick={() => createNewDocument()}
              className="btn-ink-animate bg-black text-white px-8 py-3 rounded-full font-bold shadow-md hover:shadow-lg transition-all text-xs md:text-sm font-sans"
            >
              Create Document
            </button>
          </div>
        ) : (
          <div className="space-y-3">
            {documents.map((doc, idx) => (
              <div 
                key={doc.id} 
                onClick={() => navigate(`/editor/${doc.id}`)}
                className="group flex items-center justify-between theme-bg-surface rounded-2xl border theme-border hover:shadow-md transition-all cursor-pointer p-4 md:p-6"
                style={{ animationDelay: `${idx * 40}ms` }}
              >
                <div className="flex items-center gap-3 md:gap-4 overflow-hidden">
                  <div className="w-8 h-8 md:w-10 md:h-10 bg-transparent rounded-xl flex items-center justify-center shrink-0">
                    <FileText size={18} className="theme-text-muted opacity-40 md:w-5 md:h-5" />
                  </div>
                  <div className="overflow-hidden">
                    <h3 className="font-medium theme-text-main truncate text-base md:text-lg font-sans">{doc.title}</h3>
                    <div className="flex items-center gap-3 text-[10px] md:text-[11px] theme-text-muted font-medium opacity-40 mt-1 font-sans">
                      <span className="flex items-center gap-1"><Clock size={10} /> {new Date(doc.updatedAt).toLocaleDateString()}</span>
                    </div>
                  </div>
                </div>
                
                <div className="flex items-center gap-2">
                  <button 
                    onClick={(e) => handleDeleteClick(doc.id, doc.title, e)}
                    className="w-8 h-8 md:w-10 md:h-10 flex items-center justify-center theme-text-muted hover:text-red-500 hover:bg-red-50 dark:hover:bg-red-900/20 rounded-full transition-all touch-manipulation opacity-100 md:opacity-0 md:group-hover:opacity-100"
                    title="Delete document"
                  >
                    <Trash2 size={18} className="md:w-5 md:h-5" />
                  </button>
                  <ChevronRight size={16} className="theme-text-muted opacity-20" />
                </div>
              </div>
            ))}
          </div>
        )}
      </main>

      {deleteModal.isOpen && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/40 backdrop-blur-sm animate-in fade-in duration-200">
          <div className="theme-bg-surface rounded-[1.5rem] w-full max-w-sm p-6 md:p-8 shadow-2xl animate-in zoom-in duration-300 border theme-border mx-4">
            <div className="flex justify-between items-start mb-6">
              <div className="w-10 h-10 md:w-12 md:h-12 bg-red-50 dark:bg-red-900/20 text-red-500 rounded-full flex items-center justify-center">
                <Trash2 size={20} className="md:w-6 md:h-6" strokeWidth={2.5} />
              </div>
              <button 
                onClick={() => setDeleteModal({ isOpen: false, docId: '', docTitle: '' })}
                className="theme-text-muted hover:theme-text-main transition-colors"
              >
                <X size={20} />
              </button>
            </div>
            
            <h3 className="font-serif text-xl md:text-2xl theme-text-main mb-3">Delete Document?</h3>
            <p className="theme-text-muted text-xs md:text-sm leading-relaxed mb-8 font-medium font-sans">
              Are you sure you want to delete <span className="font-bold theme-text-main">"{deleteModal.docTitle}"</span>? This action cannot be undone.
            </p>
            
            <div className="flex items-center justify-end gap-3 font-sans">
              <button 
                onClick={() => setDeleteModal({ isOpen: false, docId: '', docTitle: '' })}
                className="px-4 py-2 md:px-6 md:py-2.5 text-xs md:text-sm font-bold theme-text-muted hover:theme-text-main transition-colors font-medium"
              >
                Cancel
              </button>
              <button 
                onClick={confirmDelete}
                className="px-5 py-2 md:px-6 md:py-2.5 bg-red-500 text-white rounded-xl text-xs md:text-sm font-bold shadow-lg hover:opacity-90 active:scale-95 transition-all"
              >
                Delete
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default DashboardPage;