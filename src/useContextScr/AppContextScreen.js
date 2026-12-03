import React, { useState, createContext } from "react";

const AppContextScreen = createContext()

const AppProvider = ({ children }) => {


  const [userProfile, setUserProfile] = useState();
  const [userLive, seUsertLive] = useState(false);
  const [mobileStore, setMobileStore] = useState(null);
  const [callUser, setCallUser] = useState(null);

  return (

    <AppContextScreen.Provider
      value={{
        userProfile,
        setUserProfile,
        userLive,
        seUsertLive,
        mobileStore,
        setMobileStore,
        callUser,      // ✅ ADD THIS
        setCallUser,   // ✅ ADD THIS

      }}>
      {children}
    </AppContextScreen.Provider>

  )

}


export { AppProvider, AppContextScreen };

