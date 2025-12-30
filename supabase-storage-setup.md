# Supabase Storage Setup for Supplier Logos

## Creating the Storage Bucket

1. Go to your Supabase project: https://supabase.com/dashboard/project/goldarch-suppliers
2. Navigate to **Storage** in the left sidebar
3. Click **New bucket**
4. Configure the bucket:
   - **Name:** `supplier-assets`
   - **Public:** ✅ Checked (images need to be publicly accessible)
   - **File size limit:** 5MB
   - **Allowed MIME types:** `image/jpeg`, `image/png`, `image/webp`

5. Click **Create bucket**

## Setting Up Storage Policies

After creating the bucket, set up these policies:

### 1. Allow Public Read Access

```sql
-- Allow anyone to read files in supplier-assets bucket
CREATE POLICY "Public read access"
ON storage.objects FOR SELECT
TO public
USING (bucket_id = 'supplier-assets');
```

### 2. Allow Authenticated Users to Upload

```sql
-- Allow authenticated users to upload files
CREATE POLICY "Authenticated users can upload"
ON storage.objects FOR INSERT
TO authenticated
WITH CHECK (bucket_id = 'supplier-assets');
```

### 3. Allow Users to Update Their Uploads

```sql
-- Allow authenticated users to update files
CREATE POLICY "Authenticated users can update"
ON storage.objects FOR UPDATE
TO authenticated
USING (bucket_id = 'supplier-assets');
```

### 4. Allow Users to Delete Their Uploads

```sql
-- Allow authenticated users to delete files
CREATE POLICY "Authenticated users can delete"
ON storage.objects FOR DELETE
TO authenticated
USING (bucket_id = 'supplier-assets');
```

## Alternative: One-Click Setup via Supabase Dashboard

1. Go to **Storage** > **supplier-assets** bucket
2. Click **Policies** tab
3. Click **New policy**
4. Select template: **Allow public read access**
5. Click **Review** then **Save policy**
6. Repeat for upload/update/delete policies

## Folder Structure

The app will automatically organize uploads in this structure:

```
supplier-assets/
└── supplier-logos/
    ├── {supplier-id}_1234567890.jpg
    ├── {supplier-id}_1234567891.png
    └── ...
```

## File Naming Convention

- Format: `{supplierId}_{timestamp}.{extension}`
- Example: `a1b2c3d4-e5f6-7890-abcd-ef1234567890_1701234567890.jpg`

## Testing Upload

After setup, test the upload feature:

1. Open the app
2. Navigate to any supplier detail page
3. Tap the camera icon placeholder
4. Select an image from your gallery
5. Wait for upload to complete
6. Logo should appear and refresh automatically

## Troubleshooting

### Upload Fails with "Permission Denied"

- Check that storage policies are created correctly
- Verify bucket is set to public
- Check user is authenticated (logged in)

### Image Doesn't Display

- Verify the public URL is correctly formatted
- Check browser console for CORS errors
- Ensure image was uploaded successfully in Storage dashboard

### File Size Too Large

- Maximum file size: 5MB
- Images are compressed to 80% quality automatically
- Consider further reducing image size in the picker settings

## Security Notes

- Public read access is safe for supplier logos (they're meant to be visible)
- Upload is restricted to authenticated users only
- Consider adding file size validation
- Consider adding virus scanning for production use
