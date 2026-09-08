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
    <div className="min-h-screen bg-white text-gray-900">
      
      {/* Navbar */}
      <nav className="flex items-center justify-between px-8 py-5 border-b">
        {" "}
        <h1 className="text-2xl font-bold text-blue-600"> Book-My-Doc </h1>
        <div className="flex items-center gap-4">
          
          <button
            onClick={() => navigate("/login")}
            className="px-5 py-2 text-gray-700 hover:text-blue-600"
          >
            
            Login
          </button>
          <button
            onClick={() => navigate("/signup")}
            className="px-5 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
          >
            
            Sign Up
          </button>
        </div>
      </nav>
      {/* Hero Section */}
      <section className="px-8 py-20 text-center">
        
        <p className="mb-4 text-blue-600 font-semibold">
          
          Your Health, Our Priority
        </p>
        <h2 className="text-5xl font-bold leading-tight max-w-3xl mx-auto">
        
          Your Health, <br /> Just a Click Away.
        </h2>
        <p className="mt-6 text-lg text-gray-600 max-w-2xl mx-auto">
        
          Find trusted doctors, get personalized recommendations, and book
          appointments easily with Book-My-Doc.
        </p>
        <button
          onClick={handleFindDoctor}
          className="mt-8 px-8 py-3 bg-blue-600 text-white rounded-lg font-semibold hover:bg-blue-700"
        >
          {isAuthenticated && role === "doctor" ? "Go to Dashboard" : "Find a Doctor"}
        </button>
      </section>{" "}
      {/* Why Book-My-Doc */}{" "}
      <section className="px-8 py-16 bg-gray-50">
        {" "}
        <div className="max-w-6xl mx-auto">
          {" "}
          <h3 className="text-3xl font-bold text-center">
            {" "}
            Why Book-My-Doc?{" "}
          </h3>{" "}
          <p className="text-center text-gray-600 mt-3">
            {" "}
            Everything you need to make healthcare simpler.{" "}
          </p>{" "}
          <div className="grid md:grid-cols-4 gap-6 mt-10">
            {" "}
            <div className="bg-white p-6 rounded-xl border">
              {" "}
              <div className="text-3xl mb-4">👨‍⚕️</div>{" "}
              <h4 className="font-bold text-lg"> Find Doctors </h4>{" "}
              <p className="mt-2 text-gray-600">
                {" "}
                Discover doctors based on specialization and your needs.{" "}
              </p>{" "}
            </div>{" "}
            <div className="bg-white p-6 rounded-xl border">
              {" "}
              <div className="text-3xl mb-4">📅</div>{" "}
              <h4 className="font-bold text-lg"> Easy Booking </h4>{" "}
              <p className="mt-2 text-gray-600">
                {" "}
                Choose an available slot and book your appointment easily.{" "}
              </p>{" "}
            </div>{" "}
            <div className="bg-white p-6 rounded-xl border">
              {" "}
              <div className="text-3xl mb-4">💬</div>{" "}
              <h4 className="font-bold text-lg"> Smart Consultation </h4>{" "}
              <p className="mt-2 text-gray-600">
                {" "}
                Get doctor recommendations through our consultation chat.{" "}
              </p>{" "}
            </div>{" "}
            <div className="bg-white p-6 rounded-xl border">
              {" "}
              <div className="text-3xl mb-4">🔒</div>{" "}
              <h4 className="font-bold text-lg"> Secure </h4>{" "}
              <p className="mt-2 text-gray-600">
                {" "}
                Your account and appointment information are protected.{" "}
              </p>{" "}
            </div>{" "}
          </div>{" "}
        </div>{" "}
      </section>{" "}
      {/* How It Works */}{" "}
      <section className="px-8 py-16">
        {" "}
        <div className="max-w-5xl mx-auto">
          {" "}
          <h3 className="text-3xl font-bold text-center">
            {" "}
            How It Works{" "}
          </h3>{" "}
          <div className="grid md:grid-cols-3 gap-8 mt-12 text-center">
            {" "}
            <div>
              {" "}
              <div className="w-12 h-12 mx-auto rounded-full bg-blue-600 text-white flex items-center justify-center font-bold">
                {" "}
                1{" "}
              </div>{" "}
              <h4 className="mt-4 font-bold text-lg"> Find a Doctor </h4>{" "}
              <p className="mt-2 text-gray-600">
                {" "}
                Tell us what kind of doctor you are looking for.{" "}
              </p>{" "}
            </div>{" "}
            <div>
              {" "}
              <div className="w-12 h-12 mx-auto rounded-full bg-blue-600 text-white flex items-center justify-center font-bold">
                {" "}
                2{" "}
              </div>{" "}
              <h4 className="mt-4 font-bold text-lg"> Choose a Slot </h4>{" "}
              <p className="mt-2 text-gray-600">
                {" "}
                Select a convenient date and available time slot.{" "}
              </p>{" "}
            </div>{" "}
            <div>
              {" "}
              <div className="w-12 h-12 mx-auto rounded-full bg-blue-600 text-white flex items-center justify-center font-bold">
                {" "}
                3{" "}
              </div>{" "}
              <h4 className="mt-4 font-bold text-lg">
                {" "}
                Book Appointment{" "}
              </h4>{" "}
              <p className="mt-2 text-gray-600">
                {" "}
                Confirm your appointment and you're all set.{" "}
              </p>{" "}
            </div>{" "}
          </div>{" "}
        </div>{" "}
      </section>{" "}
      {/* Doctor CTA */}{" "}
      <section className="px-8 py-16 bg-blue-50 text-center">
        {" "}
        <h3 className="text-3xl font-bold"> Are you a Doctor? </h3>{" "}
        <p className="mt-3 text-gray-600">
          {" "}
          Join Book-My-Doc and connect with patients.{" "}
        </p>{" "}
        <button
          onClick={() => navigate("/doctor/signup")}
          className="mt-6 px-7 py-3 bg-blue-600 text-white rounded-lg font-semibold hover:bg-blue-700"
        >
          {" "}
          Join as a Doctor{" "}
        </button>{" "}
      </section>{" "}
      {/* Footer */}{" "}
      <footer className="px-8 py-8 border-t text-center text-gray-500">
        {" "}
        <p> © 2026 Book-My-Doc. All rights reserved. </p>{" "}
      </footer>{" "}
    </div>
  );
};
export default LandingPage;
