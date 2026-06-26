import React, { createContext, useState, useEffect, useContext } from 'react';
import api from '../services/api';
import { useAuth } from './AuthContext';

const DocumentContext = createContext(null);

export const DocumentProvider = ({ children }) => {
  const [documents, setDocuments] = useState([]);
  const [loading, setLoading] = useState(false);
  const { isAuthenticated } = useAuth();

  const fetchDocuments = async () => {
    if (!isAuthenticated) return;
    setLoading(true);
    try {
      const response = await api.get('/docs/all');
      if (response.data?.success) {
        setDocuments(response.data.documents || []);
      }
    } catch (error) {
      console.error('Failed to fetch documents:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (isAuthenticated) {
      fetchDocuments();
    } else {
      setDocuments([]);
    }
  }, [isAuthenticated]);

  const uploadPDF = async (file) => {
    const formData = new FormData();
    formData.append('pdf', file);
    
    try {
      const response = await api.post('/docs/upload', formData, {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
      });
      
      if (response.data?.success) {
        await fetchDocuments();
        return { success: true, document: response.data.document };
      }
      return { success: false, message: response.data?.message || 'Upload failed' };
    } catch (error) {
      console.error('Upload API failure:', error);
      return { success: false, message: error.cleanMessage || 'Failed to upload PDF' };
    }
  };

  const deletePDF = async (docId) => {
    try {
      const response = await api.delete(`/docs/delete/${docId}`);
      if (response.data?.success) {
        setDocuments((prev) => prev.filter((doc) => doc._id !== docId));
        return { success: true, message: response.data.message };
      }
      return { success: false, message: response.data?.message || 'Delete failed' };
    } catch (error) {
      console.error('Delete API failure:', error);
      return { success: false, message: error.cleanMessage || 'Failed to delete document' };
    }
  };

  const value = {
    documents,
    loading,
    fetchDocuments,
    uploadPDF,
    deletePDF,
  };

  return (
    <DocumentContext.Provider value={value}>
      {children}
    </DocumentContext.Provider>
  );
};

export const useDocuments = () => {
  const context = useContext(DocumentContext);
  if (!context) {
    throw new Error('useDocuments must be used within a DocumentProvider');
  }
  return context;
};
