import { useState, useEffect } from 'react';
import { db } from './firebase'; 
import { collection, getDocs } from 'firebase/firestore';
import { getAIGuidance } from './services/aiManager'; // We are importing your AI here!

export default function OpportunityFeed() {
  const [opportunities, setOpportunities] = useState([]);
  const [loading, setLoading] = useState(true);
  
  // Filters
  const [filterType, setFilterType] = useState('All');
  const [filterRegion, setFilterRegion] = useState('All');
  
  // AI States
  const [aiPrompt, setAiPrompt] = useState('');
  const [isAiThinking, setIsAiThinking] = useState(false);
  const [aiRecommendationIds, setAiRecommendationIds] = useState(null);

  // Fetch data from Firebase
  useEffect(() => {
    const fetchOpportunities = async () => {
      try {
        const querySnapshot = await getDocs(collection(db, "opportunities"));
        const data = querySnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
        
        if (data.length === 0) {
          // Mock data if database is empty
          setOpportunities([
            { id: "mock1", title: "National Math Olympiad", type: "Competition", region: "Tashkent", deadline: "2026-05-15", requirements: "Ages 14-18", description: "Test your math skills at the national level.", link: "#" },
            { id: "mock2", title: "Tech Innovators Scholarship", type: "Scholarship", region: "Online", deadline: "2026-06-01", requirements: "University Students", description: "Full tuition for computer science students.", link: "#" },
            { id: "mock3", title: "Web Dev Hackathon", type: "Contest", region: "International", deadline: "2026-04-20", requirements: "Anyone", description: "Build a web app in 48 hours.", link: "#" }
          ]);
        } else {
          setOpportunities(data);
        }
      } catch (error) {
        console.error("Error fetching data:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchOpportunities();
  }, []);

  // 🧠 The AI Matchmaker Logic
  const handleAiSearch = async () => {
    if (!aiPrompt) return;
    setIsAiThinking(true);

    try {
      // 1. Give each opportunity a simple number index for the AI to read easily
      const dataForAI = opportunities.map((opp, index) =>
        `[#${index}] Title: ${opp.title} | Type: ${opp.type} | Region: ${opp.region} | Requirements: ${opp.requirements}`
      ).join('\n');

      // 2. Create the strict instruction for DeepSeek
      const promptToAI = `
        You are an AI Matchmaker for students. A user wants: "${aiPrompt}"
        
        Here are the available opportunities:
        ${dataForAI}

        Reply ONLY with a comma-separated list of the [#] numbers that match best (e.g., "0, 2"). 
        If nothing matches, reply with the word "NONE". Do not include any other text.
      `;

      // 3. Send it to your DeepSeek function
      const aiReply = await getAIGuidance(promptToAI);
      
      // 4. Read the AI's numbers and update the screen
      if (aiReply.includes("NONE")) {
        setAiRecommendationIds([]); // Empty list (nothing matched)
      } else {
        // Find all numbers in the AI's response using regex
        const matchedIndexes = aiReply.match(/\d+/g)?.map(Number) || [];
        // Convert those numbers back to actual database IDs
        const matchedIds = matchedIndexes.map(index => opportunities[index]?.id).filter(Boolean);
        setAiRecommendationIds(matchedIds);
      }
    } catch (error) {
      console.error(error);
      alert("AI failed to connect. Check your console!");
    }

    setIsAiThinking(false);
  };

  const clearAiFilter = () => {
    setAiRecommendationIds(null);
    setAiPrompt('');
  };

  // Basic Filter Logic combined with AI logic
  const filteredOpps = opportunities.filter(opp => {
    // If AI has made recommendations, ONLY show those! Ignore drop-downs.
    if (aiRecommendationIds !== null) {
      return aiRecommendationIds.includes(opp.id);
    }
    // Otherwise, use standard drop-down filters
    if (filterType !== 'All' && opp.type !== filterType) return false;
    if (filterRegion !== 'All' && opp.region !== filterRegion) return false;
    return true;
  });

  if (loading) return <div className="text-center p-4 mt-10">Loading opportunities...</div>;

  return (
    <div className="w-full max-w-2xl mx-auto p-4 flex flex-col gap-6">
      
      {/* AI Matchmaker Section */}
      <div className="bg-green-50 p-4 rounded-xl border border-green-200 shadow-sm">
        <h3 className="font-bold text-green-800 mb-2">✨ Ask AI Matchmaker</h3>
        <div className="flex gap-2">
          <input 
            type="text" 
            placeholder="e.g., I love coding, what should I apply for?"
            className="flex-1 p-2 rounded-lg border border-gray-300 outline-none focus:border-green-500"
            value={aiPrompt}
            onChange={(e) => setAiPrompt(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && handleAiSearch()}
          />
          <button 
            onClick={handleAiSearch}
            disabled={isAiThinking}
            className="bg-green-600 text-white px-4 py-2 rounded-lg font-medium hover:bg-green-700 disabled:opacity-50 transition"
          >
            {isAiThinking ? "Thinking..." : "Find"}
          </button>
        </div>
        {aiRecommendationIds !== null && (
          <div className="mt-3 flex items-center justify-between text-sm text-green-700 bg-green-100 p-2 rounded-lg border border-green-300">
            <span>Showing AI Recommendations!</span>
            <button onClick={clearAiFilter} className="font-bold hover:text-green-900 underline">Clear AI Filter</button>
          </div>
        )}
      </div>

      {/* Manual Filters */}
      <div className={`flex gap-2 mb-2 ${aiRecommendationIds !== null ? 'opacity-50 pointer-events-none' : ''}`}>
        <select 
          className="p-2 border border-gray-200 rounded-lg text-sm flex-1 bg-white"
          value={filterType} onChange={(e) => setFilterType(e.target.value)}
        >
          <option value="All">All Types</option>
          <option value="Contest">Contests</option>
          <option value="Competition">Competitions</option>
          <option value="Scholarship">Scholarships</option>
        </select>

        <select 
          className="p-2 border border-gray-200 rounded-lg text-sm flex-1 bg-white"
          value={filterRegion} onChange={(e) => setFilterRegion(e.target.value)}
        >
          <option value="All">All Regions</option>
          <option value="Tashkent">Tashkent</option>
          <option value="Online">Online</option>
          <option value="International">International</option>
        </select>
      </div>

      {/* Feed List */}
      <div className="flex flex-col gap-4">
        {filteredOpps.map(opp => (
          <div key={opp.id} className="bg-white p-5 rounded-2xl shadow-sm border border-gray-100 relative">
            <div className="flex justify-between items-start mb-2">
              <h2 className="text-lg font-bold text-gray-900">{opp.title}</h2>
              <span className="text-xs font-semibold px-2 py-1 bg-gray-100 text-gray-600 rounded-md">
                {opp.type}
              </span>
            </div>
            
            <p className="text-sm text-gray-600 mb-4">{opp.description}</p>
            
            <div className="grid grid-cols-2 gap-2 text-xs text-gray-500 mb-4">
              <div className="flex items-center gap-1">📍 {opp.region}</div>
              <div className="flex items-center gap-1">⏱️ {opp.deadline}</div>
              <div className="flex items-center gap-1 col-span-2">👤 {opp.requirements}</div>
            </div>

            <a 
              href={opp.link} target="_blank" rel="noreferrer"
              className="inline-block w-full text-center py-2 bg-gray-900 text-white rounded-xl font-medium hover:bg-gray-800 transition"
            >
              View Details →
            </a>
          </div>
        ))}
        {filteredOpps.length === 0 && (
          <div className="text-center text-gray-500 py-8">
            {aiRecommendationIds !== null ? "AI couldn't find a perfect match. Try asking something else!" : "No opportunities found for these filters."}
          </div>
        )}
      </div>

    </div>
  );
}