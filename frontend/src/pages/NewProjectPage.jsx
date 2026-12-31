import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Sparkles, ShieldCheck, AlertCircle, RefreshCw, Lightbulb } from 'lucide-react';
import Layout from '../components/Layout.jsx';
import { analyseBrief } from '../api/client.js';

const EXAMPLE_REQUEST =
  'Build a modern e-commerce website quickly for our sweet shop with online payments and all important features.';

export default function NewProjectPage() {
  const navigate = useNavigate();
  const [projectName, setProjectName] = useState('');
  const [clientRequest, setClientRequest] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e) {
    e.preventDefault();
    setError('');

    if (!projectName.trim()) {
      setError('Please enter a project name.');
      return;
    }
    if (clientRequest.trim().length < 10) {
      setError('Please paste a more detailed client request (at least 10 characters).');
      return;
    }

    setLoading(true);
    try {
      const data = await analyseBrief({
        projectName: projectName.trim(),
        clientRequest: clientRequest.trim(),
      });
      navigate(`/briefs/${data.brief.id}`);
    } catch (err) {
      setError(err.message || 'Analysis failed. Please try again.');
    } finally {
      setLoading(false);
    }
  }

  return (
    <Layout
      title="Create New Project"
      subtitle="Paste a raw client request to extract requirements, risks, and priority questions"
    >
      <div className="max-w-3xl mx-auto space-y-5">
        <form onSubmit={handleSubmit} className="brand-card p-6 sm:p-8 space-y-6">
          <div>
            <span className="brand-eyebrow">Step 1</span>
            <h2 className="font-display text-xl font-bold text-[#0F1D40] mt-1">
              Analyse a Client Request
            </h2>
            <p className="text-sm text-slate-600 mt-1">
              Your original wording is preserved permanently. Mentioned items are checked against verbatim quotes so nothing is invented.
            </p>
          </div>

          <div>
            <label
              htmlFor="projectName"
              className="block text-sm font-semibold text-[#0F1D40] mb-2"
            >
              Project Name
            </label>
            <input
              id="projectName"
              type="text"
              value={projectName}
              onChange={(e) => setProjectName(e.target.value)}
              placeholder="e.g., Sweet Shop Online Store"
              maxLength={150}
              className="w-full px-4 py-2.5 rounded-xl border border-slate-200 bg-white text-sm text-[#0F1D40] focus:outline-none focus:ring-2 focus:ring-[#2563EB]/25 focus:border-[#2563EB]"
            />
          </div>

          <div>
            <div className="flex flex-wrap items-center justify-between gap-2 mb-2">
              <label
                htmlFor="clientRequest"
                className="block text-sm font-semibold text-[#0F1D40]"
              >
                Original Client Request
              </label>
              <button
                type="button"
                onClick={() => {
                  if (!projectName) setProjectName('Sweet Shop E-Commerce');
                  setClientRequest(EXAMPLE_REQUEST);
                }}
                className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#2563EB] hover:text-[#1D4ED8] bg-[#EEF2FF] px-2.5 py-1 rounded-lg cursor-pointer transition-colors"
              >
                <Lightbulb className="w-3.5 h-3.5" />
                Load Sweet Shop Example
              </button>
            </div>
            <textarea
              id="clientRequest"
              rows={8}
              value={clientRequest}
              onChange={(e) => setClientRequest(e.target.value)}
              placeholder="Paste the client's WhatsApp message, email, or meeting notes here..."
              className="w-full px-4 py-3 rounded-xl border border-slate-200 bg-slate-50/50 focus:bg-white text-sm leading-relaxed text-[#0F1D40] focus:outline-none focus:ring-2 focus:ring-[#2563EB]/25 focus:border-[#2563EB] resize-y"
            />
            <div className="mt-2.5 flex items-center gap-2 text-xs text-slate-500">
              <ShieldCheck className="w-4 h-4 text-[#06B6D4] shrink-0" />
              Email addresses and phone numbers are masked automatically before sending text to Gemini.
            </div>
          </div>

          {error && (
            <div className="flex items-start gap-2.5 bg-rose-50 border border-rose-200 text-rose-800 rounded-xl px-4 py-3 text-sm">
              <AlertCircle className="w-4 h-4 mt-0.5 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          <div className="flex items-center justify-end gap-3 pt-2 border-t border-slate-100">
            <button
              type="button"
              onClick={() => navigate('/dashboard')}
              className="px-4 py-2.5 rounded-xl text-sm font-medium text-slate-600 hover:bg-slate-100 cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={loading}
              className="brand-btn-primary inline-flex items-center gap-2 px-6 py-2.5 rounded-xl text-sm font-semibold cursor-pointer"
            >
              {loading ? (
                <>
                  <RefreshCw className="w-4 h-4 animate-spin" />
                  Analysing Request...
                </>
              ) : (
                <>
                  <Sparkles className="w-4 h-4" />
                  Analyse Request
                </>
              )}
            </button>
          </div>
        </form>
      </div>
    </Layout>
  );
}
