
export interface Document {
  id: string;
  title: string;
  content: string;
  userId: string;
  createdAt: number;
  updatedAt: number;
  chatHistory?: ChatMessage[];
}

export interface KnowledgeSnippet {
  id: string;
  documentId: string;
  title: string;
  content: string;
  createdAt: number;
}

export interface ChatMessage {
  role: 'user' | 'model';
  text: string;
}