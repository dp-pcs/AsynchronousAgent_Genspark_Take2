import Link from 'next/link';

export default function Home() {
  return (
    <div className="px-4 py-6">
      <div className="text-center">
        <h1 className="text-4xl font-bold text-gray-900 mb-6">
          Welcome to Prediction App
        </h1>
        <p className="text-lg text-gray-600 mb-8 max-w-2xl mx-auto">
          Make predictions, assign confidence levels, and track your accuracy with Brier scores. 
          The lower your Brier score, the better your predictions!
        </p>
        
        <div className="space-y-4">
          <Link
            href="/predictions"
            className="inline-block bg-blue-600 hover:bg-blue-700 text-white font-medium py-3 px-6 rounded-lg transition-colors"
          >
            Start Making Predictions
          </Link>
          
          <div className="mt-8 grid grid-cols-1 md:grid-cols-3 gap-6 max-w-4xl mx-auto">
            <div className="bg-white p-6 rounded-lg shadow-sm border">
              <h3 className="font-semibold text-gray-900 mb-2">📝 Create Predictions</h3>
              <p className="text-gray-600">Make predictions about future events and assign your confidence level.</p>
            </div>
            
            <div className="bg-white p-6 rounded-lg shadow-sm border">
              <h3 className="font-semibold text-gray-900 mb-2">✅ Resolve Outcomes</h3>
              <p className="text-gray-600">When events happen, resolve your predictions as true or false.</p>
            </div>
            
            <div className="bg-white p-6 rounded-lg shadow-sm border">
              <h3 className="font-semibold text-gray-900 mb-2">📊 Track Performance</h3>
              <p className="text-gray-600">See your Brier scores and track prediction accuracy over time.</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}