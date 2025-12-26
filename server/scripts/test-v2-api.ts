import axios from "axios";

const API_BASE = "http://localhost:5000/api/v2";

async function testV2API() {
  console.log("\n🧪 Testing V2 API...\n");
  
  try {
    // Test 1: Signup
    console.log("1️⃣  Testing signup...");
    const signupResponse = await axios.post(`${API_BASE}/auth/signup`, {
      email: `test_${Date.now()}@example.com`,
      password: "testpassword123",
      name: "Test User",
    });
    console.log("✅ Signup successful:", signupResponse.data);
    const userUuid = signupResponse.data.userUuid;
    
    // Test 2: Login
    console.log("\n2️⃣  Testing login...");
    const loginResponse = await axios.post(`${API_BASE}/auth/login`, {
      email: signupResponse.data.email,
      password: "testpassword123",
    });
    console.log("✅ Login successful:", loginResponse.data);
    
    // Test 3: Start scan
    console.log("\n3️⃣  Testing scan start...");
    const scanResponse = await axios.post(`${API_BASE}/scans/start`, {
      userUuid,
      websiteUrl: "https://replit.com",
    });
    console.log("✅ Scan started:", scanResponse.data);
    const scanUuid = scanResponse.data.scanUuid;
    
    // Test 4: Get scan status
    console.log("\n4️⃣  Testing get scan...");
    const scanStatusResponse = await axios.get(`${API_BASE}/scans/${scanUuid}`);
    console.log("✅ Scan retrieved:", scanStatusResponse.data);
    
    // Test 5: Get summary
    console.log("\n5️⃣  Testing get summary...");
    const summaryResponse = await axios.get(`${API_BASE}/scans/${scanUuid}/summary`);
    console.log("✅ Summary retrieved:", summaryResponse.data.brandName);
    
    // Test 6: Get questions
    console.log("\n6️⃣  Testing get questions...");
    const questionsResponse = await axios.get(`${API_BASE}/scans/${scanUuid}/questions`);
    console.log(`✅ Questions retrieved: ${questionsResponse.data.questions.length} questions`);
    
    // Test 7: Get answers (should be empty for now)
    console.log("\n7️⃣  Testing get answers...");
    const answersResponse = await axios.get(`${API_BASE}/scans/${scanUuid}/answers`);
    console.log("✅ Answers retrieved:", Object.keys(answersResponse.data.chatgpt).length, "ChatGPT answers");
    
    console.log("\n✅ All V2 API tests passed!\n");
    
  } catch (error: any) {
    console.error("\n❌ Test failed:");
    if (error.response) {
      console.error("Status:", error.response.status);
      console.error("Data:", error.response.data);
    } else {
      console.error(error.message);
    }
    process.exit(1);
  }
}

testV2API();
