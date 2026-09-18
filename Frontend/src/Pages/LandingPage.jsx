import { useSelector } from "react-redux";
import { useNavigate } from "react-router-dom";

const LandingPage = () => {
  const navigate = useNavigate();
  const { isAuthenticated, role } = useSelector((state) => state.auth);

  const handleFindDoctor = () => {
    if (isAuthenticated) {
      if (role === "doctor") {
        navigate("/doctor/dashboard");
      } else {
        navigate("/user/chat");
      }
    } else {
      navigate("/login");
    }
  };

  return (
    <div className="min-h-screen bg-white dark:bg-gray-950 text-gray-900 dark:text-white font-sans transition-colors">

      {/* Navbar */}
      <nav className="flex items-center justify-between px-8 py-4 bg-white dark:bg-gray-900 border-b border-gray-200 dark:border-gray-800 sticky top-0 z-50">
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-lg bg-violet-700 flex items-center justify-center text-white font-bold text-sm shadow-sm">
            ♥
          </div>
          <span className="text-xl font-bold text-gray-900 dark:text-white">
            Medi<span className="text-violet-600 dark:text-violet-400">Q</span>
          </span>
        </div>
        <div className="flex items-center gap-3">
          <button
            onClick={() => navigate("/login")}
            className="px-5 py-2 text-gray-700 dark:text-gray-300 font-medium hover:text-violet-700 dark:hover:text-violet-400 transition-colors cursor-pointer"
          >
            Login
          </button>
          <button
            onClick={() => navigate("/signup")}
            className="px-5 py-2 bg-violet-700 hover:bg-violet-800 dark:bg-violet-600 dark:hover:bg-violet-700 text-white rounded-lg font-semibold transition-colors shadow-sm cursor-pointer"
          >
            Sign Up
          </button>
        </div>
      </nav>

      {/* Hero Section */}
      <section className="px-8 py-24 text-center bg-gray-50 dark:bg-gray-900/40">
        <p className="mb-4 text-violet-700 dark:text-violet-400 font-semibold text-sm uppercase tracking-widest">
          Your Health, Our Priority
        </p>
        <h1 className="text-5xl font-bold leading-tight max-w-3xl mx-auto text-gray-900 dark:text-white">
          Expert Medical Care,<br />Anytime You Need It.
        </h1>
        <p className="mt-6 text-lg text-gray-500 dark:text-gray-400 max-w-2xl mx-auto leading-relaxed">
          Find trusted doctors, get personalized AI recommendations, and book
          appointments easily — all in one place.
        </p>
        <button
          onClick={handleFindDoctor}
          className="mt-10 px-8 py-3.5 bg-violet-700 hover:bg-violet-800 dark:bg-violet-600 dark:hover:bg-violet-700 text-white rounded-lg font-semibold transition-colors shadow-md text-base cursor-pointer"
        >
          {isAuthenticated && role === "doctor" ? "Go to Dashboard" : "Book an Appointment"}
        </button>
      </section>

      {/* Why MediQ */}
      <section className="px-8 py-20 bg-white dark:bg-gray-950">
        <div className="max-w-6xl mx-auto">
          <h2 className="text-3xl font-bold text-center text-gray-900 dark:text-white">
            Why Medi<span className="text-violet-600 dark:text-violet-400">Q</span>?
          </h2>
          <p className="text-center text-gray-500 dark:text-gray-400 mt-3 text-base">
            Everything you need to make healthcare simpler.
          </p>
          <div className="grid md:grid-cols-4 gap-6 mt-12">
            {[
              { icon: "👨‍⚕️", title: "Find Doctors", desc: "Discover doctors based on specialization and your needs." },
              { icon: "📅", title: "Easy Booking", desc: "Choose an available slot and book your appointment easily." },
              { icon: "💬", title: "Smart Consultation", desc: "Get AI-powered doctor recommendations through our chat." },
              { icon: "🔒", title: "Secure", desc: "Your account and appointment information are always protected." },
            ].map(({ icon, title, desc }) => (
              <div key={title} className="bg-white dark:bg-gray-900 p-6 rounded-xl border border-gray-200 dark:border-gray-800 hover:shadow-md transition-shadow">
                <div className="text-3xl mb-4">{icon}</div>
                <h3 className="font-bold text-gray-900 dark:text-white text-lg">{title}</h3>
                <p className="mt-2 text-gray-500 dark:text-gray-400 text-sm leading-relaxed">{desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* How It Works */}
      <section className="px-8 py-20 bg-gray-50 dark:bg-gray-900/40">
        <div className="max-w-5xl mx-auto">
          <h2 className="text-3xl font-bold text-center text-gray-900 dark:text-white">
            How It Works
          </h2>
          <div className="grid md:grid-cols-3 gap-8 mt-12 text-center">
            {[
              { step: "1", title: "Find a Doctor", desc: "Tell us what kind of doctor you are looking for." },
              { step: "2", title: "Choose a Slot", desc: "Select a convenient date and available time slot." },
              { step: "3", title: "Book Appointment", desc: "Confirm your appointment and you're all set." },
            ].map(({ step, title, desc }) => (
              <div key={step}>
                <div className="w-12 h-12 mx-auto rounded-full bg-violet-700 flex items-center justify-center font-bold text-lg text-white shadow-md">
                  {step}
                </div>
                <h3 className="mt-5 font-bold text-gray-900 dark:text-white text-lg">{title}</h3>
                <p className="mt-2 text-gray-500 dark:text-gray-400 text-sm leading-relaxed">{desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Doctor CTA */}
      <section className="px-8 py-20 bg-violet-700 dark:bg-violet-900 text-center">
        <h2 className="text-3xl font-bold text-white">Are you a Doctor?</h2>
        <p className="mt-3 text-violet-200 text-base">
          Join Medi<span className="font-extrabold text-white">Q</span> and connect with patients who need your expertise.
        </p>
        <button
          onClick={() => navigate("/doctor/signup")}
          className="mt-8 px-7 py-3.5 bg-white text-violet-700 rounded-lg font-bold hover:bg-gray-100 transition-colors shadow-md cursor-pointer"
        >
          Join as a Doctor
        </button>
      </section>

      {/* Footer */}
      <footer className="px-8 py-8 border-t border-gray-200 dark:border-gray-800 text-center bg-white dark:bg-gray-950">
        <p className="text-gray-500 dark:text-gray-400 text-sm">© 2026 Medi<span className="text-violet-600 dark:text-violet-400 font-bold">Q</span>. All rights reserved.</p>
      </footer>

    </div>
  );
};

export default LandingPage;
