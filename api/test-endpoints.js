const http = require('http');

function makeRequest(method, path, data = null, token = null) {
  return new Promise((resolve, reject) => {
    const options = {
      hostname: 'localhost',
      port: 3001,
      path: path,
      method: method,
      headers: {}
    };

    if (token) {
      options.headers['Authorization'] = `Bearer ${token}`;
    }

    if (data) {
      options.headers['Content-Type'] = 'application/json';
      options.headers['Content-Length'] = Buffer.byteLength(JSON.stringify(data));
    }

    const req = http.request(options, (res) => {
      let responseData = '';
      res.on('data', (chunk) => {
        responseData += chunk;
      });
      res.on('end', () => {
        try {
          const parsedData = JSON.parse(responseData);
          resolve({ statusCode: res.statusCode, data: parsedData });
        } catch (e) {
          resolve({ statusCode: res.statusCode, data: responseData });
        }
      });
    });

    req.on('error', (error) => {
      reject(error);
    });

    if (data) {
      req.write(JSON.stringify(data));
    }
    req.end();
  });
}

async function testEndpoints() {
  console.log('Testing API endpoints...\n');

  try {
    // Test health check
    console.log('1. Testing health check...');
    const health = await makeRequest('GET', '/health');
    console.log(`   Status: ${health.statusCode}, Response:`, health.data);

    // Test auth endpoints
    console.log('\n2. Testing auth endpoints...');
    
    // Test merchant registration
    const merchantData = {
      email: 'testmerchant@example.com',
      password: 'password123',
      firstName: 'Test',
      lastName: 'Merchant',
      businessName: 'Test Business',
      businessEmail: 'business@test.com',
      businessPhone: '1234567890',
      businessAddress: '123 Test St, Test City, TC 12345'
    };
    
    const register = await makeRequest('POST', '/api/auth/register', merchantData);
    console.log(`   Register Status: ${register.statusCode}`);
    
    // Test login
    const loginData = {
      email: 'testmerchant@example.com',
      password: 'password123'
    };
    
    const login = await makeRequest('POST', '/api/auth/login', loginData);
    console.log(`   Login Status: ${login.statusCode}`);
    
    if (login.statusCode === 200 && login.data.token) {
      const token = login.data.token;
      console.log(`   Token received: ${token.substring(0, 20)}...`);
      
      // Test merchant dashboard with token
      console.log('\n3. Testing merchant dashboard...');
      const dashboard = await makeRequest('GET', '/api/merchant/dashboard', null, token);
      console.log(`   Dashboard Status: ${dashboard.statusCode}`);
      
      // Test creating a card
      console.log('\n4. Testing card creation...');
      const cardData = {
        title: 'Test Loyalty Card',
        description: 'Test card for coffee shop',
        totalStamps: 10,
        reward: 'Free Coffee'
      };
      
      const createCard = await makeRequest('POST', '/api/cards', cardData, token);
      console.log(`   Create Card Status: ${createCard.statusCode}`);
      
      // Test getting cards
      console.log('\n5. Testing get cards...');
      const getCards = await makeRequest('GET', '/api/cards', null, token);
      console.log(`   Get Cards Status: ${getCards.statusCode}`);
      
      // Test customers endpoint
      console.log('\n6. Testing customers endpoint...');
      const getCustomers = await makeRequest('GET', '/api/customers', null, token);
      console.log(`   Get Customers Status: ${getCustomers.statusCode}`);
      
    } else {
      console.log('   Login failed, skipping authenticated endpoints');
    }
    
  } catch (error) {
    console.error('Error testing endpoints:', error.message);
  }
}

testEndpoints();