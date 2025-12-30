import { useState, useRef, useCallback } from 'react';
import { Alert } from 'react-native';
import * as ImagePicker from 'expo-image-picker';
import { supabase } from '../lib/supabase';
import { withNetworkCheck } from '../utils/networkStatus';

export function useSupplierUpdate() {
  const [uploading, setUploading] = useState(false);
  const [updating, setUpdating] = useState(false);

  // Refs to prevent race conditions
  const uploadInProgress = useRef(false);
  const updateInProgress = useRef(false);
  const abortController = useRef(null);

  // Update supplier rating with transaction-like behavior
  const updateRating = useCallback(async (supplierId, rating, notes = '') => {
    // Prevent concurrent updates
    if (updateInProgress.current) {
      Alert.alert('Please Wait', 'An update is already in progress');
      return { success: false, error: 'Update in progress' };
    }

    // Validate inputs
    if (!supplierId) {
      return { success: false, error: 'Supplier ID is required' };
    }
    if (typeof rating !== 'number' || rating < 0 || rating > 5) {
      return { success: false, error: 'Rating must be a number between 0 and 5' };
    }

    updateInProgress.current = true;
    setUpdating(true);

    try {
      const result = await withNetworkCheck(async () => {
        // Start with supplier update
        const { data: supplierData, error: supplierError } = await supabase
          .from('suppliers')
          .update({
            owner_rating: rating,
            owner_rating_notes: notes.trim(),
            owner_rating_date: new Date().toISOString(),
          })
          .eq('id', supplierId)
          .select()
          .single();

        if (supplierError) {
          throw new Error(`Failed to update supplier: ${supplierError.message}`);
        }

        // Add to rating history
        const { error: historyError } = await supabase
          .from('supplier_rating_history')
          .insert([
            {
              supplier_id: supplierId,
              rating_type: 'owner',
              rating: rating,
              notes: notes.trim(),
              created_at: new Date().toISOString(),
            },
          ]);

        // Log history error but don't fail the whole operation
        if (historyError) {
          console.warn('Failed to add rating history:', historyError);
          // Could implement retry logic here
        }

        return { success: true, data: supplierData };
      });

      if (result.isOffline) {
        return { success: false, error: 'No internet connection' };
      }

      return result;
    } catch (error) {
      console.error('Error updating rating:', error);
      Alert.alert('Error', error.message || 'Failed to update rating');
      return { success: false, error };
    } finally {
      updateInProgress.current = false;
      setUpdating(false);
    }
  }, []);

  // Upload logo image with race condition prevention
  const uploadLogo = useCallback(async (supplierId) => {
    // Prevent concurrent uploads
    if (uploadInProgress.current) {
      Alert.alert('Please Wait', 'An upload is already in progress');
      return { success: false, error: 'Upload in progress' };
    }

    if (!supplierId) {
      return { success: false, error: 'Supplier ID is required' };
    }

    try {
      // Request permission
      const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
      if (status !== 'granted') {
        Alert.alert(
          'Permission Required',
          'Please grant camera roll permissions to upload a logo'
        );
        return { success: false, error: 'Permission denied' };
      }

      // Pick image
      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ImagePicker.MediaTypeOptions.Images,
        allowsEditing: true,
        aspect: [1, 1],
        quality: 0.8,
      });

      if (result.canceled) {
        return { success: false, cancelled: true };
      }

      // Mark upload as in progress after user selects image
      uploadInProgress.current = true;
      setUploading(true);

      // Create abort controller for this upload
      abortController.current = new AbortController();

      const uploadResult = await withNetworkCheck(async () => {
        const image = result.assets[0];

        // Validate image
        if (!image.uri) {
          throw new Error('Invalid image selected');
        }

        const fileExt = image.uri.split('.').pop()?.toLowerCase() || 'jpg';
        const validExtensions = ['jpg', 'jpeg', 'png', 'gif', 'webp'];
        if (!validExtensions.includes(fileExt)) {
          throw new Error('Invalid image format. Please use JPG, PNG, GIF, or WebP');
        }

        const fileName = `${supplierId}_${Date.now()}.${fileExt}`;
        const filePath = `supplier-logos/${fileName}`;

        // Convert to blob for upload
        const response = await fetch(image.uri);
        if (!response.ok) {
          throw new Error('Failed to read image file');
        }
        const blob = await response.blob();

        // Validate file size (max 5MB)
        if (blob.size > 5 * 1024 * 1024) {
          throw new Error('Image is too large. Maximum size is 5MB');
        }

        // Upload to Supabase Storage
        const { error: uploadError } = await supabase.storage
          .from('supplier-assets')
          .upload(filePath, blob, {
            contentType: image.type || `image/${fileExt}`,
            upsert: true, // Allow overwriting
          });

        if (uploadError) {
          throw new Error(`Upload failed: ${uploadError.message}`);
        }

        // Get public URL
        const { data: urlData } = supabase.storage
          .from('supplier-assets')
          .getPublicUrl(filePath);

        if (!urlData?.publicUrl) {
          throw new Error('Failed to get public URL for uploaded image');
        }

        // Update supplier record
        const { error: updateError } = await supabase
          .from('suppliers')
          .update({ logo_url: urlData.publicUrl })
          .eq('id', supplierId);

        if (updateError) {
          // Try to delete the uploaded file since update failed
          await supabase.storage.from('supplier-assets').remove([filePath]);
          throw new Error(`Failed to update supplier: ${updateError.message}`);
        }

        return { success: true, url: urlData.publicUrl };
      });

      if (uploadResult.isOffline) {
        return { success: false, error: 'No internet connection' };
      }

      return uploadResult;
    } catch (error) {
      console.error('Error uploading logo:', error);
      Alert.alert('Error', error.message || 'Failed to upload logo');
      return { success: false, error };
    } finally {
      uploadInProgress.current = false;
      abortController.current = null;
      setUploading(false);
    }
  }, []);

  // Cancel ongoing upload
  const cancelUpload = useCallback(() => {
    if (abortController.current) {
      abortController.current.abort();
      uploadInProgress.current = false;
      setUploading(false);
    }
  }, []);

  // Update verified status
  const toggleVerified = useCallback(async (supplierId, currentStatus) => {
    if (updateInProgress.current) {
      return { success: false, error: 'Update in progress' };
    }

    if (!supplierId) {
      return { success: false, error: 'Supplier ID is required' };
    }

    updateInProgress.current = true;
    setUpdating(true);

    try {
      const result = await withNetworkCheck(async () => {
        const { error } = await supabase
          .from('suppliers')
          .update({ verified: !currentStatus })
          .eq('id', supplierId);

        if (error) {
          throw new Error(`Failed to update: ${error.message}`);
        }

        return { success: true };
      });

      if (result.isOffline) {
        return { success: false, error: 'No internet connection' };
      }

      return result;
    } catch (error) {
      console.error('Error toggling verified:', error);
      Alert.alert('Error', error.message || 'Failed to update verified status');
      return { success: false, error };
    } finally {
      updateInProgress.current = false;
      setUpdating(false);
    }
  }, []);

  // Update featured status
  const toggleFeatured = useCallback(async (supplierId, currentStatus) => {
    if (updateInProgress.current) {
      return { success: false, error: 'Update in progress' };
    }

    if (!supplierId) {
      return { success: false, error: 'Supplier ID is required' };
    }

    updateInProgress.current = true;
    setUpdating(true);

    try {
      const result = await withNetworkCheck(async () => {
        const { error } = await supabase
          .from('suppliers')
          .update({ featured: !currentStatus })
          .eq('id', supplierId);

        if (error) {
          throw new Error(`Failed to update: ${error.message}`);
        }

        return { success: true };
      });

      if (result.isOffline) {
        return { success: false, error: 'No internet connection' };
      }

      return result;
    } catch (error) {
      console.error('Error toggling featured:', error);
      Alert.alert('Error', error.message || 'Failed to update featured status');
      return { success: false, error };
    } finally {
      updateInProgress.current = false;
      setUpdating(false);
    }
  }, []);

  return {
    uploading,
    updating,
    updateRating,
    uploadLogo,
    cancelUpload,
    toggleVerified,
    toggleFeatured,
  };
}
