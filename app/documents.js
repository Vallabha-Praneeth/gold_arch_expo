import { useState, useMemo } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TouchableOpacity,
  RefreshControl,
  ScrollView,
  Alert,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { useDocuments, DOCUMENT_CATEGORIES, isImageFile, formatFileSize } from '../hooks/useDocuments';
import { DocumentCard, DocumentPickerSheet, DocumentThumbnail } from '../components/DocumentPicker';
import { PhotoGallery, ImageViewer } from '../components/PhotoGallery';
import * as WebBrowser from 'expo-web-browser';

export default function DocumentsScreen() {
  const router = useRouter();
  const {
    documents,
    loading,
    refreshing,
    refresh,
    deleteDocument,
    images,
    files,
  } = useDocuments();

  const [filter, setFilter] = useState('all'); // 'all', 'images', or category id
  const [viewMode, setViewMode] = useState('list'); // 'list' or 'grid'
  const [showPicker, setShowPicker] = useState(false);
  const [showImageViewer, setShowImageViewer] = useState(false);
  const [selectedImageIndex, setSelectedImageIndex] = useState(0);

  // Filter documents
  const filteredDocuments = useMemo(() => {
    if (filter === 'all') return documents;
    if (filter === 'images') return images;
    if (filter === 'files') return files;
    return documents.filter(d => d.category === filter);
  }, [documents, images, files, filter]);

  // Group by date
  const groupedDocuments = useMemo(() => {
    const groups = {};
    filteredDocuments.forEach(doc => {
      const date = new Date(doc.created_at).toLocaleDateString('en-US', {
        month: 'short',
        day: 'numeric',
        year: 'numeric',
      });
      if (!groups[date]) {
        groups[date] = [];
      }
      groups[date].push(doc);
    });
    return Object.entries(groups).map(([date, docs]) => ({ date, documents: docs }));
  }, [filteredDocuments]);

  const handleDocumentPress = async (document) => {
    if (isImageFile(document.file_name)) {
      // Open image in viewer
      const imageIndex = images.findIndex(img => img.id === document.id);
      setSelectedImageIndex(imageIndex >= 0 ? imageIndex : 0);
      setShowImageViewer(true);
    } else {
      // Open file in browser
      try {
        await WebBrowser.openBrowserAsync(document.file_url);
      } catch (error) {
        Alert.alert('Error', 'Could not open document');
      }
    }
  };

  const handleDelete = async (id) => {
    const result = await deleteDocument(id);
    if (!result.success) {
      Alert.alert('Error', 'Could not delete document');
    }
  };

  const handleUpload = () => {
    refresh();
  };

  const renderDocument = ({ item }) => (
    <DocumentCard
      document={item}
      onPress={handleDocumentPress}
      onDelete={handleDelete}
    />
  );

  const renderGroupHeader = (date) => (
    <Text style={styles.groupHeader}>{date}</Text>
  );

  const FilterButton = ({ filterType, label, count, icon }) => (
    <TouchableOpacity
      style={[styles.filterButton, filter === filterType && styles.filterButtonActive]}
      onPress={() => setFilter(filterType)}
    >
      {icon && <Ionicons name={icon} size={16} color={filter === filterType ? '#fff' : '#666'} />}
      <Text style={[styles.filterButtonText, filter === filterType && styles.filterButtonTextActive]}>
        {label} {count !== undefined ? `(${count})` : ''}
      </Text>
    </TouchableOpacity>
  );

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity
          onPress={() => router.back()}
          style={styles.backButton}
        >
          <Ionicons name="chevron-back" size={24} color="#007AFF" />
          <Text style={styles.backText}>Back</Text>
        </TouchableOpacity>
        <View style={styles.headerActions}>
          <TouchableOpacity
            style={styles.viewModeButton}
            onPress={() => setViewMode(viewMode === 'list' ? 'grid' : 'list')}
          >
            <Ionicons
              name={viewMode === 'list' ? 'grid' : 'list'}
              size={22}
              color="#007AFF"
            />
          </TouchableOpacity>
          <TouchableOpacity
            style={styles.addButton}
            onPress={() => setShowPicker(true)}
          >
            <Ionicons name="add" size={24} color="#007AFF" />
          </TouchableOpacity>
        </View>
      </View>

      <Text style={styles.title}>Documents</Text>

      {/* Stats Row */}
      <View style={styles.statsRow}>
        <View style={styles.statCard}>
          <Text style={styles.statValue}>{documents.length}</Text>
          <Text style={styles.statLabel}>Total</Text>
        </View>
        <View style={styles.statCard}>
          <Text style={styles.statValue}>{images.length}</Text>
          <Text style={styles.statLabel}>Images</Text>
        </View>
        <View style={styles.statCard}>
          <Text style={styles.statValue}>{files.length}</Text>
          <Text style={styles.statLabel}>Files</Text>
        </View>
      </View>

      {/* Filter tabs */}
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        style={styles.filterContainer}
        contentContainerStyle={styles.filterContent}
      >
        <FilterButton filterType="all" label="All" count={documents.length} />
        <FilterButton filterType="images" label="Images" count={images.length} icon="images" />
        <FilterButton filterType="files" label="Files" count={files.length} icon="document" />
        {DOCUMENT_CATEGORIES.map(cat => {
          const count = documents.filter(d => d.category === cat.id).length;
          if (count === 0) return null;
          return (
            <FilterButton
              key={cat.id}
              filterType={cat.id}
              label={cat.label}
              count={count}
              icon={cat.icon}
            />
          );
        })}
      </ScrollView>

      {/* Content */}
      {filter === 'images' && viewMode === 'grid' ? (
        <PhotoGallery
          images={images}
          columns={3}
          emptyMessage="No images uploaded yet"
        />
      ) : (
        <FlatList
          data={groupedDocuments}
          keyExtractor={(item) => item.date}
          renderItem={({ item }) => (
            <View>
              {renderGroupHeader(item.date)}
              {viewMode === 'grid' ? (
                <View style={styles.gridContainer}>
                  {item.documents.map(doc => (
                    <DocumentThumbnail
                      key={doc.id}
                      document={doc}
                      onPress={handleDocumentPress}
                      size={100}
                    />
                  ))}
                </View>
              ) : (
                item.documents.map(doc => (
                  <DocumentCard
                    key={doc.id}
                    document={doc}
                    onPress={handleDocumentPress}
                    onDelete={handleDelete}
                  />
                ))
              )}
            </View>
          )}
          contentContainerStyle={styles.listContent}
          showsVerticalScrollIndicator={false}
          refreshControl={
            <RefreshControl refreshing={refreshing} onRefresh={refresh} tintColor="#007AFF" />
          }
          ListEmptyComponent={
            <View style={styles.emptyContainer}>
              <Ionicons name="folder-open-outline" size={48} color="#ccc" />
              <Text style={styles.emptyText}>No documents found</Text>
              <Text style={styles.emptySubtext}>
                {filter !== 'all' ? 'Try a different filter or ' : ''}
                Upload your first document
              </Text>
              <TouchableOpacity
                style={styles.uploadButton}
                onPress={() => setShowPicker(true)}
              >
                <Ionicons name="cloud-upload" size={20} color="#fff" />
                <Text style={styles.uploadButtonText}>Upload Document</Text>
              </TouchableOpacity>
            </View>
          }
        />
      )}

      {/* Document picker modal */}
      <DocumentPickerSheet
        visible={showPicker}
        onClose={() => setShowPicker(false)}
        onUpload={handleUpload}
      />

      {/* Image viewer */}
      <ImageViewer
        visible={showImageViewer}
        images={images}
        initialIndex={selectedImageIndex}
        onClose={() => setShowImageViewer(false)}
      />
    </SafeAreaView>
  );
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
    paddingTop: 8,
    paddingBottom: 8,
  },
  backButton: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 8,
    marginLeft: -8,
  },
  backText: {
    fontSize: 17,
    color: '#007AFF',
    marginLeft: 2,
  },
  headerActions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  viewModeButton: {
    padding: 8,
  },
  addButton: {
    padding: 8,
  },
  title: {
    fontSize: 28,
    fontWeight: '700',
    color: '#1a1a1a',
    paddingHorizontal: 20,
    marginBottom: 16,
  },
  statsRow: {
    flexDirection: 'row',
    paddingHorizontal: 16,
    marginBottom: 16,
    gap: 10,
  },
  statCard: {
    flex: 1,
    backgroundColor: '#fff',
    padding: 14,
    borderRadius: 12,
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.06,
    shadowRadius: 4,
    elevation: 2,
  },
  statValue: {
    fontSize: 24,
    fontWeight: '700',
    color: '#007AFF',
  },
  statLabel: {
    fontSize: 12,
    color: '#666',
    marginTop: 2,
  },
  filterContainer: {
    marginBottom: 12,
    maxHeight: 50,
  },
  filterContent: {
    paddingHorizontal: 16,
    gap: 8,
  },
  filterButton: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 20,
    backgroundColor: '#fff',
    borderWidth: 1,
    borderColor: '#e9ecef',
    marginRight: 8,
    gap: 6,
  },
  filterButtonActive: {
    backgroundColor: '#007AFF',
    borderColor: '#007AFF',
  },
  filterButtonText: {
    fontSize: 14,
    fontWeight: '500',
    color: '#666',
  },
  filterButtonTextActive: {
    color: '#fff',
  },
  listContent: {
    padding: 16,
    paddingTop: 0,
  },
  groupHeader: {
    fontSize: 14,
    fontWeight: '600',
    color: '#666',
    marginTop: 12,
    marginBottom: 8,
    marginLeft: 4,
  },
  gridContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
  },
  emptyContainer: {
    alignItems: 'center',
    paddingTop: 60,
  },
  emptyText: {
    fontSize: 18,
    fontWeight: '500',
    color: '#666',
    marginTop: 12,
  },
  emptySubtext: {
    fontSize: 14,
    color: '#999',
    marginTop: 4,
    marginBottom: 20,
  },
  uploadButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#007AFF',
    paddingHorizontal: 24,
    paddingVertical: 14,
    borderRadius: 12,
    gap: 8,
  },
  uploadButtonText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#fff',
  },
});
