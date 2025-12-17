// testAsk.js - Simple test script for /api/ask endpoint

const testData = {
  question: "How should my business stand out in the market?",
  brief: "Service-oriented business targeting local customers",
  positioning: "Professional services with focus on quality and reliability"
};

async function testAskEndpoint() {
  try {
    console.log("Testing POST /api/ask...\n");
    console.log("Request data:", JSON.stringify(testData, null, 2), "\n");

    const response = await fetch("http://localhost:3000/api/ask", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(testData),
    });

    console.log("Status:", response.status, response.statusText);
    
    const data = await response.json();
    console.log("\nResponse:", JSON.stringify(data, null, 2));
    
    if (data.answer) {
      console.log("\n✓ Success! Answer received from webhook.");
    }
  } catch (error) {
    console.error("✗ Error:", error.message);
  }
}

testAskEndpoint();
