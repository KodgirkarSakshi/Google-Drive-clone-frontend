// client/src/pages/MyDrive.jsx
import { useEffect, useState, useContext } from 'react';
import { useSearchParams, Link } from 'react-router-dom';
import api from '../utils/api';
import UploadZone from '../components/UploadZone';
import { ToastContext } from '../components/ToastContext';
import { FiFolder, FiFile, FiTrash2, FiRefreshCw, FiChevronRight } from 'react-icons/fi';

export default function MyDrive() {
  const [searchParams, setSearchParams] = useSearchParams();
  const currentFolder = searchParams.get('folder') || null;

  const [folders, setFolders] = useState([]);
  const [files, setFiles] = useState([]);
  const [loading, setLoading] = useState(false);

  const { showToast } = useContext(ToastContext);

  const load = async () => {
    try {
      setLoading(true);
      const { data } = await api.get('/folders', {
        params: { parentId: currentFolder ?? '' }, // server normalizes
      });
      setFolders(data.folders || []);
      setFiles(data.files || []);
    } catch (err) {
      console.error(err);
      showToast(err.response?.data?.message || 'Failed to load items', 'error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [currentFolder]);

  const openFolder = (id) => setSearchParams(id ? { folder: id } : {});

  const createFolder = async () => {
    const raw = prompt('Folder name');
    const name = (raw || '').trim();
    if (!name) return;
    try {
      const { data } = await api.post('/folders', { name, parentId: currentFolder });
      showToast('Folder created', 'success');
      setFolders((f) => [data, ...f]);
    } catch (err) {
      console.error(err);
      showToast(err.response?.data?.message || 'Failed to create folder', 'error');
    }
  };

  const softDeleteFile = async (id) => {
    try {
      await api.delete(`/files/${id}`);
      showToast('File moved to trash', 'success');
      setFiles((fs) => fs.filter((f) => f.id !== id));
    } catch (err) {
      console.error(err);
      showToast(err.response?.data?.message || 'Failed to delete file', 'error');
    }
  };

  const breadcrumbs = [{ id: null, name: 'My Drive' }];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2 text-sm text-gray-600">
          {breadcrumbs.map((b, i) => (
            <span key={i} className="flex items-center">
              <button className="hover:underline" onClick={() => openFolder(b.id)}>
                {b.name}
              </button>
              {i < breadcrumbs.length - 1 && <FiChevronRight className="mx-2" />}
            </span>
          ))}
        </div>

        <div className="flex items-center gap-3">
          <button className="px-3 py-2 rounded-lg bg-gray-100 hover:bg-gray-200" onClick={load}>
            <FiRefreshCw className="inline mr-2" />
            Refresh
          </button>
          <button className="px-3 py-2 rounded-lg bg-blue-600 text-white hover:bg-blue-700" onClick={createFolder}>
            + New Folder
          </button>
        </div>
      </div>

      {/* Upload */}
      <UploadZone folderId={currentFolder} onUploaded={load} showToast={showToast} />

      {/* Grid */}
      {loading ? (
        <div className="text-gray-600">Loading…</div>
      ) : (
        <>
          {/* Folders */}
          <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-4 gap-4 mt-4">
            {folders.map((f) => (
              <button
                key={f.id}
                onClick={() => openFolder(f.id)}
                className="p-4 rounded-xl bg-white shadow hover:shadow-md text-left"
              >
                <FiFolder className="inline mr-2" />
                {f.name}
              </button>
            ))}
          </div>

          {/* Files */}
          <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-4 gap-4 mt-6">
            {files.map((file) => (
              <div key={file.id} className="p-4 rounded-xl bg-white shadow hover:shadow-md">
                <div className="flex items-center justify-between">
                  <div className="truncate">
                    <FiFile className="inline mr-2" />
                    <span title={file.name}>{file.name}</span>
                  </div>
                  <button
                    className="p-2 rounded hover:bg-gray-100"
                    onClick={() => softDeleteFile(file.id)}
                    title="Move to trash"
                  >
                    <FiTrash2 />
                  </button>
                </div>
                <div className="mt-2 text-xs text-gray-500">
                  {(file.size_bytes / 1024).toFixed(1)} KB • {file.mime_type}
                </div>
                <div className="mt-3">
                  <Link
                    to={`/preview/${file.id}`}
                    className="text-blue-600 hover:underline text-sm"
                    onClick={async (e) => {
                      e.preventDefault();
                      try {
                        const { data } = await api.get(`/files/${file.id}/url`);
                        window.open(data.url, '_blank', 'noopener');
                      } catch (err) {
                        console.error(err);
                        showToast('Could not open file', 'error');
                      }
                    }}
                  >
                    Open
                  </Link>
                </div>
              </div>
            ))}
          </div>

          {!folders.length && !files.length && (
            <div className="text-gray-500 text-sm mt-8">This folder is empty.</div>
          )}
        </>
      )}
    </div>
  );
}
