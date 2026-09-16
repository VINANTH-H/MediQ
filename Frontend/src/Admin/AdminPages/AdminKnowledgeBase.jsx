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
    if (window.confirm("Are you sure you want to delete this rule?")) {
      dispatch(deleteKbRule(id));
    }
  };

  return (
    <div className="min-h-screen bg-[#f9f5f0] p-8 font-sans text-gray-800">
      {/* Header Area */}
      <div className="flex justify-between items-center mb-8">
        <div>
          <h1 className="text-4xl font-serif font-bold text-[#1a2b3c] tracking-tight">
            RAG Knowledge Base & Grounding Rules
          </h1>
          <p className="text-gray-500 mt-2 text-lg">
            Manage symptom-to-specialty vectors used to guide patient queries[cite: 1].
          </p>
        </div>
        <button
          onClick={() => setIsModalOpen(true)}
          className="bg-[#a55b41] hover:bg-[#8e4c35] text-white px-6 py-3 rounded-lg font-medium shadow-md transition flex items-center gap-2"
        >
          <span className="text-xl leading-none">+</span> Add Knowledge Rule
        </button>
      </div>

      {/* Error Message */}
      {error && (
        <div className="bg-red-100 text-red-600 p-4 rounded-lg mb-6 shadow-sm border border-red-200">
          {error.error || error.message || "An error occurred"}
        </div>
      )}

      {/* Main Table Card */}
      <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden p-6">
        {loading && kbRules.length === 0 ? (
          <p className="text-center py-10 text-gray-500 text-lg">Loading rules...</p>
        ) : kbRules.length === 0 ? (
          <p className="text-center py-10 text-gray-500 text-lg">No knowledge base rules found.</p>
        ) : (
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-gray-100 text-[#8e4c35] bg-[#faf8f6]">
                <th className="py-4 px-6 font-semibold w-1/5">Rule Title</th>
                <th className="py-4 px-6 font-semibold w-1/6">Mapped Specialty</th>
                <th className="py-4 px-6 font-semibold w-1/3">Clinical Scope</th>
                <th className="py-4 px-6 font-semibold w-1/4">Vector Tokens</th>
                <th className="py-4 px-6 font-semibold text-center w-24">Action</th>
              </tr>
            </thead>
            <tbody>
              {kbRules.map((rule) => (
                <tr key={rule._id} className="border-b border-gray-50 hover:bg-gray-50 transition">
                  <td className="py-5 px-6 font-semibold text-[#1a2b3c]">{rule.title}</td>
                  <td className="py-5 px-6">
                    <span className="text-[#a55b41] bg-[#f9ebe6] px-3 py-1 rounded-full text-sm font-medium">
                      {rule.category}
                    </span>
                  </td>
                  <td className="py-5 px-6 text-gray-600">{rule.content}</td>
                  <td className="py-5 px-6">
                    <p className="font-mono text-sm text-gray-500 bg-gray-50 p-2 rounded">
                      {rule.keywords?.join(", ")}
                    </p>
                  </td>
                  <td className="py-5 px-6 text-center">
                    <button
                      onClick={() => handleDelete(rule._id)}
                      className="text-red-500 bg-red-50 hover:bg-red-100 hover:text-red-600 px-4 py-1.5 rounded-full text-sm font-medium transition"
                    >
                      Delete
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      {/* Modal overlay */}
      {isModalOpen && (
        <div className="fixed inset-0 bg-black/40 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-3xl shadow-2xl w-full max-w-lg overflow-hidden animate-in fade-in zoom-in-95 duration-200">
            <div className="p-8">
              <div className="flex justify-between items-center mb-8">
                <h2 className="text-2xl font-serif font-bold text-[#1a2b3c]">
                  Add Knowledge Base Rule
                </h2>
                <button
                  onClick={() => setIsModalOpen(false)}
                  className="text-gray-400 hover:text-gray-600 transition"
                >
                  <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                  </svg>
                </button>
              </div>

              <form onSubmit={handleSubmit} className="flex flex-col gap-5">
                <input
                  type="text"
                  name="title"
                  placeholder="Rule Title (e.g. Pulmonology Rule)"
                  value={formData.title}
                  onChange={handleChange}
                  required
                  className="w-full px-5 py-4 border border-gray-200 rounded-xl bg-[#faf8f6] focus:bg-white focus:ring-2 focus:ring-[#a55b41] focus:border-transparent outline-none transition text-gray-700 placeholder-gray-400"
                />

                <input
                  type="text"
                  name="category"
                  placeholder="Mapped Specialty (e.g. Pulmonologist)"
                  value={formData.category}
                  onChange={handleChange}
                  required
                  className="w-full px-5 py-4 border border-gray-200 rounded-xl bg-[#faf8f6] focus:bg-white focus:ring-2 focus:ring-[#a55b41] focus:border-transparent outline-none transition text-gray-700 placeholder-gray-400"
                />

                <input
                  type="text"
                  name="content"
                  placeholder="Clinical Scope (e.g. Lungs, Asthma, Respiratory)"
                  value={formData.content}
                  onChange={handleChange}
                  required
                  className="w-full px-5 py-4 border border-gray-200 rounded-xl bg-[#faf8f6] focus:bg-white focus:ring-2 focus:ring-[#a55b41] focus:border-transparent outline-none transition text-gray-700 placeholder-gray-400"
                />

                <input
                  type="text"
                  name="keywords"
                  placeholder="Keywords (comma separated, e.g. asthma, breathing, wheezing)"
                  value={formData.keywords}
                  onChange={handleChange}
                  required
                  className="w-full px-5 py-4 border border-gray-200 rounded-xl bg-[#faf8f6] focus:bg-white focus:ring-2 focus:ring-[#a55b41] focus:border-transparent outline-none transition text-gray-700 placeholder-gray-400"
                />

                <button
                  type="submit"
                  disabled={loading}
                  className="w-full bg-[#a55b41] hover:bg-[#8e4c35] text-white py-4 rounded-xl font-bold text-lg shadow-lg mt-2 transition disabled:opacity-70 flex justify-center items-center"
                >
                  {loading ? (
                    <span className="flex items-center gap-2">
                      <svg className="animate-spin h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                        <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                        <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                      </svg>
                      Committing...
                    </span>
                  ) : (
                    "Commit Grounding Rule"
                  )}
                </button>
              </form>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default AdminKnowledgeBase;
