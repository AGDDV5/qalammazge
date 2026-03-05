import React, { useState, useEffect } from 'react';
import { initializeApp } from 'firebase/app';
import { 
  getFirestore, 
  collection, 
  addDoc, 
  getDocs, 
  query, 
  deleteDoc, 
  doc 
} from 'firebase/firestore';
import { 
  getAuth, 
  signInWithCustomToken, 
  signInAnonymously, 
  onAuthStateChanged 
} from 'firebase/auth';
import { Database, Send, CheckCircle2, AlertCircle, Loader2, Trash2 } from 'lucide-react';

// Using the configuration provided by the environment
const firebaseConfig = typeof __firebase_config !== 'undefined' ? JSON.parse(__firebase_config) : {};
const appId = typeof __app_id !== 'undefined' ? __app_id : 'scholarship-app';

const app = initializeApp(firebaseConfig);
const auth = getAuth(app);
const db = getFirestore(app);

const SCHOLARSHIP_DATA = [
  {
    title: "Chevening Scholarships",
    description: "Full-time postgraduate study in the UK for one-year master's degrees. Fully funded with living expenses, tuition, and flights.",
    organization: "UK Foreign Office",
    deadline: "2025-11-05",
    location: "United Kingdom",
    eligibility: "Bachelor's degree, at least 2 years work experience",
    tags: ["Full Funding", "UK", "Masters"],
    website: "https://www.chevening.org/uzbekistan/",
    category: "Scholarship"
  },
  {
    title: "Erasmus Mundus Joint Masters",
    description: "Fully-funded master's programs in Europe. Study in at least two different European countries.",
    organization: "European Union",
    deadline: "2026-01-15",
    location: "Europe",
    eligibility: "Bachelor's degree",
    tags: ["Europe", "Masters", "Exchange"],
    website: "https://erasmus-plus.ec.europa.eu/",
    category: "Scholarship"
  },
  {
    title: "DAAD Development Scholarships",
    description: "Postgraduate courses in Germany for professionals from developing countries.",
    organization: "DAAD",
    deadline: "2025-08-31",
    location: "Germany",
    eligibility: "2 years professional experience",
    tags: ["Germany", "Masters", "Professional"],
    website: "https://www.daad.uz/",
    category: "Scholarship"
  },
  {
    title: "Fulbright Foreign Student Program",
    description: "Master's and PhD study in the United States. Full tuition and stipend.",
    organization: "U.S. Department of State",
    deadline: "2025-10-08",
    location: "USA",
    eligibility: "Bachelor's degree, English proficiency",
    tags: ["USA", "Masters", "PhD"],
    website: "https://uz.usembassy.gov/education/fulbright/",
    category: "Scholarship"
  },
  {
    title: "Türkiye Bursları Scholarships",
    description: "Undergraduate, master's, and PhD programs in Turkish universities.",
    organization: "Government of Türkiye",
    deadline: "2026-02-20",
    location: "Turkey",
    eligibility: "High academic record",
    tags: ["Turkey", "All Levels", "Full Funding"],
    website: "https://www.turkiyeburslari.gov.tr/",
    category: "Scholarship"
  },
  {
    title: "Stipendium Hungaricum",
    description: "Full-degree programs in Hungarian universities with monthly stipend.",
    organization: "Hungarian Government",
    deadline: "2026-01-15",
    location: "Hungary",
    eligibility: "Varies by country agreement",
    tags: ["Hungary", "Europe", "Stipend"],
    website: "https://stipendiumhungaricum.hu/",
    category: "Scholarship"
  },
  {
    title: "Chinese Government Scholarship",
    description: "Undergraduate and graduate programs in China. Full coverage.",
    organization: "China Scholarship Council",
    deadline: "2026-03-01",
    location: "China",
    eligibility: "Non-Chinese citizens, good health",
    tags: ["China", "Full Coverage", "Asia"],
    website: "https://www.campuschina.org/",
    category: "Scholarship"
  },
  {
    title: "IsDB Scholarship Program",
    description: "Bachelor's, master's, and PhD for students from member countries.",
    organization: "Islamic Development Bank",
    deadline: "2026-02-28",
    location: "International",
    eligibility: "Citizens of IsDB member countries",
    tags: ["STEM", "Medicine", "International"],
    website: "https://www.isdb.org/scholarships",
    category: "Scholarship"
  },
  {
    title: "KAIST Science Scholarship",
    description: "Undergraduate and graduate programs at Korea's top tech university.",
    organization: "KAIST",
    deadline: "2025-10-15",
    location: "South Korea",
    eligibility: "Excellent science/math background",
    tags: ["South Korea", "STEM", "High Rank"],
    website: "https://admission.kaist.ac.kr/",
    category: "Scholarship"
  },
  {
    title: "El-Yurt Umidi Foundation",
    description: "Government scholarship for Uzbek citizens to study at top 1000 universities.",
    organization: "EYUF Uzbekistan",
    deadline: "2026-04-01",
    location: "Global",
    eligibility: "Uzbek citizens, admission to top university",
    tags: ["Uzbekistan", "Top Universities", "Government"],
    website: "https://eyuf.uz/",
    category: "Scholarship"
  }
];

