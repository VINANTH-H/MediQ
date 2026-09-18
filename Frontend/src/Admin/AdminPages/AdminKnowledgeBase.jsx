import { useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { fetchKbRules, addKbRule, deleteKbRule } from "../../Slices/adminSlice";

const AdminKnowledgeBase = () => {
  const dispatch = useDispatch();
  const { kbRules, loading, error } = useSelector((state) => state.admin);

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [formData, setFormData] = useState({
    title: "",
    category: "",
    content: "",
    keywords: "",
  });

  useEffect(() => {
    dispatch(fetchKbRules());
  }, [dispatch]);

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    // Split keywords by comma and trim
    const keywordsArray = formData.keywords
      .split(",")
      .map((k) => k.trim())
      .filter((k) => k !== "");

    const ruleData = {
      ...formData,
      keywords: keywordsArray,
    };

    const result = await dispatch(addKbRule(ruleData));
    if (!result.error) {
      setIsModalOpen(false);
      setFormData({ title: "", category: "", content: "", keywords: "" });
    }
  };

  const handleDelete = (id) => {
    if (window.confirm("Are you sure you want to delete this knowledge base rule?")) {
      dispatch(deleteKbRule(id));
    }
  };

  return (
    <div className="max-w-6xl mx-auto px-6 py-8 space-y-8">
      {/* Header Area */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold text-gray-900">
            RAG Knowledge Base & Grounding Rules
          </h1>
          <p className="mt-1 text-sm text-gray-500">
            Manage symptom-to-specialty vectors and clinical scopes used to guide intelligent patient triage.
          </p>
        </div>
        <button
          onClick={() => setIsModalOpen(true)}
          className="bg-violet-700 hover:bg-violet-800 text-white px-5 py-2.5 rounded-xl font-semibold text-sm shadow-xs transition flex items-center justify-center gap-2 self-start sm:self-auto"
        >
          <span className="text-base leading-none">+</span> Add Knowledge Rule
        </button>
      </div>

      {/* Error Message */}
      {error && (
        <div className="bg-red-50 text-red-600 p-4 rounded-xl border border-red-200 text-sm">
          {error.error || error.message || "An error occurred"}
        </div>
      )}

      {/* Main Table Card */}
      <div className="bg-white rounded-2xl border border-gray-200 shadow-xs overflow-hidden">
        {/* Table Header */}
        <div className="px-6 py-4 border-b border-gray-100 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <h2 className="text-base font-bold text-gray-900">Grounding Rule Vectors</h2>
            <span className="bg-violet-50 text-violet-700 border border-violet-100 text-xs font-bold px-2.5 py-0.5 rounded-full">
              {kbRules.length} Active Rules
            </span>
          </div>
        </div>

        {loading && kbRules.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-16">
            <div className="w-10 h-10 border-4 border-violet-100 border-t-violet-700 rounded-full animate-spin mb-4"></div>
            <p className="text-gray-500 font-medium text-sm">Loading knowledge base rules...</p>
          </div>
        ) : kbRules.length === 0 ? (
          <div className="text-center py-16 px-4">
            <div className="w-12 h-12 rounded-full bg-gray-100 text-gray-400 flex items-center justify-center mx-auto mb-3 text-xl">
              🧠
            </div>
            <h3 className="text-sm font-bold text-gray-900">No knowledge rules defined</h3>
            <p className="text-xs text-gray-500 mt-1 max-w-sm mx-auto">
              Add your first RAG vector rule to steer Gemini towards the right medical specialties.
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-gray-50/70 border-b border-gray-100 text-[11px] font-bold text-gray-400 uppercase tracking-wider">
                  <th className="py-3.5 px-6 w-1/5">Rule Title</th>
                  <th className="py-3.5 px-6 w-1/6">Mapped Specialty</th>
                  <th className="py-3.5 px-6 w-1/3">Clinical Scope</th>
                  <th className="py-3.5 px-6 w-1/4">Vector Keywords</th>
                  <th className="py-3.5 px-6 text-right w-24">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {kbRules.map((rule) => (
                  <tr key={rule._id} className="hover:bg-gray-50/50 transition">
                    <td className="py-4 px-6 font-semibold text-gray-900 text-sm">{rule.title}</td>
                    <td className="py-4 px-6">
                      <span className="inline-flex items-center px-2.5 py-1 rounded-full text-xs font-semibold bg-violet-50 text-violet-700 border border-violet-100">
                        {rule.category}
                      </span>
                    </td>
                    <td className="py-4 px-6 text-sm text-gray-600">{rule.content}</td>
                    <td className="py-4 px-6">
                      <div className="flex flex-wrap gap-1.5">
                        {rule.keywords?.map((kw, idx) => (
                          <span
                            key={idx}
                            className="font-mono text-[11px] text-gray-600 bg-gray-50 border border-gray-200 px-2 py-0.5 rounded-md"
                          >
                            {kw}
                          </span>
                        ))}
                      </div>
                    </td>
                    <td className="py-4 px-6 text-right">
                      <button
                        onClick={() => handleDelete(rule._id)}
                        className="text-red-600 bg-red-50 hover:bg-red-100 hover:text-red-700 px-3.5 py-1.5 rounded-lg text-xs font-semibold transition"
                      >
                        Delete
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Modal overlay */}
      {isModalOpen && (
        <div className="fixed inset-0 bg-black/40 backdrop-blur-xs flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl shadow-xl border border-gray-100 w-full max-w-lg overflow-hidden animate-in fade-in zoom-in-95 duration-200">
            <div className="p-6 sm:p-8">
              <div className="flex justify-between items-center mb-6">
                <div>
                  <h2 className="text-xl font-bold text-gray-900">
                    Add Knowledge Base Rule
                  </h2>
                  <p className="text-xs text-gray-500 mt-0.5">
                    Define medical keywords to route AI assistant responses to appropriate doctors.
                  </p>
                </div>
                <button
                  onClick={() => setIsModalOpen(false)}
                  className="w-8 h-8 rounded-lg text-gray-400 hover:text-gray-600 hover:bg-gray-100 flex items-center justify-center transition"
                >
                  ✕
                </button>
              </div>

              <form onSubmit={handleSubmit} className="flex flex-col gap-4">
                <div>
                  <label className="block text-xs font-bold text-gray-600 uppercase tracking-wider mb-1.5">
                    Rule Title
                  </label>
                  <input
                    type="text"
                    name="title"
                    placeholder="e.g. Pulmonology Triage Rule"
                    value={formData.title}
                    onChange={handleChange}
                    required
                    className="w-full px-4 py-2.5 border border-gray-200 rounded-xl bg-gray-50/50 focus:bg-white focus:ring-2 focus:ring-violet-600 focus:border-violet-600 outline-none transition text-sm text-gray-900 placeholder-gray-400"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-gray-600 uppercase tracking-wider mb-1.5">
                    Mapped Specialty
                  </label>
                  <input
                    type="text"
                    name="category"
                    placeholder="e.g. General Physician / Cardiologist"
                    value={formData.category}
                    onChange={handleChange}
                    required
                    className="w-full px-4 py-2.5 border border-gray-200 rounded-xl bg-gray-50/50 focus:bg-white focus:ring-2 focus:ring-violet-600 focus:border-violet-600 outline-none transition text-sm text-gray-900 placeholder-gray-400"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-gray-600 uppercase tracking-wider mb-1.5">
                    Clinical Scope / Description
                  </label>
                  <input
                    type="text"
                    name="content"
                    placeholder="e.g. Lungs, Asthma, Shortness of breath, Cough"
                    value={formData.content}
                    onChange={handleChange}
                    required
                    className="w-full px-4 py-2.5 border border-gray-200 rounded-xl bg-gray-50/50 focus:bg-white focus:ring-2 focus:ring-violet-600 focus:border-violet-600 outline-none transition text-sm text-gray-900 placeholder-gray-400"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-gray-600 uppercase tracking-wider mb-1.5">
                    Vector Keywords (Comma separated)
                  </label>
                  <input
                    type="text"
                    name="keywords"
                    placeholder="asthma, wheezing, breathless, chest tightness"
                    value={formData.keywords}
                    onChange={handleChange}
                    required
                    className="w-full px-4 py-2.5 border border-gray-200 rounded-xl bg-gray-50/50 focus:bg-white focus:ring-2 focus:ring-violet-600 focus:border-violet-600 outline-none transition text-sm text-gray-900 placeholder-gray-400"
                  />
                </div>

                <div className="flex gap-3 pt-2">
                  <button
                    type="button"
                    onClick={() => setIsModalOpen(false)}
                    className="flex-1 py-3 border border-gray-200 rounded-xl font-bold text-sm text-gray-600 hover:bg-gray-50 transition"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={loading}
                    className="flex-1 bg-violet-700 hover:bg-violet-800 text-white py-3 rounded-xl font-bold text-sm shadow-xs transition disabled:opacity-70 flex justify-center items-center"
                  >
                    {loading ? "Saving Rule..." : "Commit Rule"}
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default AdminKnowledgeBase;

