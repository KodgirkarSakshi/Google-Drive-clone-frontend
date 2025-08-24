// client/src/components/UploadZone.jsx
import React, { useState } from 'react';
import axios from 'axios';
import supabase from '../utils/supabaseClient';

const API_BASE = import.meta.env.VITE_API_URL || 'http://localhost:5000';

const UploadZone = () => {
  const [file, setFile] = useState(null);
  const [message, setMessage] = useState('');

  const upload = async () => {
    if (!file) {
      setMessage('❌ Please pick a file first');
      return;
    }

    try {
      const {
        data: { session },
        error: sessionError,
      } = await supabase.auth.getSession();
      if (sessionError || !session) {
        setMessage('❌ Not logged in');
        return;
      }

      const formData = new FormData();
      formData.append('file', file);
      // Optional: formData.append('folderId', currentFolderId ?? '');

      const res = await axios.post(`${API_BASE}/files/upload`, formData, {
        headers: {
          'Content-Type': 'multipart/form-data',
          Authorization: `Bearer ${session.access_token}`,
        },
        withCredentials: false,
      });

      setMessage(`✅ Uploaded: ${res.data.file?.name || 'file'}`);
    } catch (err) {
      console.error('Upload error:', err);
      const apiMsg =
        err.response?.data?.error ||
        err.response?.data?.message ||
        err.message;
      setMessage(`❌ Upload failed: ${apiMsg}`);
    }
  };

  return (
    <div className="p-4 border rounded">
      <input type="file" onChange={(e) => setFile(e.target.files[0])} />
      <button onClick={upload} className="ml-2 px-4 py-2 bg-blue-500 text-white rounded">
        Upload
      </button>
      {message && <p className="mt-2">{message}</p>}
    </div>
  );
};

export default UploadZone;
