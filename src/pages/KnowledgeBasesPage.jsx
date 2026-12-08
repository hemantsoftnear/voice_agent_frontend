import { useEffect, useState } from 'react';
import { Trash2 } from 'lucide-react';
import { toast } from 'sonner';
import { del, get, postForm } from '../lib/api';
import {
  PageHeader,
  Panel,
  Button,
  TextField,
  SliderField,
  ToggleField,
  StatusBadge,
} from '../components/ui/FormControls';

export default function KnowledgeBasesPage() {
  const [rows, setRows] = useState([]);
  const [file, setFile] = useState(null);
  const [url, setUrl] = useState('');
  const [chunkSize, setChunkSize] = useState(512);
  const [similarityTopK, setSimilarityTopK] = useState(15);
  const [overlapping, setOverlapping] = useState(128);
  const [multilingual, setMultilingual] = useState(false);
  const [loading, setLoading] = useState(false);

  const load = async () => {
    const res = await get('/knowledge-bases');
    const list = res.data?.knowledgebases || res.data?.data || res.data || [];
    setRows(Array.isArray(list) ? list : []);
  };

  useEffect(() => {
    load().catch(() => {});
  }, []);

  const create = async () => {
    if (!file && !url) {
      toast.error('Upload a PDF or provide a URL');
      return;
    }
    setLoading(true);
    try {
      const fd = new FormData();
      if (file) fd.append('file', file);
      if (url) fd.append('url', url);
      fd.append('chunk_size', String(chunkSize));
      fd.append('similarity_top_k', String(similarityTopK));
      fd.append('overlapping', String(overlapping));
      if (multilingual) fd.append('language_support', 'multilingual');
      await postForm('/knowledge-bases', fd);
      toast.success('Knowledge base created');
      setFile(null);
      setUrl('');
      load();
    } finally {
      setLoading(false);
    }
  };

  const remove = async (ragId) => {
    if (!window.confirm('Delete this knowledge base?')) return;
    await del(`/knowledge-bases/${ragId}`);
    toast.success('Deleted');
    load();
  };

  return (
    <div>
      <PageHeader title="Knowledge bases" subtitle="Create, list, view, and delete Bolna RAG knowledge bases (PDF or URL)." />
      <div className="grid gap-6 lg:grid-cols-2">
        <Panel className="space-y-4">
          <h3 className="text-sm font-semibold text-white">Create knowledge base</h3>
          <label className="block space-y-1.5 text-sm">
            <span className="font-medium text-slate-200">PDF file (max 20 MB)</span>
            <input
              type="file"
              accept="application/pdf"
              className="block w-full text-sm text-slate-300 file:mr-3 file:rounded-lg file:border-0 file:bg-brand-500 file:px-3 file:py-2 file:text-white"
              onChange={(e) => setFile(e.target.files?.[0] || null)}
            />
          </label>
          <TextField label="Or ingest URL" value={url} onChange={(e) => setUrl(e.target.value)} placeholder="https://example.com/docs" />
          <SliderField label="Chunk size" min={256} max={2048} step={64} value={chunkSize} onChange={setChunkSize} />
          <SliderField label="Similarity top K" min={1} max={30} step={1} value={similarityTopK} onChange={setSimilarityTopK} />
          <SliderField label="Overlap" min={0} max={512} step={8} value={overlapping} onChange={setOverlapping} />
          <ToggleField
            label="Multilingual retrieval"
            hint="Cross-lingual support for 100+ languages"
            checked={multilingual}
            onChange={setMultilingual}
          />
          <Button onClick={create} disabled={loading}>
            {loading ? 'Uploading…' : 'Create knowledge base'}
          </Button>
        </Panel>
        <Panel>
          <h3 className="mb-3 text-sm font-semibold text-white">All knowledge bases</h3>
          {rows.length === 0 ? (
            <p className="text-sm text-[var(--color-muted)]">No knowledge bases yet.</p>
          ) : (
            <ul className="space-y-2">
              {rows.map((kb) => {
                const id = kb.rag_id || kb.id;
                return (
                  <li key={id} className="rounded-xl border border-[var(--color-panel-border)] bg-black/20 p-3 text-sm">
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <div className="font-medium text-white">{kb.file_name || kb.name || id}</div>
                        <div className="mt-1 font-mono text-xs text-slate-400">{id}</div>
                      </div>
                      <StatusBadge status={kb.status} />
                    </div>
                    <Button variant="danger" className="mt-2 !py-1.5 text-xs" onClick={() => remove(id)}>
                      <Trash2 size={14} /> Delete
                    </Button>
                  </li>
                );
              })}
            </ul>
          )}
        </Panel>
      </div>
    </div>
  );
}