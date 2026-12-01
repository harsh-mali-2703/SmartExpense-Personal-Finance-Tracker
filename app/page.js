import Image from "next/image";
import footer from "@/components/footer";
import Link from "next/link";

export default function Home() {
  return (
    <main>
      <div className="flex flex-col items-center justify-center h-35 text-white py-45">
        <h1 className="text-4xl font-bold text-center mt-10">
          Welcome to SmartExpense!
        </h1>
        <p className="text-center text-white mt-4">
          Your smart companion for effortless expense tracking and budgeting.
        </p>
        <span className="flex m-3 gap-2">
          <Link href="/dashboard">
          <button className="text-white bg-linear-to-br from-purple-600 to-blue-500 hover:bg-linear-to-bl focus:ring-4 focus:outline-none focus:ring-blue-300 dark:focus:ring-blue-800 font-medium rounded-lg text-sm px-2 py-1.5 text-center leading-5">
           lets get started
          </button>
          </Link>
        </span>
      </div>
      <div className="bg-gray-900 h-1"></div>
      <div>
        <h2 className="text-2xl font-bold text-center mt-10 text-white">
          Why Choose SmartExpense?
        </h2>
        <div className="flex flex-row items-center justify-center mt-8 gap-10 mb-10">
          <div className="bg-gray-800 p-6 rounded-lg shadow-md w-full h-38 m-3" > 
            <h3 className="text-xl font-semibold mb-4 text-white">Intuitive Interface</h3>
            
            <p className="text-gray-400">
              
            </p>
          </div>
          <div className="bg-gray-800 p-6 rounded-lg shadow-md w-full h-38 m-3">
            <h3 className="text-xl font-semibold mb-4 text-white">Powerful Analytics</h3>
            <p className="text-gray-400">
              
            </p>
          </div>
          <div className="bg-gray-800 p-6 rounded-lg shadow-md w-full h-38 m-3">
            <h3 className="text-xl font-semibold mb-4 text-white">Secure and Private</h3>
            <p className="text-gray-400">
              
            </p>
          </div>
        </div>
      </div> 
      </main>
  );
}
