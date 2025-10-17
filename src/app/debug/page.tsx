import { GeolocationDebugPanel } from '@/components/debug/GeolocationDebugPanel';

export default function DebugPage() {
  return (
    <div className="min-h-screen bg-gray-50 p-8">
      <div className="max-w-4xl mx-auto">
        <h1 className="text-4xl font-bold mb-4">Geolocation Debug Page</h1>
        
        <div className="bg-white rounded-lg shadow-md p-6 mb-6">
          <h2 className="text-2xl font-semibold mb-4">Testing Instructions</h2>
          
          <div className="space-y-4 text-gray-700">
            <div className="bg-blue-50 border-l-4 border-blue-500 p-4">
              <h3 className="font-semibold text-blue-800 mb-2">✅ What to Do:</h3>
              <ol className="list-decimal list-inside space-y-2">
                <li>Look for the <strong>"Location Debug"</strong> button in the bottom-right corner</li>
                <li>Click it to open the debug panel</li>
                <li>Check the status and permission</li>
                <li>Click <strong>"Test API"</strong> to manually test geolocation</li>
                <li>Open browser console (F12) to see detailed logs</li>
              </ol>
            </div>

            <div className="bg-green-50 border-l-4 border-green-500 p-4">
              <h3 className="font-semibold text-green-800 mb-2">🎯 What You Should See:</h3>
              <ul className="list-disc list-inside space-y-2">
                <li><strong>Status:</strong> Active (green check)</li>
                <li><strong>Permission:</strong> granted (green)</li>
                <li><strong>Browser:</strong> Supported ✓ (green)</li>
                <li><strong>Location data:</strong> Your coordinates and city</li>
              </ul>
            </div>

            <div className="bg-yellow-50 border-l-4 border-yellow-500 p-4">
              <h3 className="font-semibold text-yellow-800 mb-2">⚠️ Common Issues:</h3>
              <ul className="list-disc list-inside space-y-2">
                <li><strong>Permission: denied</strong> → Click lock icon in address bar, reset location permission</li>
                <li><strong>Status: Error</strong> → Check console logs (F12) for details</li>
                <li><strong>City shows "Your Location"</strong> → Google Maps API issue (OK, app still works)</li>
              </ul>
            </div>

            <div className="bg-purple-50 border-l-4 border-purple-500 p-4">
              <h3 className="font-semibold text-purple-800 mb-2">🔍 Debug Tools:</h3>
              <div className="space-y-2">
                <p><strong>Browser Console (F12):</strong> Look for emoji icons:</p>
                <ul className="list-none ml-4 space-y-1 font-mono text-sm">
                  <li>🌍 = Starting detection</li>
                  <li>✅ = Success</li>
                  <li>❌ = Error</li>
                  <li>📍 = Location info</li>
                  <li>🏙️ = City lookup</li>
                </ul>
              </div>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-lg shadow-md p-6">
          <h2 className="text-2xl font-semibold mb-4">Manual Browser Test</h2>
          <p className="mb-4 text-gray-700">
            Open your browser console (F12) and paste this code to test geolocation directly:
          </p>
          
          <div className="bg-gray-900 text-white p-4 rounded font-mono text-sm overflow-x-auto">
            {`navigator.geolocation.getCurrentPosition(
  (pos) => {
    console.log('✅ SUCCESS!');
    console.log('Latitude:', pos.coords.latitude);
    console.log('Longitude:', pos.coords.longitude);
    console.log('Accuracy:', pos.coords.accuracy, 'meters');
    alert(\`Got location: \${pos.coords.latitude}, \${pos.coords.longitude}\`);
  },
  (err) => {
    console.error('❌ ERROR:', err.message);
    console.error('Error Code:', err.code);
    alert(\`Error: \${err.message} (Code: \${err.code})\`);
  },
  { enableHighAccuracy: true, timeout: 15000 }
);`}
          </div>
        </div>

        <div className="mt-6 bg-gray-100 rounded-lg p-6">
          <h3 className="font-semibold mb-2">📖 Full Documentation:</h3>
          <p className="text-gray-700 mb-4">
            For detailed troubleshooting steps, see: <code className="bg-white px-2 py-1 rounded">GEOLOCATION_TROUBLESHOOTING.md</code>
          </p>
          
          <div className="flex gap-4">
            <a 
              href="/search" 
              className="px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700"
            >
              Go to Search Page
            </a>
            <a 
              href="/" 
              className="px-4 py-2 bg-gray-600 text-white rounded hover:bg-gray-700"
            >
              Go to Home
            </a>
          </div>
        </div>
      </div>

      {/* The debug panel will appear as a floating button */}
      <GeolocationDebugPanel />
    </div>
  );
}
