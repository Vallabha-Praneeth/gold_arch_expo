import { useState } from 'react';
import { Alert } from 'react-native';
import * as ImagePicker from 'expo-image-picker';
import { supabase } from '../lib/supabase';

export function useSupplierUpdate() {
  const [uploading, setUploading] = useState(false);
  const [updating, setUpdating] = useState(false);

  // Update supplier rating
  const updateRating = async (supplierId, rating, notes = '') => {
    try {
      setUpdating(true);

      // Update supplier table
      const { error: supplierError } = await supabase
        .from('suppliers')
        .update({
          owner_rating: rating,
          owner_rating_notes: notes,
          owner_rating_date: new Date().toISOString(),
        })
        .eq('id', supplierId);

      if (supplierError) throw supplierError;

      // Add to rating history
      const { error: historyError } = await supabase
        .from('supplier_rating_history')
        .insert([
          {
            supplier_id: supplierId,
            rating_type: 'owner',
            rating: rating,
            notes: notes,
          },
        ]);

      if (historyError) throw historyError;

      return { success: true };
    } catch (error) {
      console.error('Error updating rating:', error);
      Alert.alert('Error', 'Failed to update rating');
      return { success: false, error };
    } finally {
      setUpdating(false);
    }
  };

  // Upload logo image
  const uploadLogo = async (supplierId) => {
    try {
      // Request permission
      const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
      if (status !== 'granted') {
        Alert.alert(
          'Permission Required',
          'Please grant camera roll permissions to upload a logo'
        );
        return { success: false };
      }

      // Pick image
      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ImagePicker.MediaTypeOptions.Images,
        allowsEditing: true,
        aspect: [1, 1],
        quality: 0.8,
      });

      if (result.canceled) {
        return { success: false };
      }

      setUploading(true);

      const image = result.assets[0];
      const fileExt = image.uri.split('.').pop();
      const fileName = `${supplierId}_${Date.now()}.${fileExt}`;
      const filePath = `supplier-logos/${fileName}`;

      // Convert to blob for upload
      const response = await fetch(image.uri);
      const blob = await response.blob();

      // Upload to Supabase Storage
      const { error: uploadError } = await supabase.storage
        .from('supplier-assets')
        .upload(filePath, blob, {
          contentType: image.type || 'image/jpeg',
          upsert: false,
        });

      if (uploadError) throw uploadError;

      // Get public URL
      const { data: urlData } = supabase.storage
        .from('supplier-assets')
        .getPublicUrl(filePath);

      // Update supplier record
      const { error: updateError } = await supabase
        .from('suppliers')
        .update({ logo_url: urlData.publicUrl })
        .eq('id', supplierId);

      if (updateError) throw updateError;

      return { success: true, url: urlData.publicUrl };
    } catch (error) {
      console.error('Error uploading logo:', error);
      Alert.alert('Error', 'Failed to upload logo');
      return { success: false, error };
    } finally {
      setUploading(false);
    }
  };

  // Update verified status
  const toggleVerified = async (supplierId, currentStatus) => {
    try {
      setUpdating(true);

      const { error } = await supabase
        .from('suppliers')
        .update({ verified: !currentStatus })
        .eq('id', supplierId);

      if (error) throw error;

      return { success: true };
    } catch (error) {
      console.error('Error toggling verified:', error);
      Alert.alert('Error', 'Failed to update verified status');
      return { success: false, error };
    } finally {
      setUpdating(false);
    }
  };

  // Update featured status
  const toggleFeatured = async (supplierId, currentStatus) => {
    try {
      setUpdating(true);

      const { error } = await supabase
        .from('suppliers')
        .update({ featured: !currentStatus })
        .eq('id', supplierId);

      if (error) throw error;

      return { success: true };
    } catch (error) {
      console.error('Error toggling featured:', error);
      Alert.alert('Error', 'Failed to update featured status');
      return { success: false, error };
    } finally {
      setUpdating(false);
    }
  };

  return {
    uploading,
    updating,
    updateRating,
    uploadLogo,
    toggleVerified,
    toggleFeatured,
  };
}
