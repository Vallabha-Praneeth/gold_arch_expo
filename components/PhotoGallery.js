import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Modal,
  Image,
  FlatList,
  Dimensions,
  ScrollView,
  Share,
  Alert,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import * as WebBrowser from 'expo-web-browser';

const { width: SCREEN_WIDTH, height: SCREEN_HEIGHT } = Dimensions.get('window');

// Full screen image viewer
export function ImageViewer({ visible, images, initialIndex = 0, onClose }) {
  const [currentIndex, setCurrentIndex] = useState(initialIndex);

  const currentImage = images[currentIndex];

  const goToPrevious = () => {
    if (currentIndex > 0) {
      setCurrentIndex(currentIndex - 1);
    }
  };

  const goToNext = () => {
    if (currentIndex < images.length - 1) {
      setCurrentIndex(currentIndex + 1);
    }
  };

  const handleShare = async () => {
    if (!currentImage?.file_url) return;

    try {
      await Share.share({
        url: currentImage.file_url,
        message: currentImage.file_name || 'Shared from Gold.Arch',
      });
    } catch (error) {
      console.error('Error sharing:', error);
    }
  };

  const handleOpenExternal = async () => {
    if (!currentImage?.file_url) return;

    try {
      await WebBrowser.openBrowserAsync(currentImage.file_url);
    } catch (error) {
      Alert.alert('Error', 'Could not open image');
    }
  };

  if (!visible || !images.length) return null;

  return (
    <Modal
      visible={visible}
      animationType="fade"
      presentationStyle="fullScreen"
      onRequestClose={onClose}
    >
      <View style={styles.viewerContainer}>
        <SafeAreaView style={styles.viewerHeader}>
          <TouchableOpacity onPress={onClose} style={styles.closeButton}>
            <Ionicons name="close" size={28} color="#fff" />
          </TouchableOpacity>

          <Text style={styles.viewerCounter}>
            {currentIndex + 1} / {images.length}
          </Text>

          <View style={styles.viewerActions}>
            <TouchableOpacity onPress={handleShare} style={styles.viewerAction}>
              <Ionicons name="share-outline" size={24} color="#fff" />
            </TouchableOpacity>
            <TouchableOpacity onPress={handleOpenExternal} style={styles.viewerAction}>
              <Ionicons name="open-outline" size={24} color="#fff" />
            </TouchableOpacity>
          </View>
        </SafeAreaView>

        <View style={styles.imageContainer}>
          {images.length > 1 && currentIndex > 0 && (
            <TouchableOpacity style={styles.navButtonLeft} onPress={goToPrevious}>
              <Ionicons name="chevron-back" size={36} color="#fff" />
            </TouchableOpacity>
          )}

          <Image
            source={{ uri: currentImage?.file_url }}
            style={styles.fullImage}
            resizeMode="contain"
          />

          {images.length > 1 && currentIndex < images.length - 1 && (
            <TouchableOpacity style={styles.navButtonRight} onPress={goToNext}>
              <Ionicons name="chevron-forward" size={36} color="#fff" />
            </TouchableOpacity>
          )}
        </View>

        {currentImage?.file_name && (
          <SafeAreaView style={styles.viewerFooter}>
            <Text style={styles.imageName}>{currentImage.file_name}</Text>
            {currentImage.notes && (
              <Text style={styles.imageNotes}>{currentImage.notes}</Text>
            )}
          </SafeAreaView>
        )}

        {/* Thumbnail strip */}
        {images.length > 1 && (
          <View style={styles.thumbnailStrip}>
            <ScrollView horizontal showsHorizontalScrollIndicator={false}>
              {images.map((img, index) => (
                <TouchableOpacity
                  key={img.id || index}
                  onPress={() => setCurrentIndex(index)}
                  style={[
                    styles.stripThumbnail,
                    currentIndex === index && styles.stripThumbnailActive
                  ]}
                >
                  <Image
                    source={{ uri: img.file_url }}
                    style={styles.stripImage}
                  />
                </TouchableOpacity>
              ))}
            </ScrollView>
          </View>
        )}
      </View>
    </Modal>
  );
}

// Photo gallery grid
export function PhotoGallery({ images, columns = 3, onImagePress, emptyMessage }) {
  const [viewerVisible, setViewerVisible] = useState(false);
  const [selectedIndex, setSelectedIndex] = useState(0);

  const imageSize = (SCREEN_WIDTH - 32 - (columns - 1) * 8) / columns;

  const handleImagePress = (index) => {
    if (onImagePress) {
      onImagePress(images[index], index);
    } else {
      setSelectedIndex(index);
      setViewerVisible(true);
    }
  };

  if (!images || images.length === 0) {
    return (
      <View style={styles.emptyContainer}>
        <Ionicons name="images-outline" size={48} color="#ccc" />
        <Text style={styles.emptyText}>{emptyMessage || 'No photos'}</Text>
      </View>
    );
  }

  return (
    <View style={styles.galleryContainer}>
      <FlatList
        data={images}
        numColumns={columns}
        keyExtractor={(item, index) => item.id || `image_${index}`}
        renderItem={({ item, index }) => (
          <TouchableOpacity
            style={[styles.galleryThumbnail, { width: imageSize, height: imageSize }]}
            onPress={() => handleImagePress(index)}
          >
            <Image
              source={{ uri: item.file_url }}
              style={styles.galleryImage}
            />
          </TouchableOpacity>
        )}
        contentContainerStyle={styles.galleryContent}
        showsVerticalScrollIndicator={false}
      />

      <ImageViewer
        visible={viewerVisible}
        images={images}
        initialIndex={selectedIndex}
        onClose={() => setViewerVisible(false)}
      />
    </View>
  );
}

