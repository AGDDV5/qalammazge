import { useState } from "react";
import { addOpportunity, getOpportunities } from "./services/dbManager";
import { getAIGuidance } from "./services/aiManager";

export default function TestPlayground() {
  const [aiResponse, setAiResponse] = useState("");
  const [loading, setLoading] = useState(false);

  // --- TEST 1: FIREBASE WRITE ---
  const handleTestWrite = async () => {
    console.log("Sending data to Firebase...");
    const fakeData = {
      title: "Test Dev Scholarship",
      description: "Just checking if my database works!",
      tags: ["Coding", "Testing"],
      deadline: "2026-12-31"
    };
    const id = await addOpportunity(fakeData);
    if (id) {
      alert(`Success! Saved to Firebase with ID: ${id}`);
    } else {
      alert("Failed to save. Check your console!");
    }
  };

  // --- TEST 2: FIREBASE READ ---
  const handleTestRead = async () => {
    console.log("Fetching from Firebase...");
    const data = await getOpportunities();
    console.log("Data from Firebase:", data);
    alert(`Success! Found ${data.length} items. Open your browser console (F12) to see them!`);
  };

  // --- TEST 3: GEMINI AI ---
  const handleTestAI = async () => {
    setLoading(true);
    setAiResponse("Thinking...");
    console.log("Asking Gemini AI...");
    
    // We pass a fake question and interests to test it
    const reply = await getAIGuidance("How do I get better at coding?", ["Coding"]);
    
    setAiResponse(reply);
    setLoading(false);
  };

  return (
    <div className="p-6 bg-slate-800 rounded-xl mt-8 text-white">
      <h3 className="text-xl font-bold mb-4 text-green-400">🛠️ Developer Playground</h3>
      
      <div className="flex gap-4 mb-6">
        <button onClick={handleTestWrite} className="bg-blue-600 hover:bg-blue-500 px-4 py-2 rounded font-bold">
          1. Test Save to DB
        </button>
        <button onClick={handleTestRead} className="bg-purple-600 hover:bg-purple-500 px-4 py-2 rounded font-bold">
          2. Test Read DB
        </button>
      </div>

      <div className="border-t border-slate-600 pt-6">
        <button onClick={handleTestAI} className="bg-emerald-600 hover:bg-emerald-500 px-4 py-2 rounded font-bold mb-4 w-full">
          3. Ask AI: "How do I get better at coding?"
        </button>
        
        <div className="bg-slate-900 p-4 rounded min-h-[100px] text-sm text-slate-300 whitespace-pre-wrap">
          {loading ? "Waiting for AI..." : aiResponse || "AI response will appear here..."}
        </div>
      </div>
    </div>
  );
}