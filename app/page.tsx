// import Image from "next/image";
// import Link from "next/link";

export default function Home() {
  return (
    <main className="min-h-screen bg-white">
      {/* Header */}
      {/* <header className="flex items-center justify-between px-6 py-4 bg-white shadow-sm">
        <div className="flex items-center">
          <h1 className="text-2xl font-bold text-blue-600">MediMatch</h1>
        </div>
        <div className="flex items-center space-x-4">
          <input
            type="text"
            placeholder="Search medicines..."
            className="px-4 py-2 border rounded-lg w-64"
          />
          <button className="px-4 py-2 text-white bg-blue-600 rounded-lg hover:bg-blue-700">
            Search
          </button>
          <Link href="/auth/login" className="px-4 py-2 text-blue-600 border border-blue-600 rounded-lg hover:bg-blue-50">
            Login / Signup
          </Link>
        </div>
      </header> */}

      {/* Hero Section */}
      <section className="px-6 py-8">
        <div className="max-w-7xl mx-auto">
          <div className="bg-green-500 rounded-2xl overflow-hidden">
            <div className="flex items-center justify-between p-8">
              <div className="text-white max-w-xl">
                <h2 className="text-4xl font-bold mb-4">Quality Medicines at Affordable Prices</h2>
                <p className="text-xl mb-6">Save up to 80% on all medicines with verified generic alternatives</p>
                <button className="px-6 py-3 bg-white text-green-600 rounded-lg font-semibold hover:bg-gray-100">
                  Upload Prescription
                </button>
              </div>
              <div className="relative w-1/2">
                <div className="grid grid-cols-3 gap-4">
                  {/* Medicine images will be displayed here */}
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Order Process Section */}
      <section className="px-6 py-12 bg-gray-50">
        <div className="max-w-7xl mx-auto">
          <div className="grid grid-cols-2 gap-8">
            {/* Upload Prescription Card */}
            <div className="bg-white p-6 rounded-xl shadow-sm">
              <div className="flex items-start space-x-4">
                <div className="flex-1">
                  <h3 className="text-xl font-semibold mb-4">Upload your prescription</h3>
                  <ul className="space-y-2">
                    <li className="flex items-center text-gray-600">
                      <span className="mr-2">✓</span> Upload your prescription
                    </li>
                    <li className="flex items-center text-gray-600">
                      <span className="mr-2">✓</span> Add your delivery address
                    </li>
                    <li className="flex items-center text-gray-600">
                      <span className="mr-2">✓</span> We will call you to confirm your order
                    </li>
                    <li className="flex items-center text-gray-600">
                      <span className="mr-2">✓</span> Voila! That&apos;s it
                    </li>
                  </ul>
                  <button className="mt-6 px-6 py-3 bg-green-600 text-white rounded-lg hover:bg-green-700">
                    Upload Prescription
                  </button>
                </div>
              </div>
            </div>

            {/* Call Order Card */}
            <div className="bg-white p-6 rounded-xl shadow-sm">
              <div className="flex items-start space-x-4">
                <div className="flex-1">
                  <h3 className="text-xl font-semibold mb-4">Call us and place your medicine order</h3>
                  <p className="text-2xl font-bold text-green-600 mb-2">+91 86 52 53 54 55</p>
                  <p className="text-gray-600">Timing: 8 AM to 8 PM</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Featured Products Section */}
      <section className="px-6 py-12">
        <div className="max-w-7xl mx-auto">
          <h2 className="text-2xl font-bold mb-6">Featured Products</h2>
          <p className="text-gray-600 mb-8">Browse through the featured list of generic medicines</p>
          {/* Featured products grid will be added here */}
    </div>
      </section>
    </main>
  );
}
