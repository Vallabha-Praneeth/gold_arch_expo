import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Modal,
  FlatList,
  Image,
  ActivityIndicator,
  Alert,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useDocuments, DOCUMENT_CATEGORIES, isImageFile, formatFileSize } from '../hooks/useDocuments';

// Document picker action sheet
export function DocumentPickerSheet({ visible, onClose, onUpload, metadata = {} }) {
  const { pickImage, takePhoto, pickDocument, uploadDocument, uploading } = useDocuments();
  const [selectedCategory, setSelectedCategory] = useState('other');

  const handlePickImage = async () => {
    const image = await pickImage();
    if (image) {
      const result = await uploadDocument(image, { ...metadata, category: selectedCategory });
      if (result.success) {
        Alert.alert('Success', 'Image uploaded successfully');
        onUpload?.(result.data);
        onClose();
      }
    }
  };

  const handleTakePhoto = async () => {
    const photo = await takePhoto();
    if (photo) {
      const result = await uploadDocument(photo, { ...metadata, category: 'photo' });
      if (result.success) {
        Alert.alert('Success', 'Photo uploaded successfully');
        onUpload?.(result.data);
        onClose();
      }
    }
  };

  const handlePickDocument = async () => {
    const doc = await pickDocument();
    if (doc) {
      const result = await uploadDocument(doc, { ...metadata, category: selectedCategory });
      if (result.success) {
        Alert.alert('Success', 'Document uploaded successfully');
        onUpload?.(result.data);
        onClose();
      }
    }
  };

  return (
    <Modal
      visible={visible}
      animationType="slide"
      presentationStyle="pageSheet"
      onRequestClose={onClose}
    >
      <SafeAreaView style={styles.container}>
        <View style={styles.header}>
          <TouchableOpacity onPress={onClose} disabled={uploading}>
            <Text style={[styles.cancelButton, uploading && styles.disabled]}>Cancel</Text>
          </TouchableOpacity>
          <Text style={styles.title}>Add Document</Text>
          <View style={{ width: 60 }} />
        </View>

        {uploading ? (
          <View style={styles.uploadingContainer}>
            <ActivityIndicator size="large" color="#007AFF" />
            <Text style={styles.uploadingText}>Uploading...</Text>
          </View>
        ) : (
          <View style={styles.content}>
            <Text style={styles.sectionTitle}>Category</Text>
            <View style={styles.categoryGrid}>
              {DOCUMENT_CATEGORIES.map((cat) => (
                <TouchableOpacity
                  key={cat.id}
                  style={[
                    styles.categoryOption,
                    selectedCategory === cat.id && styles.categoryOptionActive
                  ]}
                  onPress={() => setSelectedCategory(cat.id)}
                >
                  <Ionicons
                    name={cat.icon}
                    size={24}
                    color={selectedCategory === cat.id ? '#007AFF' : '#666'}
                  />
                  <Text style={[
                    styles.categoryLabel,
                    selectedCategory === cat.id && styles.categoryLabelActive
                  ]}>
                    {cat.label}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>

            <Text style={styles.sectionTitle}>Source</Text>
            <View style={styles.actionsContainer}>
              <TouchableOpacity style={styles.actionButton} onPress={handlePickDocument}>
                <View style={[styles.actionIcon, { backgroundColor: '#007AFF20' }]}>
                  <Ionicons name="document-attach" size={28} color="#007AFF" />
                </View>
                <Text style={styles.actionLabel}>Files</Text>
                <Text style={styles.actionDescription}>PDF, Word, Excel</Text>
              </TouchableOpacity>

              <TouchableOpacity style={styles.actionButton} onPress={handlePickImage}>
                <View style={[styles.actionIcon, { backgroundColor: '#34C75920' }]}>
                  <Ionicons name="images" size={28} color="#34C759" />
                </View>
                <Text style={styles.actionLabel}>Gallery</Text>
                <Text style={styles.actionDescription}>Choose photo</Text>
              </TouchableOpacity>

              <TouchableOpacity style={styles.actionButton} onPress={handleTakePhoto}>
                <View style={[styles.actionIcon, { backgroundColor: '#FF950020' }]}>
                  <Ionicons name="camera" size={28} color="#FF9500" />
                </View>
                <Text style={styles.actionLabel}>Camera</Text>
                <Text style={styles.actionDescription}>Take photo</Text>
              </TouchableOpacity>
            </View>
          </View>
        )}
      </SafeAreaView>
    </Modal>
  );
}

// Document card component
export function DocumentCard({ document, onPress, onDelete }) {
  const isImage = isImageFile(document.file_name);
  const category = DOCUMENT_CATEGORIES.find(c => c.id === document.category) || DOCUMENT_CATEGORIES[5];

  const handleDelete = () => {
    Alert.alert(
      'Delete Document',
      `Are you sure you want to delete "${document.file_name}"?`,
      [
        { text: 'Cancel', style: 'cancel' },
        { text: 'Delete', style: 'destructive', onPress: () => onDelete?.(document.id) },
      ]
    );
  };

  return (
    <TouchableOpacity
      style={styles.documentCard}
      onPress={() => onPress?.(document)}
      onLongPress={handleDelete}
    >
      {isImage && document.file_url ? (
        <Image source={{ uri: document.file_url }} style={styles.thumbnail} />
      ) : (
        <View style={[styles.iconContainer, { backgroundColor: `${getFileColor(document.file_type)}20` }]}>
          <Ionicons
            name={getFileIcon(document.file_type)}
            size={28}
            color={getFileColor(document.file_type)}
          />
        </View>
      )}

      <View style={styles.documentInfo}>
        <Text style={styles.documentName} numberOfLines={1}>
          {document.file_name}
        </Text>
        <View style={styles.documentMeta}>
          <View style={styles.categoryTag}>
            <Ionicons name={category.icon} size={12} color="#666" />
            <Text style={styles.categoryTagText}>{category.label}</Text>
          </View>
          <Text style={styles.documentSize}>{formatFileSize(document.file_size)}</Text>
        </View>
        {document.supplier?.name && (
          <Text style={styles.linkedEntity} numberOfLines={1}>
            Supplier: {document.supplier.name}
          </Text>
        )}
        {document.deal?.title && (
          <Text style={styles.linkedEntity} numberOfLines={1}>
            Deal: {document.deal.title}
          </Text>
        )}
      </View>

      <Ionicons name="chevron-forward" size={20} color="#ccc" />
    </TouchableOpacity>
  );
}

// Document thumbnail for grids
export function DocumentThumbnail({ document, onPress, size = 100 }) {
  const isImage = isImageFile(document.file_name);

  return (
    <TouchableOpacity
      style={[styles.thumbnailContainer, { width: size, height: size }]}
      onPress={() => onPress?.(document)}
    >
      {isImage && document.file_url ? (
        <Image
          source={{ uri: document.file_url }}
          style={[styles.thumbnailImage, { width: size, height: size }]}
        />
      ) : (
        <View style={[styles.thumbnailPlaceholder, { width: size, height: size }]}>
          <Ionicons
            name={getFileIcon(document.file_type)}
            size={32}
            color={getFileColor(document.file_type)}
          />
          <Text style={styles.thumbnailType}>{document.file_type?.toUpperCase()}</Text>
        </View>
      )}
    </TouchableOpacity>
  );
}

// Helper functions
function getFileIcon(fileType) {
  const icons = {
    pdf: 'document',
    doc: 'document-text',
    docx: 'document-text',
    xls: 'grid',
    xlsx: 'grid',
    jpg: 'image',
    jpeg: 'image',
    png: 'image',
    gif: 'image',
  };
  return icons[fileType] || 'document-outline';
}

function getFileColor(fileType) {
  const colors = {
    pdf: '#FF3B30',
    doc: '#007AFF',
    docx: '#007AFF',
    xls: '#34C759',
    xlsx: '#34C759',
    jpg: '#FF9500',
    jpeg: '#FF9500',
    png: '#FF9500',
    gif: '#FF9500',
  };
  return colors[fileType] || '#666';
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f8f9fa',
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingVertical: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#e9ecef',
    backgroundColor: '#fff',
  },
  title: {
    fontSize: 18,
    fontWeight: '600',
    color: '#1a1a1a',
  },
  cancelButton: {
    fontSize: 16,
    color: '#007AFF',
    width: 60,
  },
  disabled: {
    opacity: 0.5,
  },
  content: {
    flex: 1,
    padding: 20,
  },
  sectionTitle: {
    fontSize: 14,
    fontWeight: '600',
    color: '#666',
    marginBottom: 12,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  categoryGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
    marginBottom: 28,
  },
  categoryOption: {
    width: '30%',
    alignItems: 'center',
    paddingVertical: 14,
    backgroundColor: '#fff',
    borderRadius: 12,
    borderWidth: 2,
    borderColor: '#e9ecef',
  },
  categoryOptionActive: {
    borderColor: '#007AFF',
    backgroundColor: '#007AFF10',
  },
  categoryLabel: {
    fontSize: 12,
    fontWeight: '500',
    color: '#666',
    marginTop: 6,
  },
  categoryLabelActive: {
    color: '#007AFF',
  },
  actionsContainer: {
    flexDirection: 'row',
    gap: 12,
  },
  actionButton: {
    flex: 1,
    alignItems: 'center',
    backgroundColor: '#fff',
    padding: 20,
    borderRadius: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.06,
    shadowRadius: 4,
    elevation: 2,
  },
  actionIcon: {
    width: 60,
    height: 60,
    borderRadius: 16,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 10,
  },
  actionLabel: {
    fontSize: 15,
    fontWeight: '600',
    color: '#1a1a1a',
  },
  actionDescription: {
    fontSize: 12,
    color: '#999',
    marginTop: 2,
  },
  uploadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  uploadingText: {
    fontSize: 16,
    color: '#666',
    marginTop: 16,
  },
  // Document card styles
  documentCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#fff',
    padding: 14,
    borderRadius: 12,
    marginBottom: 10,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.06,
    shadowRadius: 4,
    elevation: 2,
  },
  thumbnail: {
    width: 56,
    height: 56,
    borderRadius: 10,
    backgroundColor: '#f0f0f0',
  },
  iconContainer: {
    width: 56,
    height: 56,
    borderRadius: 10,
    justifyContent: 'center',
    alignItems: 'center',
  },
  documentInfo: {
    flex: 1,
    marginLeft: 12,
    marginRight: 8,
  },
  documentName: {
    fontSize: 15,
    fontWeight: '600',
    color: '#1a1a1a',
    marginBottom: 4,
  },
  documentMeta: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  categoryTag: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#f0f0f0',
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 6,
    gap: 4,
  },
  categoryTagText: {
    fontSize: 11,
    color: '#666',
    fontWeight: '500',
  },
  documentSize: {
    fontSize: 12,
    color: '#999',
  },
  linkedEntity: {
    fontSize: 12,
    color: '#007AFF',
    marginTop: 4,
  },
  // Thumbnail grid styles
  thumbnailContainer: {
    borderRadius: 10,
    overflow: 'hidden',
    margin: 4,
  },
  thumbnailImage: {
    resizeMode: 'cover',
  },
  thumbnailPlaceholder: {
    backgroundColor: '#f0f0f0',
    justifyContent: 'center',
    alignItems: 'center',
  },
  thumbnailType: {
    fontSize: 10,
    fontWeight: '600',
    color: '#666',
    marginTop: 4,
  },
});
