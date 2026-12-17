'use client';

import { useState } from "react";
import { MessageCircle, X } from "lucide-react";

const MOCK_BUSINESSES = [
  { id: '96', name: 'Glamour Salon (Default)' },
  { id: '98', name: 'Urban Spa Retreat' },
  { id: '100', name: 'Modern Barbershop' },
  { id: 'custom', name: 'Custom ID...' }
];

export default function LeadChatBot() {
  const [isOpen, setIsOpen] = useState(false);
  const [formData, setFormData] = useState({
    name: "",
    contact: "",
    category: "",
    location: "",
  });

  const toggleChat = () => setIsOpen(!isOpen);

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>
  ) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    console.log("Lead Submitted:", formData);
    setIsOpen(false);
    setFormData({ name: "", contact: "", category: "", location: "" });
    alert("Thank you! Our team will contact you shortly.");
  };

  return (
    <>
      {/* Floating Button */}
      <button
        onClick={toggleChat}
        className="fixed bottom-6 right-6 z-50 bg-primary text-white rounded-full p-4 shadow-lg hover:bg-primaryDark transition-all"
        aria-label="Chat with QTick Assistant"
      >
        {isOpen ? <X size={22} /> : <MessageCircle size={22} />}
      </button>

      {/* Chat Box */}
      {isOpen && (
        <div className="fixed bottom-20 right-6 w-80 bg-white border border-gray-200 rounded-2xl shadow-2xl z-50 overflow-hidden animate-fadeIn">
          <div className="bg-primary text-white p-3 font-semibold text-center">
            💬 QTick Assistant
          </div>

          <div className="p-4">
            <p className="text-gray-700 text-sm mb-4">
              Hi there 👋! Let’s get your details so our team can reach out.
            </p>

            <form onSubmit={handleSubmit} className="flex flex-col gap-3">
              <input
                type="text"
                name="name"
                placeholder="Your Name"
                value={formData.name}
                onChange={handleChange}
                required
                className="border border-gray-300 rounded-lg p-2 text-sm"
              />
              <input
                type="text"
                name="contact"
                placeholder="Mobile / Email"
                value={formData.contact}
                onChange={handleChange}
                required
                className="border border-gray-300 rounded-lg p-2 text-sm"
              />
              <input
                type="text"
                name="category"
                placeholder="Service Category"
                value={formData.category}
                onChange={handleChange}
                className="border border-gray-300 rounded-lg p-2 text-sm"
              />
              <input
                type="text"
                name="location"
                placeholder="Your City / Area"
                value={formData.location}
                onChange={handleChange}
                className="border border-gray-300 rounded-lg p-2 text-sm"
              />

              <button
                type="submit"
                className="bg-primary text-white py-2 rounded-lg text-sm hover:bg-primaryDark transition"
              >
                Submit
              </button>
            </form>
          </div>
        </div>
      )}
    </>
  );
}
