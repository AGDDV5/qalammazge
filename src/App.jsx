import WebApp from '@twa-dev/sdk';
import OpportunityFeed from "./OpportunityFeed";
import { useState, useEffect, useCallback } from "react";
import { signInWithPopup, signOut, onAuthStateChanged } from "firebase/auth";
import { doc, setDoc, getDoc } from "firebase/firestore"; 
import { auth, provider, db } from "./firebase"; 

function App() {
  const [user, setUser] = useState(null);
  const [isChecking, setIsChecking] = useState(true); 
  const [hasProfile, setHasProfile] = useState(false);

  const [profileData, setProfileData] = useState({
    ageCategory: "Between 18 and 22", 
    interests: [] 
  });

  const availableInterests = [
    "Coding", "Math", "Engineering", "Chess", 
    "Public Speaking", "Design", "Writing", "Volunteering"
  ];

  // 1. INITIALIZE TELEGRAM SDK
  useEffect(() => {
    WebApp.ready();
    WebApp.expand();
    if (WebApp.themeParams.header_bg_color) {
      WebApp.setHeaderColor(WebApp.themeParams.header_bg_color);
    }
  }, []);

<<<<<<< HEAD
  // 2. CHECK AUTH STATE - FIXED REDIRECT LOOP
=======
  // 2. CHECK AUTH STATE
>>>>>>> 8cb9e6983407e85ae3bf53fe28a07a866e070ce5
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (currentUser) => {
      if (currentUser) {
        setUser(currentUser);
        try {
          const docRef = doc(db, "users", currentUser.uid);
          const docSnap = await getDoc(docRef);
          
          if (docSnap.exists()) {
            setProfileData(docSnap.data());
            setHasProfile(true); 
          } else {
            setHasProfile(false); 
          }
        } catch (error) {
          console.error("Error checking profile:", error);
        }
      } else {
        setUser(null);
        setHasProfile(false);
      }
      setIsChecking(false);
    });

    return () => unsubscribe();
<<<<<<< HEAD
  }, []); // Removed navigate dependency since we're not using navigation
=======
  }, []);
