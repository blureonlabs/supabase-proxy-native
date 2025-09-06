const http = require('http');

// Test script to verify proxy is working
const testProxy = async (proxyUrl) => {
  console.log(`🧪 Testing proxy at: ${proxyUrl}`);
  
  const endpoints = [
    { name: 'Health Check', path: '/health' },
    { name: 'REST API', path: '/supabase/rest/v1/' },
    { name: 'Auth API', path: '/supabase/auth/v1/' },
    { name: 'Functions API', path: '/supabase/functions/v1/' },
    { name: 'Storage API', path: '/supabase/storage/v1/' }
  ];
  
  let passedTests = 0;
  let totalTests = endpoints.length;
  
  for (const endpoint of endpoints) {
    await new Promise((resolve) => {
      const testUrl = `${proxyUrl}${endpoint.path}`;
      console.log(`\n🔍 Testing ${endpoint.name}: ${testUrl}`);
      
      http.get(testUrl, (res) => {
        let data = '';
        res.on('data', chunk => data += chunk);
        res.on('end', () => {
          if (endpoint.name === 'Health Check') {
            try {
              const response = JSON.parse(data);
              console.log(`✅ ${endpoint.name}: ${response.status || 'OK'}`);
              passedTests++;
            } catch (err) {
              console.log(`❌ ${endpoint.name}: Error parsing response`);
            }
          } else {
            // For Supabase endpoints, 200 or 401 are expected
            if (res.statusCode === 200 || res.statusCode === 401) {
              console.log(`✅ ${endpoint.name}: Status ${res.statusCode} (Expected)`);
              passedTests++;
            } else {
              console.log(`❌ ${endpoint.name}: Unexpected status ${res.statusCode}`);
            }
          }
          resolve();
        });
      }).on('error', (err) => {
        console.log(`❌ ${endpoint.name}: ${err.message}`);
        resolve();
      });
    });
  }
  
  console.log(`\n📊 Test Results: ${passedTests}/${totalTests} tests passed`);
  
  if (passedTests === totalTests) {
    console.log('🎉 All tests passed! Proxy is working correctly.');
  } else {
    console.log('⚠️  Some tests failed. Check the proxy configuration.');
  }
  
  console.log('\n📝 Usage:');
  console.log(`   Replace your Supabase URL with: ${proxyUrl}`);
  console.log(`   REST API: ${proxyUrl}/supabase/rest/v1`);
  console.log(`   Auth API: ${proxyUrl}/supabase/auth/v1`);
  console.log(`   Functions: ${proxyUrl}/supabase/functions/v1`);
  console.log(`   Storage: ${proxyUrl}/supabase/storage/v1`);
  console.log(`   Realtime: ws://${proxyUrl.replace('http://', '').replace('https://', '')}/supabase/realtime/v1`);
};

// Get proxy URL from command line or use default
const proxyUrl = process.argv[2] || 'http://localhost:3001';
testProxy(proxyUrl);