// Inline photo row (horizontal scrolling)
export function PhotoRow({ images, onViewAll, maxImages = 5, onImagePress }) {
  const [viewerVisible, setViewerVisible] = useState(false);
  const [selectedIndex, setSelectedIndex] = useState(0);

  const displayImages = images.slice(0, maxImages);
  const remainingCount = images.length - maxImages;

  const handleImagePress = (index) => {
    if (onImagePress) {
      onImagePress(images[index], index);
    } else {
      setSelectedIndex(index);
      setViewerVisible(true);
    }
  };

  if (!images || images.length === 0) {
    return null;
  }

  return (
    <View style={styles.photoRowContainer}>
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.photoRowContent}
      >
        {displayImages.map((image, index) => (
          <TouchableOpacity
            key={image.id || index}
            style={styles.photoRowThumbnail}
            onPress={() => handleImagePress(index)}
          >
            <Image
              source={{ uri: image.file_url }}
              style={styles.photoRowImage}
            />
          </TouchableOpacity>
        ))}

        {remainingCount > 0 && (
          <TouchableOpacity
            style={styles.photoRowMore}
            onPress={onViewAll}
          >
            <Text style={styles.photoRowMoreText}>+{remainingCount}</Text>
            <Text style={styles.photoRowMoreLabel}>more</Text>
          </TouchableOpacity>
        )}
      </ScrollView>

      <ImageViewer
        visible={viewerVisible}
        images={images}
        initialIndex={selectedIndex}
        onClose={() => setViewerVisible(false)}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  // Image viewer styles
  viewerContainer: {
    flex: 1,
    backgroundColor: '#000',
  },
  viewerHeader: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    zIndex: 10,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingTop: 8,
    backgroundColor: 'rgba(0,0,0,0.4)',
  },
  closeButton: {
    padding: 8,
  },
  viewerCounter: {
    fontSize: 16,
    fontWeight: '600',
    color: '#fff',
  },
  viewerActions: {
    flexDirection: 'row',
    gap: 16,
  },
  viewerAction: {
    padding: 8,
  },
  imageContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  fullImage: {
    width: SCREEN_WIDTH,
    height: SCREEN_HEIGHT * 0.7,
  },
  navButtonLeft: {
    position: 'absolute',
    left: 10,
    zIndex: 10,
    padding: 10,
    backgroundColor: 'rgba(0,0,0,0.3)',
    borderRadius: 25,
  },
  navButtonRight: {
    position: 'absolute',
    right: 10,
    zIndex: 10,
    padding: 10,
    backgroundColor: 'rgba(0,0,0,0.3)',
    borderRadius: 25,
  },
  viewerFooter: {
    position: 'absolute',
    bottom: 80,
    left: 0,
    right: 0,
    padding: 16,
    backgroundColor: 'rgba(0,0,0,0.4)',
  },
  imageName: {
    fontSize: 16,
    fontWeight: '600',
    color: '#fff',
    marginBottom: 4,
  },
  imageNotes: {
    fontSize: 14,
    color: '#ccc',
  },
  thumbnailStrip: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    paddingVertical: 10,
    paddingHorizontal: 16,
    backgroundColor: 'rgba(0,0,0,0.6)',
  },
  stripThumbnail: {
    width: 60,
    height: 60,
    borderRadius: 8,
    overflow: 'hidden',
    marginRight: 8,
    borderWidth: 2,
    borderColor: 'transparent',
  },
  stripThumbnailActive: {
    borderColor: '#007AFF',
  },
  stripImage: {
    width: '100%',
    height: '100%',
  },
  // Photo gallery styles
  galleryContainer: {
    flex: 1,
  },
  galleryContent: {
    padding: 16,
  },
  galleryThumbnail: {
    margin: 4,
    borderRadius: 10,
    overflow: 'hidden',
  },
  galleryImage: {
    width: '100%',
    height: '100%',
    resizeMode: 'cover',
  },
  emptyContainer: {
    alignItems: 'center',
    paddingVertical: 40,
  },
  emptyText: {
    fontSize: 16,
    color: '#666',
    marginTop: 12,
  },
  // Photo row styles
  photoRowContainer: {
    marginVertical: 8,
  },
  photoRowContent: {
    paddingHorizontal: 4,
  },
  photoRowThumbnail: {
    width: 80,
    height: 80,
    borderRadius: 10,
    overflow: 'hidden',
    marginHorizontal: 4,
  },
  photoRowImage: {
    width: '100%',
    height: '100%',
    resizeMode: 'cover',
  },
  photoRowMore: {
    width: 80,
    height: 80,
    borderRadius: 10,
    backgroundColor: '#e9ecef',
    justifyContent: 'center',
    alignItems: 'center',
    marginHorizontal: 4,
  },
  photoRowMoreText: {
    fontSize: 20,
    fontWeight: '700',
    color: '#666',
  },
  photoRowMoreLabel: {
    fontSize: 12,
    color: '#999',
  },
});
