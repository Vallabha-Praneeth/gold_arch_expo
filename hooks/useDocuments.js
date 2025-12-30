import { useState, useEffect, useCallback } from 'react';
import { Alert, Platform } from 'react-native';
import * as ImagePicker from 'expo-image-picker';
import * as DocumentPicker from 'expo-document-picker';
import * as FileSystem from 'expo-file-system';
import { supabase } from '../lib/supabase';
import AsyncStorage from '@react-native-async-storage/async-storage';

const DOCUMENTS_CACHE_KEY = 'goldarch_documents_cache';

// Document categories
export const DOCUMENT_CATEGORIES = [
  { id: 'quote', label: 'Quote', icon: 'document-text' },
  { id: 'invoice', label: 'Invoice', icon: 'receipt' },
  { id: 'contract', label: 'Contract', icon: 'document' },
  { id: 'catalog', label: 'Catalog', icon: 'book' },
  { id: 'photo', label: 'Photo', icon: 'image' },
  { id: 'other', label: 'Other', icon: 'folder' },
];

// Get file extension
const getFileExtension = (filename) => {
  return filename.split('.').pop()?.toLowerCase() || '';
};

// Get MIME type from extension
const getMimeType = (extension) => {
  const mimeTypes = {
    pdf: 'application/pdf',
    doc: 'application/msword',
    docx: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
    xls: 'application/vnd.ms-excel',
    xlsx: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
    jpg: 'image/jpeg',
    jpeg: 'image/jpeg',
    png: 'image/png',
    gif: 'image/gif',
    webp: 'image/webp',
  };
  return mimeTypes[extension] || 'application/octet-stream';
};

// Check if file is an image
export const isImageFile = (filename) => {
  const imageExtensions = ['jpg', 'jpeg', 'png', 'gif', 'webp', 'bmp'];
  return imageExtensions.includes(getFileExtension(filename));
};

// Format file size
export const formatFileSize = (bytes) => {
  if (!bytes) return '0 B';
  const k = 1024;
  const sizes = ['B', 'KB', 'MB', 'GB'];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  return parseFloat((bytes / Math.pow(k, i)).toFixed(1)) + ' ' + sizes[i];
};