>>>>>>> 8cb9e6983407e85ae3bf53fe28a07a866e070ce5

  // 3. TELEGRAM MAIN BUTTON LOGIC
  const handleSaveProfile = useCallback(async () => {
    if (!auth.currentUser) return;
    
    WebApp.MainButton.showProgress();

    try {
      const userRef = doc(db, "users", auth.currentUser.uid);
      await setDoc(userRef, {
        name: auth.currentUser.displayName,
        email: auth.currentUser.email,
        ageCategory: profileData.ageCategory,
        interests: profileData.interests,
        lastUpdated: new Date()
      }, { merge: true });

      setHasProfile(true);
      WebApp.MainButton.hide(); 
    } catch (error) {
      WebApp.showAlert("Error saving profile. Please try again.");
    } finally {
      WebApp.MainButton.hideProgress();
    }
  }, [profileData]);

  useEffect(() => {
    if (user && !hasProfile) {
      WebApp.MainButton.setText("SAVE & CONTINUE");
      WebApp.MainButton.show();
      WebApp.MainButton.onClick(handleSaveProfile);
    } else {
      WebApp.MainButton.hide();
    }
    
    return () => WebApp.MainButton.offClick(handleSaveProfile);
  }, [user, hasProfile, handleSaveProfile]);

  const handleLogin = async () => {
    try {
      await signInWithPopup(auth, provider);
    } catch (error) {
      console.error("Login Failed:", error.message);
    }
  };

  const handleLogout = async () => {
    try {
      await signOut(auth);
      setUser(null);
      setHasProfile(false);
    } catch (error) {
      console.error("Logout error:", error);
    }
  };

  const handleChange = (e) => {
    setProfileData({ ...profileData, [e.target.name]: e.target.value });
  };

  const toggleInterest = (interest) => {
    setProfileData((prev) => {
      const currentInterests = prev.interests || [];
      if (currentInterests.includes(interest)) {
        return { ...prev, interests: currentInterests.filter(i => i !== interest) };
      } else {
        return { ...prev, interests: [...currentInterests, interest] };
      }
    });
  };

  const firstName = user?.displayName ? user.displayName.split(" ")[0] : "User";
  const userInitial = firstName.charAt(0).toUpperCase();

  return (
    <div className="min-h-screen bg-slate-50 relative flex flex-col font-sans overflow-hidden">
      
      {/* BACKGROUND DECORATION */}
      <div className="absolute top-[-15%] left-[-10%] w-[600px] h-[600px] bg-emerald-800/15 rounded-full blur-[120px] pointer-events-none z-0"></div>
      <div className="absolute bottom-[-10%] right-[-5%] w-[700px] h-[700px] bg-green-400/25 rounded-full blur-[140px] pointer-events-none z-0"></div>

      <div className="flex-grow flex items-center justify-center p-4 relative z-10">
        <div className="bg-white/80 backdrop-blur-2xl border border-white/60 p-8 rounded-3xl shadow-sm max-w-md w-full text-center">
          
          {isChecking ? (
            <div className="py-12 flex flex-col items-center justify-center">
              <div className="w-10 h-10 border-4 border-green-200 border-t-green-600 rounded-full animate-spin mb-4"></div>
              <p className="text-slate-500 font-bold">Loading Qalam...</p>
            </div>

          ) : !user ? (
            <div className="py-8">
              <div className="flex justify-center mb-6">
                <div className="w-20 h-20 rounded-3xl bg-green-50 flex items-center justify-center">
                  <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" className="w-10 h-10 text-green-600">
                    <path d="M21.731 2.269a2.625 2.625 0 00-3.712 0l-1.157 1.158 3.712 3.712 1.157-1.158a2.625 2.625 0 000-3.712zM19.513 8.199l-3.712-3.712-12.15 12.15a5.25 5.25 0 00-1.32 2.214l-.8 2.685a.75.75 0 00.933.933l2.685-.8a5.25 5.25 0 002.214-1.32L19.513 8.2z" />
                  </svg>
                </div>
              </div>
              <h1 className="text-4xl font-black text-green-950 mb-3">Qalam</h1>
              <p className="text-slate-500 mb-10 text-lg">Sign in to find opportunities in Uzbekistan.</p>
              <button onClick={handleLogin} className="w-full bg-white text-slate-700 border border-slate-200 py-3 px-6 rounded-xl flex items-center justify-center gap-3 shadow-sm hover:shadow-md transition-all">
                <svg className="w-5 h-5" viewBox="0 0 24 24">
                  <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" />
                  <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" />
                  <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" />
                  <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" />
                </svg>
                Sign in with Google
              </button>
            </div>

          ) : user && hasProfile ? (
            <div className="py-2 w-full">
              <div className="flex justify-between items-center mb-6 border-b pb-4">
                <div className="flex items-center gap-3">
                  <div className="w-12 h-12 rounded-full bg-green-600 text-white flex items-center justify-center font-bold text-xl">
                    {userInitial}
                  </div>
                  <div className="text-left">
                    <p className="text-base font-bold text-slate-800">Hi, {firstName}!</p>
                    <p className="text-sm text-slate-500">{user.email}</p>
                  </div>
                </div>
                <button onClick={handleLogout} className="text-sm text-green-600 font-bold">Sign Out</button>
              </div>
              <OpportunityFeed userInterests={profileData.interests} />
            </div>

          ) : (
            <div>
              <div className="flex justify-between items-center mb-6 border-b pb-4">
                <div className="flex items-center gap-3 text-left">
                  <div className="w-10 h-10 rounded-full bg-green-100 text-green-600 flex items-center justify-center font-bold">{userInitial}</div>
                  <p className="text-sm font-bold text-slate-800">{user.email}</p>
                </div>
                <button onClick={handleLogout} className="text-xs text-red-500 font-bold">Cancel</button>
              </div>

              <h2 className="text-2xl font-extrabold text-green-950 mb-6 text-left">Set up your profile</h2>
              
              <div className="text-left space-y-6">
                <div>
                  <label className="block text-slate-700 text-sm font-bold mb-2">Age Category</label>
                  <select 
                    name="ageCategory"
                    value={profileData.ageCategory}
                    onChange={handleChange}
                    className="w-full px-4 py-3 bg-white border border-green-100 rounded-xl focus:ring-2 focus:ring-green-500 outline-none"
                  >
                    <option value="Under 18">Under 18</option>
                    <option value="Between 18 and 22">Between 18 and 22</option>
                    <option value="Over 22">Over 22</option>
                  </select>
                </div>

                <div>
                  <label className="block text-slate-700 text-sm font-bold mb-3">Select your interests:</label>
                  <div className="flex flex-wrap gap-2">
                    {availableInterests.map((interest) => (
                      <button
                        type="button"
                        key={interest}
                        onClick={() => toggleInterest(interest)}
                        className={`px-4 py-2 rounded-full text-xs font-semibold border transition-all ${
                          profileData.interests?.includes(interest)
                            ? "bg-green-600 text-white border-green-600"
                            : "bg-white text-slate-600 border-green-100"
                        }`}
                      >
                        {interest}
                      </button>
                    ))}
                  </div>
                </div>

                {/* REPLACED SECTION: Adds a button only for browser users */}
                {WebApp.platform === 'unknown' && (
                  <button 
                    onClick={handleSaveProfile}
                    className="w-full bg-green-600 hover:bg-green-700 text-white font-bold py-4 px-4 rounded-xl transition-all shadow-lg mt-8 text-lg"
                  >
                    Save & Find Opportunities
                  </button>
                )}

                <p className="text-[10px] text-slate-400 text-center uppercase tracking-widest mt-4">
                  {WebApp.platform === 'unknown' ? "Click the green button above to save" : "Use the Telegram button at the bottom"}
                </p>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export default App;