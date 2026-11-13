import { useState } from "react";
import { assets } from "../../assets/assets";
import { toast } from "react-toastify";

function Contact() {
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    subject: "",
    message: "",
  });

  const handleSubmit = (e) => {
    e.preventDefault();
    toast.success("Thank you! Your message has been sent successfully.");
    setFormData({ name: "", email: "", subject: "", message: "" });
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-12">
      {/* Title */}
      <div className="text-center">
        <h1 className="text-2xl sm:text-4xl font-extrabold text-gray-900 tracking-tight">
          CONTACT <span className="text-gray-500 font-semibold">US</span>
        </h1>
        <div className="w-16 h-1 bg-blue-600 mx-auto mt-2 rounded"></div>
        <p className="text-sm text-gray-500 mt-2">
          We&apos;re here to help. Reach out with questions, feedback, or inquiries.
        </p>
      </div>

      {/* Main Content */}
      <div className="flex flex-col lg:flex-row items-center gap-10 lg:gap-14">
        {/* Contact Showcase Image */}
        <div className="w-full lg:w-1/2 max-w-md lg:max-w-none mx-auto rounded-2xl overflow-hidden border border-gray-200 shadow-sm">
          <img
            src={assets.contact_img}
            alt="Contact CloTheOnL Support"
            className="w-full h-auto object-cover"
          />
        </div>

        {/* Contact Info & Office Details */}
        <div className="w-full lg:w-1/2 space-y-6 text-gray-700">
          <div>
            <h2 className="text-xl font-bold text-gray-900 mb-2">Our Store Headquarters</h2>
            <p className="text-sm text-gray-600 leading-relaxed">
              CloTheOnL Fashion Avenue<br />
              54709 Willms Station, Suite 350<br />
              Washington, USA
            </p>
          </div>

          <div>
            <h3 className="text-sm font-semibold uppercase text-gray-900 tracking-wider mb-1">
              Customer Support
            </h3>
            <p className="text-sm text-gray-600">
              Tel: (415) 555-0132<br />
              Email: support@clotheonl.com
            </p>
          </div>

          <div className="border-t border-gray-200 pt-6">
            <h2 className="text-xl font-bold text-gray-900 mb-2">Careers at CloTheOnL</h2>
            <p className="text-sm text-gray-600 leading-relaxed mb-4">
              Learn more about our passionate teams, open engineering and designer positions, and workplace culture.
            </p>
            <button
              type="button"
              onClick={() => toast.info("No current openings. Check back soon!")}
              className="border border-gray-900 text-gray-900 hover:bg-gray-900 hover:text-white px-6 py-2.5 rounded-lg text-sm font-medium transition"
            >
              Explore Jobs
            </button>
          </div>
        </div>
      </div>

      {/* Quick Message Form */}
      <div className="bg-gray-50 border border-gray-200 rounded-2xl p-6 sm:p-10 max-w-2xl mx-auto shadow-sm">
        <h3 className="text-xl font-bold text-gray-900 mb-4 text-center">
          Send Us a Message
        </h3>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-gray-700 mb-1">Your Name</label>
              <input
                type="text"
                required
                value={formData.name}
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                className="w-full border border-gray-300 rounded-lg px-3.5 py-2 text-sm outline-none focus:border-blue-500 bg-white"
                placeholder="John Doe"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-gray-700 mb-1">Your Email</label>
              <input
                type="email"
                required
                value={formData.email}
                onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                className="w-full border border-gray-300 rounded-lg px-3.5 py-2 text-sm outline-none focus:border-blue-500 bg-white"
                placeholder="john@example.com"
              />
            </div>
          </div>
          <div>
            <label className="block text-xs font-semibold text-gray-700 mb-1">Subject</label>
            <input
              type="text"
              required
              value={formData.subject}
              onChange={(e) => setFormData({ ...formData, subject: e.target.value })}
              className="w-full border border-gray-300 rounded-lg px-3.5 py-2 text-sm outline-none focus:border-blue-500 bg-white"
              placeholder="Order Inquiry / Feedback"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-gray-700 mb-1">Message</label>
            <textarea
              rows={4}
              required
              value={formData.message}
              onChange={(e) => setFormData({ ...formData, message: e.target.value })}
              className="w-full border border-gray-300 rounded-lg px-3.5 py-2 text-sm outline-none focus:border-blue-500 bg-white"
              placeholder="Write your message here..."
            />
          </div>
          <button
            type="submit"
            className="w-full bg-blue-600 hover:bg-blue-700 text-white font-medium py-2.5 rounded-lg transition shadow"
          >
            Send Message
          </button>
        </form>
      </div>
    </div>
  );
}

export default Contact;