export function useDocuments(filters = {}) {
  const [documents, setDocuments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [uploading, setUploading] = useState(false);

  // Build query with filters
  const fetchDocuments = useCallback(async () => {
    try {
      let query = supabase
        .from('documents')
        .select(`
          *,
          supplier:suppliers(id, name),
          deal:deals(id, title),
          project:projects(id, name),
          quote:quotes(id, quote_number)
        `)
        .order('created_at', { ascending: false });

      // Apply filters
      if (filters.supplierId) {
        query = query.eq('supplier_id', filters.supplierId);
      }
      if (filters.dealId) {
        query = query.eq('deal_id', filters.dealId);
      }
      if (filters.projectId) {
        query = query.eq('project_id', filters.projectId);
      }
      if (filters.quoteId) {
        query = query.eq('quote_id', filters.quoteId);
      }
      if (filters.category) {
        query = query.eq('category', filters.category);
      }

      const { data, error } = await query;

      if (error) throw error;

      setDocuments(data || []);

      // Cache for offline
      await AsyncStorage.setItem(
        DOCUMENTS_CACHE_KEY,
        JSON.stringify(data || [])
      );
    } catch (error) {
      console.error('Error fetching documents:', error);

      // Try to load from cache
      try {
        const cached = await AsyncStorage.getItem(DOCUMENTS_CACHE_KEY);
        if (cached) {
          setDocuments(JSON.parse(cached));
        }
      } catch (cacheError) {
        console.error('Error loading cached documents:', cacheError);
      }
    }
  }, [filters.supplierId, filters.dealId, filters.projectId, filters.quoteId, filters.category]);

  useEffect(() => {
    (async () => {
      setLoading(true);
      await fetchDocuments();
      setLoading(false);
    })();
  }, [fetchDocuments]);

  const refresh = async () => {
    setRefreshing(true);
    await fetchDocuments();
    setRefreshing(false);
  };

  // Request permissions
  const requestPermissions = async () => {
    if (Platform.OS !== 'web') {
      const { status: cameraStatus } = await ImagePicker.requestCameraPermissionsAsync();
      const { status: libraryStatus } = await ImagePicker.requestMediaLibraryPermissionsAsync();

      if (cameraStatus !== 'granted' || libraryStatus !== 'granted') {
        Alert.alert(
          'Permission Required',
          'Please grant camera and media library permissions to upload documents.'
        );
        return false;
      }
    }
    return true;
  };

  // Pick image from gallery
  const pickImage = async () => {
    const hasPermission = await requestPermissions();
    if (!hasPermission) return null;

    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      allowsEditing: true,
      quality: 0.8,
    });

    if (result.canceled) return null;

    return result.assets[0];
  };

  // Take photo with camera
  const takePhoto = async () => {
    const hasPermission = await requestPermissions();
    if (!hasPermission) return null;

    const result = await ImagePicker.launchCameraAsync({
      allowsEditing: true,
      quality: 0.8,
    });

    if (result.canceled) return null;

    return result.assets[0];
  };

  // Pick document
  const pickDocument = async () => {
    try {
      const result = await DocumentPicker.getDocumentAsync({
        type: ['application/pdf', 'application/msword', 'application/vnd.openxmlformats-officedocument.wordprocessingml.document', 'application/vnd.ms-excel', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet', 'image/*'],
        copyToCacheDirectory: true,
      });

      if (result.canceled) return null;

      return result.assets[0];
    } catch (error) {
      console.error('Error picking document:', error);
      return null;
    }
  };

  // Upload file to Supabase Storage
  const uploadToStorage = async (file, folder = 'documents') => {
    try {
      const fileName = file.name || `file_${Date.now()}.${getFileExtension(file.uri)}`;
      const filePath = `${folder}/${Date.now()}_${fileName}`;

      // Read file as base64
      const fileBase64 = await FileSystem.readAsStringAsync(file.uri, {
        encoding: FileSystem.EncodingType.Base64,
      });

      // Convert base64 to ArrayBuffer
      const binaryString = atob(fileBase64);
      const bytes = new Uint8Array(binaryString.length);
      for (let i = 0; i < binaryString.length; i++) {
        bytes[i] = binaryString.charCodeAt(i);
      }

      const { data, error } = await supabase.storage
        .from('documents')
        .upload(filePath, bytes, {
          contentType: getMimeType(getFileExtension(fileName)),
          upsert: false,
        });

      if (error) throw error;

      // Get public URL
      const { data: urlData } = supabase.storage
        .from('documents')
        .getPublicUrl(filePath);

      return {
        success: true,
        path: filePath,
        url: urlData.publicUrl,
      };
    } catch (error) {
      console.error('Error uploading to storage:', error);
      return { success: false, error };
    }
  };

  // Create document record
  const createDocument = async (documentData) => {
    setUploading(true);
    try {
      const { data, error } = await supabase
        .from('documents')
        .insert([documentData])
        .select()
        .single();

      if (error) throw error;

      await fetchDocuments();
      return { success: true, data };
    } catch (error) {
      console.error('Error creating document:', error);
      return { success: false, error };
    } finally {
      setUploading(false);
    }
  };

  // Upload and create document in one step
  const uploadDocument = async (file, metadata = {}) => {
    setUploading(true);
    try {
      // Upload to storage
      const uploadResult = await uploadToStorage(file);
      if (!uploadResult.success) {
        throw new Error('Failed to upload file');
      }

      // Get file info
      let fileSize = file.fileSize || file.size;
      if (!fileSize) {
        try {
          const fileInfo = await FileSystem.getInfoAsync(file.uri);
          fileSize = fileInfo.size;
        } catch (e) {
          fileSize = 0;
        }
      }

      // Create document record
      const documentData = {
        file_name: file.name || `Document_${Date.now()}`,
        file_url: uploadResult.url,
        file_path: uploadResult.path,
        file_type: getFileExtension(file.name || file.uri),
        file_size: fileSize,
        category: metadata.category || 'other',
        supplier_id: metadata.supplierId || null,
        deal_id: metadata.dealId || null,
        project_id: metadata.projectId || null,
        quote_id: metadata.quoteId || null,
        notes: metadata.notes || null,
      };

      const result = await createDocument(documentData);
      return result;
    } catch (error) {
      console.error('Error uploading document:', error);
      Alert.alert('Upload Failed', 'Could not upload the document. Please try again.');
      return { success: false, error };
    } finally {
      setUploading(false);
    }
  };

  // Update document
  const updateDocument = async (id, updates) => {
    try {
      const { error } = await supabase
        .from('documents')
        .update(updates)
        .eq('id', id);

      if (error) throw error;

      await fetchDocuments();
      return { success: true };
    } catch (error) {
      console.error('Error updating document:', error);
      return { success: false, error };
    }
  };

  // Delete document
  const deleteDocument = async (id) => {
    try {
      // Get document to find file path
      const doc = documents.find(d => d.id === id);

      // Delete from storage if path exists
      if (doc?.file_path) {
        await supabase.storage.from('documents').remove([doc.file_path]);
      }

      // Delete record
      const { error } = await supabase
        .from('documents')
        .delete()
        .eq('id', id);

      if (error) throw error;

      await fetchDocuments();
      return { success: true };
    } catch (error) {
      console.error('Error deleting document:', error);
      return { success: false, error };
    }
  };

  // Get documents by entity
  const getBySupplier = (supplierId) => documents.filter(d => d.supplier_id === supplierId);
  const getByDeal = (dealId) => documents.filter(d => d.deal_id === dealId);
  const getByProject = (projectId) => documents.filter(d => d.project_id === projectId);
  const getByQuote = (quoteId) => documents.filter(d => d.quote_id === quoteId);
  const getByCategory = (category) => documents.filter(d => d.category === category);

  // Get images only
  const images = documents.filter(d => isImageFile(d.file_name));

  // Get non-images (PDFs, docs, etc.)
  const files = documents.filter(d => !isImageFile(d.file_name));

  return {
    documents,
    loading,
    refreshing,
    uploading,
    refresh,
    pickImage,
    takePhoto,
    pickDocument,
    uploadDocument,
    createDocument,
    updateDocument,
    deleteDocument,
    getBySupplier,
    getByDeal,
    getByProject,
    getByQuote,
    getByCategory,
    images,
    files,
  };
}
