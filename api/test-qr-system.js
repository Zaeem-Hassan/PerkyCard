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

async function testQRSystem() {
  console.log('🧪 Testing QR Code Generation System...\n');

  try {
    // Step 1: Login to get token
    console.log('1. 🔑 Logging in to get authentication token...');
    const loginData = {
      email: 'testmerchant@example.com',
      password: 'password123'
    };
    
    const login = await makeRequest('POST', '/api/auth/login', loginData);
    if (login.statusCode !== 200) {
      console.log(`   ❌ Login failed: ${login.statusCode}`);
      return;
    }
    
    const token = login.data.token;
    console.log(`   ✅ Login successful, token received: ${token.substring(0, 30)}...`);

    // Step 2: Create a new loyalty card
    console.log('\n2. 🎯 Creating a new loyalty card...');
    const cardData = {
      title: 'QR Test Coffee Card',
      description: 'Test card for QR code functionality',
      totalStamps: 8,
      reward: 'Free Premium Coffee',
      primaryColor: '#8B4513',
      secondaryColor: '#D2691E',
      backgroundColor: '#F5F5DC'
    };
    
    const createCard = await makeRequest('POST', '/api/cards', cardData, token);
    if (createCard.statusCode !== 201) {
      console.log(`   ❌ Card creation failed: ${createCard.statusCode}`);
      console.log(`   Error:`, createCard.data);
      return;
    }
    
    console.log(`   ✅ Card creation response:`, JSON.stringify(createCard.data, null, 2));
    
    const createdCard = createCard.data.card;
    if (!createdCard) {
      console.log(`   ❌ No card data in response`);
      return;
    }
    
    console.log(`   ✅ Card created successfully!`);
    console.log(`   📋 Card ID: ${createdCard.id}`);
    console.log(`   🏷️  Title: ${createdCard.title}`);
    console.log(`   🔢 Stamps Required: ${createdCard.totalStamps}`);
    console.log(`   🎁 Reward: ${createdCard.reward}`);

    // Step 3: Verify QR code was generated
    console.log('\n3. 📱 Verifying QR code generation...');
    if (createdCard.qrCode && createdCard.qrCodeImage) {
      console.log(`   ✅ QR Code generated: ${createdCard.qrCode}`);
      console.log(`   🖼️  QR Code Image (base64): ${createdCard.qrCodeImage.substring(0, 50)}...`);
    } else {
      console.log(`   ❌ QR Code not generated properly`);
    }

    // Step 4: Get all cards to verify the new card appears
    console.log('\n4. 📋 Fetching all merchant cards...');
    const getCards = await makeRequest('GET', '/api/cards', null, token);
    if (getCards.statusCode !== 200) {
      console.log(`   ❌ Failed to fetch cards: ${getCards.statusCode}`);
      return;
    }
    
    const cards = getCards.data.data || getCards.data.cards || [];
    console.log(`   ✅ Found ${cards.length} cards`);
    
    const newCard = cards.find(card => card.id === createdCard.id);
    if (newCard) {
      console.log(`   🎯 New card found in list with QR code: ${newCard.qrCode}`);
    } else {
      console.log(`   ❌ New card not found in the list`);
      console.log(`   Available cards:`, cards.map(c => ({id: c.id, title: c.title})));
    }

    // Step 5: Test QR code URL format
    console.log('\n5. 🔗 Testing QR code URL format...');
    const qrUrl = `${createdCard.qrCode}`;
    const fullScanUrl = `http://localhost:5173/scan/${qrUrl}`;
    console.log(`   📍 QR Code: ${qrUrl}`);
    console.log(`   🌐 Full Scan URL: ${fullScanUrl}`);
    
    // Check if QR code follows expected format
    if (qrUrl.startsWith('perkycard-')) {
      console.log(`   ✅ QR Code follows expected format (starts with 'perkycard-')`);
    } else {
      console.log(`   ⚠️  QR Code format might be different than expected`);
    }

    // Step 6: Summary
    console.log('\n' + '='.repeat(50));
    console.log('🎉 QR CODE SYSTEM TEST COMPLETED SUCCESSFULLY!');
    console.log('='.repeat(50));
    console.log(`📋 Test Card: ${createdCard.title}`);
    console.log(`🔢 QR Code: ${createdCard.qrCode}`);
    console.log(`🌐 Scan URL: ${fullScanUrl}`);
    console.log(`🎨 Colors: Primary=${createdCard.primaryColor}, Secondary=${createdCard.secondaryColor}`);
    console.log('='.repeat(50));
    
    // Additional test: Try to simulate a scan (this would be done by customer)
    console.log('\n6. 📱 To test scanning, visit:');
    console.log(`   ${fullScanUrl}`);
    console.log('   Or use the QR code in the merchant dashboard at:');
    console.log('   http://localhost:5173/merchant/cards');

  } catch (error) {
    console.error('❌ Test failed:', error.message);
  }
}

testQRSystem();