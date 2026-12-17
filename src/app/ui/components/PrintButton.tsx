"use client";

export default function PrintButton() {
  const handlePrint = () => {
    window.print();
  };

  return (
    <button
      onClick={handlePrint}
      className="fixed bottom-6 right-6 bg-black text-white px-6 py-3 rounded-lg shadow-lg print:hidden"
    >
      Print Bill
    </button>
  );
}