export default function App() {
  const [user, setUser] = useState(null);
  const [status, setStatus] = useState('idle');
  const [message, setMessage] = useState('');
  const [existingCount, setExistingCount] = useState(0);

  // Firestore path for public data as per mandatory Rule 1
  const collectionPath = ['artifacts', appId, 'public', 'data', 'opportunities'];

  useEffect(() => {
    const initAuth = async () => {
      try {
        if (typeof __initial_auth_token !== 'undefined' && __initial_auth_token) {
          await signInWithCustomToken(auth, __initial_auth_token);
        } else {
          await signInAnonymously(auth);
        }
      } catch (err) {
        console.error("Auth error:", err);
        setMessage("Authentication failed. Please check your config.");
      }
    };
    initAuth();
    const unsubscribe = onAuthStateChanged(auth, (u) => setUser(u));
    return () => unsubscribe();
  }, []);

  useEffect(() => {
    if (user) {
      fetchCount();
    }
  }, [user]);

  const fetchCount = async () => {
    if (!auth.currentUser) return;
    try {
      const q = query(collection(db, ...collectionPath));
      const snapshot = await getDocs(q);
      setExistingCount(snapshot.size);
    } catch (err) {
      console.error("Fetch error:", err);
      if (err.code === 'permission-denied') {
        setMessage("Permission denied. Ensure your Firestore rules allow access to the artifacts path.");
      }
    }
  };

  const uploadData = async () => {
    if (!user) return setMessage("Authenticating...");
    
    setStatus('loading');
    setMessage(`Uploading 10 records...`);

    try {
      const colRef = collection(db, ...collectionPath);
      
      for (const item of SCHOLARSHIP_DATA) {
        await addDoc(colRef, {
          ...item,
          createdAt: new Date().toISOString(),
          addedBy: user.uid
        });
      }
      
      setStatus('success');
      setMessage(`Successfully added 10 records.`);
      fetchCount();
    } catch (err) {
      console.error(err);
      setStatus('error');
      setMessage(`Upload failed: ${err.message}`);
    }
  };

  const clearData = async () => {
    if (!user) return;
    if (!confirm("Delete EVERYTHING in this collection?")) return;
    
    setStatus('loading');
    try {
      const colRef = collection(db, ...collectionPath);
      const snapshot = await getDocs(query(colRef));
      const deletePromises = snapshot.docs.map(d => deleteDoc(doc(db, ...collectionPath, d.id)));
      await Promise.all(deletePromises);
      
      setStatus('idle');
      setMessage("Collection cleared.");
      fetchCount();
    } catch (err) {
      console.error(err);
      setStatus('error');
      setMessage("Clear failed.");
    }
  };

  return (
    <div className="min-h-screen bg-slate-900 text-white flex items-center justify-center p-6">
      <div className="w-full max-w-md bg-slate-800 border border-slate-700 rounded-3xl shadow-2xl overflow-hidden font-sans">
        <div className="p-8 text-center border-b border-slate-700 bg-gradient-to-b from-slate-700/50 to-transparent">
          <Database className="w-16 h-16 mx-auto mb-4 text-sky-400" />
          <h1 className="text-2xl font-black tracking-tight uppercase">Scholarship Importer</h1>
          <p className="text-slate-400 text-xs mt-1 font-mono break-all px-4">
            Path: /{collectionPath.join('/')}
          </p>
        </div>

        <div className="p-8 space-y-6">
          {!user ? (
            <div className="flex flex-col items-center gap-4 py-4">
              <Loader2 className="animate-spin text-sky-400 w-8 h-8" />
              <p className="text-slate-400 animate-pulse">Establishing Secure Connection...</p>
            </div>
          ) : (
            <>
              <div className="bg-slate-900/50 p-5 rounded-2xl flex justify-between items-center border border-slate-700">
                <span className="text-slate-400 font-medium">Remote Records</span>
                <span className="text-2xl font-bold text-sky-400 font-mono tracking-tighter">
                  {existingCount.toString().padStart(2, '0')}
                </span>
              </div>

              <div className="space-y-3">
                <button
                  onClick={uploadData}
                  disabled={status === 'loading'}
                  className="w-full py-4 bg-sky-500 hover:bg-sky-400 disabled:bg-slate-700 text-slate-900 rounded-2xl font-extrabold text-lg shadow-lg shadow-sky-500/20 transition-all flex items-center justify-center gap-3 active:scale-95"
                >
                  {status === 'loading' ? <Loader2 className="animate-spin" /> : <Send size={20} />}
                  PUSH 10 SCHOLARSHIPS
                </button>

                <button
                  onClick={clearData}
                  disabled={status === 'loading'}
                  className="w-full py-3 text-slate-500 hover:text-red-400 text-sm font-semibold transition-colors flex items-center justify-center gap-2"
                >
                  <Trash2 size={16} />
                  Clear Remote Database
                </button>
              </div>
            </>
          )}

          {message && (
            <div className={`p-4 rounded-xl text-xs font-semibold border animate-in fade-in slide-in-from-bottom-2 ${
              status === 'success' ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20' :
              status === 'error' ? 'bg-red-500/10 text-red-400 border-red-500/20' :
              'bg-sky-500/10 text-sky-400 border-sky-500/20'
            }`}>
              {message}
            </div>
          )}
        </div>
        
        <div className="bg-slate-900/80 p-4 text-[10px] text-center text-slate-500 border-t border-slate-700/50">
          User ID: {user?.uid || 'Not Authenticated'}
        </div>
      </div>
    </div>
  );
}