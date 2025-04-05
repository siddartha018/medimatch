import { createClient } from '@/utils/supabase/client';

export async function uploadImage(file: File, folder: 'branded' | 'generic'): Promise<string> {
  const supabase = createClient();
  
  try {
    // Generate a unique filename
    const timestamp = Date.now();
    const fileExtension = file.name.split('.').pop();
    const fileName = `${timestamp}.${fileExtension}`;
    const filePath = `medicines/${folder}/${fileName}`;

    console.log('Uploading file:', {
      fileName,
      filePath,
      fileSize: file.size,
      fileType: file.type
    });

    // Upload the file
    const { data: uploadData, error: uploadError } = await supabase.storage
      .from('medicines')
      .upload(filePath, file, {
        cacheControl: '3600',
        upsert: false
      });

    if (uploadError) {
      console.error('Upload error details:', {
        error: uploadError,
        message: uploadError.message,
        name: uploadError.name
      });
      throw new Error(`Failed to upload image: ${uploadError.message}`);
    }

    console.log('Upload successful:', uploadData);

    // Get the public URL
    const { data: { publicUrl } } = supabase.storage
      .from('medicines')
      .getPublicUrl(filePath);

    console.log('Public URL generated:', publicUrl);
    return publicUrl;
  } catch (error) {
    console.error('Error in uploadImage:', error);
    throw error;
  }
} 