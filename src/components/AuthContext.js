// import React, { createContext, useState, useContext } from "react";
// import { ADMIN_USERNAME, ADMIN_PASSWORD } from "./config";

// // Mock User Database stored in Local Storage for persistence
// const USER_DB_KEY = "funeralUserDB";
// const CURRENT_USER_KEY = "funeralCurrentUser";

// // Default Admin User (Always exists for initial setup)
// const initialUserDB = [
//   {
//     username: ADMIN_USERNAME,
//     password: ADMIN_PASSWORD, // NOTE: Never store plain passwords in production!
//     role: "admin",
//   },
// ];

// // Load user DB from storage, defaulting to the initial admin
// const loadUserDB = () => {
//   const saved = localStorage.getItem(USER_DB_KEY);
//   if (saved) {
//     // Ensure the initial admin exists if the saved list is somehow empty
//     const savedUsers = JSON.parse(saved);
//     if (savedUsers.length === 0) {
//       localStorage.setItem(USER_DB_KEY, JSON.stringify(initialUserDB));
//       return initialUserDB;
//     }
//     return savedUsers;
//   }
//   localStorage.setItem(USER_DB_KEY, JSON.stringify(initialUserDB));
//   return initialUserDB;
// };

// // Load current logged-in user
// const loadCurrentUser = () => {
//   const userJson = localStorage.getItem(CURRENT_USER_KEY);
//   return userJson ? JSON.parse(userJson) : null;
// };

// export const AuthContext = createContext();

// export const AuthProvider = ({ children }) => {
//   const [currentUser, setCurrentUser] = useState(loadCurrentUser);
//   const [userDB, setUserDB] = useState(loadUserDB);

//   // --- Authentication Functions ---
//   const login = (username, password) => {
//     const user = userDB.find(
//       (u) => u.username === username && u.password === password
//     );
//     if (user) {
//       setCurrentUser(user);
//       localStorage.setItem(CURRENT_USER_KEY, JSON.stringify(user));
//       return true;
//     }
//     return false;
//   };

//   const logout = () => {
//     setCurrentUser(null);
//     localStorage.removeItem(CURRENT_USER_KEY);
//   };

//   // --- Admin User Management ---
//   const createUser = (username, password, role) => {
//     if (userDB.some((u) => u.username === username)) {
//       return { success: false, message: "User already exists." };
//     }
//     const newUser = { username, password, role: role || "user" };
//     const newDB = [...userDB, newUser];
//     setUserDB(newDB);
//     localStorage.setItem(USER_DB_KEY, JSON.stringify(newDB));
//     return { success: true, message: `User ${username} created successfully.` };
//   };

//   // NEW: Function to update a user's role
//   const updateUserRole = (usernameToUpdate, newRole) => {
//     const newDB = userDB.map((user) => {
//       if (user.username === usernameToUpdate) {
//         return { ...user, role: newRole };
//       }
//       return user;
//     });

//     setUserDB(newDB);
//     localStorage.setItem(USER_DB_KEY, JSON.stringify(newDB));
//     return {
//       success: true,
//       message: `Role for ${usernameToUpdate} updated to ${newRole}.`,
//     };
//   };

//   // NEW: Function to delete a user
//   const deleteUser = (usernameToDelete) => {
//     // Prevent admin from deleting themselves or the default admin if necessary,
//     // but for simplicity, we allow deletion of any non-logged-in user.
//     if (currentUser && currentUser.username === usernameToDelete) {
//       return {
//         success: false,
//         message: "Cannot delete the currently logged-in user.",
//       };
//     }

//     const newDB = userDB.filter((user) => user.username !== usernameToDelete);

//     setUserDB(newDB);
//     localStorage.setItem(USER_DB_KEY, JSON.stringify(newDB));
//     return {
//       success: true,
//       message: `User ${usernameToDelete} deleted successfully.`,
//     };
//   };

//   const isAdmin = currentUser?.role === "admin";
//   const isAuthenticated = !!currentUser;

//   return (
//     <AuthContext.Provider
//       value={{
//         currentUser,
//         userDB,
//         login,
//         logout,
//         createUser,
//         updateUserRole, // Export new function
//         deleteUser, // Export new function
//         isAdmin,
//         isAuthenticated,
//       }}
//     >
//       {children}
//     </AuthContext.Provider>
//   );
// };

// export const useAuth = () => useContext(AuthContext);

////New===============================================================

// import React, { createContext, useState, useContext } from "react";
// // ⬅️ 1. Import credentials and the secret key
// import {
//   ADMIN_USERNAME,
//   ADMIN_PASSWORD,
//   ENCRYPTION_SECRET_KEY,
// } from "./config";
// // ⬅️ 2. Import Crypto library
// import CryptoJS from "crypto-js";

// // Mock User Database stored in Local Storage for persistence
// const USER_DB_KEY = "funeralUserDB";
// const CURRENT_USER_KEY = "funeralCurrentUser";

// // 🔑 ENCRYPTION UTILITIES
// // These must be defined here to manage the userDB data flow.

// // Encrypts data before saving
// const encryptData = (data) => {
//   return CryptoJS.AES.encrypt(
//     JSON.stringify(data),
//     ENCRYPTION_SECRET_KEY
//   ).toString();
// };

// // Decrypts data after loading
// const decryptData = (ciphertext) => {
//   try {
//     const bytes = CryptoJS.AES.decrypt(ciphertext, ENCRYPTION_SECRET_KEY);
//     const decryptedJson = bytes.toString(CryptoJS.enc.Utf8);
//     return JSON.parse(decryptedJson);
//   } catch (e) {
//     console.error(
//       "Decryption failed for userDB. Data corrupted or key mismatch.",
//       e
//     );
//     return null;
//   }
// };

// // Default Admin User (Always exists for initial setup)
// const initialUserDB = [
//   {
//     username: ADMIN_USERNAME,
//     password: ADMIN_PASSWORD,
//     role: "admin",
//   },
// ];

// // Load user DB from storage (MODIFIED for decryption)
// const loadUserDB = () => {
//   const saved = localStorage.getItem(USER_DB_KEY);
//   if (saved) {
//     // ⬅️ DECRYPT the loaded data
//     const decryptedUsers = decryptData(saved);

//     // Check if decryption succeeded and list is valid
//     if (decryptedUsers && Array.isArray(decryptedUsers)) {
//       if (decryptedUsers.length === 0) {
//         // If empty after decryption, save the default encrypted list
//         localStorage.setItem(USER_DB_KEY, encryptData(initialUserDB));
//         return initialUserDB;
//       }
//       return decryptedUsers;
//     }

//     // If decryption fails, wipe the key and return default
//     localStorage.removeItem(USER_DB_KEY);
//     localStorage.removeItem(CURRENT_USER_KEY);
//   } // Save the new default user DB (ENCRYPTED) and return it

//   localStorage.setItem(USER_DB_KEY, encryptData(initialUserDB));
//   return initialUserDB;
// };

// // Load current logged-in user
// // const loadCurrentUser = () => {
// //   const userJson = localStorage.getItem(CURRENT_USER_KEY);
// //   return userJson ? JSON.parse(userJson) : null;
// // };

// // Load current logged-in user (MODIFIED)
// const loadCurrentUser = () => {
//   // ⬅️ Read the encrypted value
//   const userJson = localStorage.getItem(CURRENT_USER_KEY);
//   if (userJson) {
//     // ⬅️ Decrypt the value
//     const decryptedUser = decryptData(userJson);

//     // Return decrypted user if successful, otherwise null
//     return decryptedUser;
//   }
//   return null;
// };

// export const AuthContext = createContext();

// export const AuthProvider = ({ children }) => {
//   const [currentUser, setCurrentUser] = useState(loadCurrentUser);
//   const [userDB, setUserDB] = useState(loadUserDB);

//   // 🆕 HELPER: Updates state and saves the ENCRYPTED version
//   const updateAndEncryptDB = (newDB, newUser = currentUser) => {
//     setUserDB(newDB);
//     // ⬅️ ENCRYPT the new database before saving
//     localStorage.setItem(USER_DB_KEY, encryptData(newDB));

//     // Also update the current user in local storage
//     if (newUser) {
//       localStorage.setItem(CURRENT_USER_KEY, encryptData(newUser));
//     }
//   }; // --- Authentication Functions ---

//   const login = (username, password) => {
//     // Login logic is fine as userDB is already decrypted in state
//     const user = userDB.find(
//       (u) => u.username === username && u.password === password
//     );
//     if (user) {
//       setCurrentUser(user); // Save current user (no encryption here, but should be added for full security)
//       // localStorage.setItem(CURRENT_USER_KEY, JSON.stringify(user));
//       // return true;

//       // ⬅️ ENCRYPT the user object before saving
//       localStorage.setItem(CURRENT_USER_KEY, encryptData(user));
//       return true;
//     }
//     return false;
//   };

//   const logout = () => {
//     setCurrentUser(null);
//     localStorage.removeItem(CURRENT_USER_KEY);
//   }; // --- Admin User Management (MODIFIED to use updateAndEncryptDB) ---

//   const createUser = (username, password, role) => {
//     if (userDB.some((u) => u.username === username)) {
//       return { success: false, message: "User already exists." };
//     }
//     const newUser = { username, password, role: role || "user" };
//     const newDB = [...userDB, newUser];
//     updateAndEncryptDB(newDB); // ⬅️ Use helper
//     return { success: true, message: `User ${username} created successfully.` };
//   }; // NEW: Function to update a user's role

//   const updateUserRole = (usernameToUpdate, newRole) => {
//     let updatedUser = null;
//     const newDB = userDB.map((user) => {
//       if (user.username === usernameToUpdate) {
//         updatedUser = { ...user, role: newRole };
//         return updatedUser;
//       }
//       return user;
//     });

//     // Update current user state if the logged-in user's role was changed
//     let newUser = currentUser;
//     if (updatedUser && currentUser?.username === usernameToUpdate) {
//       setCurrentUser(updatedUser);
//       newUser = updatedUser;
//     }

//     updateAndEncryptDB(newDB, newUser); // ⬅️ Use helper
//     return {
//       success: true,
//       message: `Role for ${usernameToUpdate} updated to ${newRole}.`,
//     };
//   }; // NEW: Function to delete a user

//   const deleteUser = (usernameToDelete) => {
//     if (currentUser && currentUser.username === usernameToDelete) {
//       return {
//         success: false,
//         message: "Cannot delete the currently logged-in user.",
//       };
//     }

//     const newDB = userDB.filter((user) => user.username !== usernameToDelete);
//     updateAndEncryptDB(newDB); // ⬅️ Use helper
//     return {
//       success: true,
//       message: `User ${usernameToDelete} deleted successfully.`,
//     };
//   };

//   const isAdmin = currentUser?.role === "admin";
//   const isAuthenticated = !!currentUser;

//   return (
//     <AuthContext.Provider
//       value={{
//         currentUser,
//         userDB,
//         login,
//         logout,
//         createUser,
//         updateUserRole,
//         deleteUser,
//         isAdmin,
//         isAuthenticated,
//       }}
//     >
//       {children}{" "}
//     </AuthContext.Provider>
//   );
// };

// export const useAuth = () => useContext(AuthContext);

/////END=======================================================================

// ///=================Licence Key generation ======================================

// import React, { createContext, useState, useContext, useEffect } from "react";
// // ⬅️ 1. Import credentials and the secret key
// import {
//   ADMIN_USERNAME,
//   ADMIN_PASSWORD,
//   ENCRYPTION_SECRET_KEY,
// } from "./config";
// // ⬅️ 2. Import Crypto library
// import CryptoJS from "crypto-js";

// ////ADDED//////
// const LICENSE_KEY = "funeralLicense";
// //////////////

// // Mock User Database stored in Local Storage for persistence
// const USER_DB_KEY = "funeralUserDB";
// const CURRENT_USER_KEY = "funeralCurrentUser";

// // 🔑 ENCRYPTION UTILITIES
// // These must be defined here to manage the userDB data flow.

// // Encrypts data before saving
// const encryptData = (data) => {
//   return CryptoJS.AES.encrypt(
//     JSON.stringify(data),
//     ENCRYPTION_SECRET_KEY
//   ).toString();
// };

// // Decrypts data after loading
// const decryptData = (ciphertext) => {
//   try {
//     const bytes = CryptoJS.AES.decrypt(ciphertext, ENCRYPTION_SECRET_KEY);
//     const decryptedJson = bytes.toString(CryptoJS.enc.Utf8);
//     return JSON.parse(decryptedJson);
//   } catch (e) {
//     console.error(
//       "Decryption failed for userDB. Data corrupted or key mismatch.",
//       e
//     );
//     return null;
//   }
// };

// // Default Admin User (Always exists for initial setup)
// const initialUserDB = [
//   {
//     username: ADMIN_USERNAME,
//     password: ADMIN_PASSWORD,
//     role: "admin",
//   },
// ];

// // Load user DB from storage (MODIFIED for decryption)
// const loadUserDB = () => {
//   const saved = localStorage.getItem(USER_DB_KEY);
//   if (saved) {
//     // ⬅️ DECRYPT the loaded data
//     const decryptedUsers = decryptData(saved);

//     // Check if decryption succeeded and list is valid
//     if (decryptedUsers && Array.isArray(decryptedUsers)) {
//       if (decryptedUsers.length === 0) {
//         // If empty after decryption, save the default encrypted list
//         localStorage.setItem(USER_DB_KEY, encryptData(initialUserDB));
//         return initialUserDB;
//       }
//       return decryptedUsers;
//     }

//     // If decryption fails, wipe the key and return default
//     localStorage.removeItem(USER_DB_KEY);
//     localStorage.removeItem(CURRENT_USER_KEY);
//   } // Save the new default user DB (ENCRYPTED) and return it

//   localStorage.setItem(USER_DB_KEY, encryptData(initialUserDB));
//   return initialUserDB;
// };

// // Load current logged-in user (MODIFIED)
// const loadCurrentUser = () => {
//   // ⬅️ Read the encrypted value
//   const userJson = localStorage.getItem(CURRENT_USER_KEY);
//   if (userJson) {
//     // ⬅️ Decrypt the value
//     const decryptedUser = decryptData(userJson);

//     // Return decrypted user if successful, otherwise null
//     return decryptedUser;
//   }
//   return null;
// };

// export const AuthContext = createContext();

// export const AuthProvider = ({ children }) => {
//   const [currentUser, setCurrentUser] = useState(loadCurrentUser);
//   const [userDB, setUserDB] = useState(loadUserDB);

//   //////ADDED///////////////////////////////////////////
//   const [isLicensed, setIsLicensed] = useState(false);
//   const [licenseStatus, setLicenseStatus] = useState("Unlicensed");

//   // Checks the license on every load
//   const validateLicense = () => {
//     const encryptedExpiry = localStorage.getItem(LICENSE_KEY);
//     if (!encryptedExpiry) {
//       setLicenseStatus("Unlicensed: No key found.");
//       setIsLicensed(false);
//       return;
//     }

//     const decryptedData = decryptData(encryptedExpiry);

//     // Ensure decryption succeeded and is a valid date (in milliseconds)
//     if (!decryptedData || isNaN(decryptedData)) {
//       setLicenseStatus("Invalid or Tampered Key.");
//       setIsLicensed(false);
//       return;
//     }

//     const expiryDate = new Date(decryptedData);
//     const currentDate = new Date();

//     if (currentDate < expiryDate) {
//       setLicenseStatus(`Licensed until: ${expiryDate.toLocaleDateString()}`);
//       setIsLicensed(true);
//     } else {
//       setLicenseStatus("License Expired. Renewal Required.");
//       setIsLicensed(false);
//     }
//   };

//   useEffect(() => {
//     validateLicense();
//     // Optional: Rerun validation periodically if the app stays open for days
//     // const interval = setInterval(validateLicense, 3600000); // Check hourly
//     // return () => clearInterval(interval);
//   }, []);

//   // Function to handle license activation or renewal
//   const activateLicense = (encryptedKey) => {
//     const decryptedExpiry = decryptData(encryptedKey);

//     if (!decryptedExpiry || isNaN(decryptedExpiry)) {
//       return { success: false, message: "Invalid License Key." };
//     }

//     // Save the encrypted expiry date to localStorage
//     localStorage.setItem(LICENSE_KEY, encryptedKey);
//     validateLicense(); // Re-check license immediately

//     return { success: true, message: "License successfully activated." };
//   };

//   /////////////////////////////////////////////////////////////////

//   // 🆕 HELPER: Updates state and saves the ENCRYPTED version
//   const updateAndEncryptDB = (newDB, newUser = currentUser) => {
//     setUserDB(newDB);
//     // ⬅️ ENCRYPT the new database before saving
//     localStorage.setItem(USER_DB_KEY, encryptData(newDB));

//     // Also update the current user in local storage
//     if (newUser) {
//       localStorage.setItem(CURRENT_USER_KEY, encryptData(newUser));
//     }
//   }; // --- Authentication Functions ---

//   const login = (username, password) => {
//     // Login logic is fine as userDB is already decrypted in state
//     const user = userDB.find(
//       (u) => u.username === username && u.password === password
//     );
//     if (user) {
//       setCurrentUser(user); // Save current user (no encryption here, but should be added for full security)
//       // localStorage.setItem(CURRENT_USER_KEY, JSON.stringify(user));
//       // return true;

//       // ⬅️ ENCRYPT the user object before saving
//       localStorage.setItem(CURRENT_USER_KEY, encryptData(user));
//       return true;
//     }
//     return false;
//   };

//   const logout = () => {
//     setCurrentUser(null);
//     localStorage.removeItem(CURRENT_USER_KEY);
//   }; // --- Admin User Management (MODIFIED to use updateAndEncryptDB) ---

//   const createUser = (username, password, role) => {
//     if (userDB.some((u) => u.username === username)) {
//       return { success: false, message: "User already exists." };
//     }
//     const newUser = { username, password, role: role || "user" };
//     const newDB = [...userDB, newUser];
//     updateAndEncryptDB(newDB); // ⬅️ Use helper
//     return { success: true, message: `User ${username} created successfully.` };
//   }; // NEW: Function to update a user's role

//   const updateUserRole = (usernameToUpdate, newRole) => {
//     let updatedUser = null;
//     const newDB = userDB.map((user) => {
//       if (user.username === usernameToUpdate) {
//         updatedUser = { ...user, role: newRole };
//         return updatedUser;
//       }
//       return user;
//     });

//     // Update current user state if the logged-in user's role was changed
//     let newUser = currentUser;
//     if (updatedUser && currentUser?.username === usernameToUpdate) {
//       setCurrentUser(updatedUser);
//       newUser = updatedUser;
//     }

//     updateAndEncryptDB(newDB, newUser); // ⬅️ Use helper
//     return {
//       success: true,
//       message: `Role for ${usernameToUpdate} updated to ${newRole}.`,
//     };
//   }; // NEW: Function to delete a user

//   const deleteUser = (usernameToDelete) => {
//     if (currentUser && currentUser.username === usernameToDelete) {
//       return {
//         success: false,
//         message: "Cannot delete the currently logged-in user.",
//       };
//     }

//     const newDB = userDB.filter((user) => user.username !== usernameToDelete);
//     updateAndEncryptDB(newDB); // ⬅️ Use helper
//     return {
//       success: true,
//       message: `User ${usernameToDelete} deleted successfully.`,
//     };
//   };

//   const isAdmin = currentUser?.role === "admin";
//   const isAuthenticated = !!currentUser;

//   return (
//     <AuthContext.Provider
//       value={{
//         currentUser,
//         userDB,
//         login,
//         logout,
//         createUser,
//         updateUserRole,
//         deleteUser,
//         isAdmin,
//         isAuthenticated,
//         isLicensed,
//         licenseStatus,
//         activateLicense,
//       }}
//     >
//       {children}{" "}
//     </AuthContext.Provider>
//   );
// };

// export const useAuth = () => useContext(AuthContext);

// ///=================Licence Key generation Ends ======================================

///=================Licence Key generation AND Application LocalStorage Encryption======================================

import React, { createContext, useState, useContext, useEffect } from "react";
// ⬅️ 1. Import credentials and the secret key
import {
  ADMIN_USERNAME,
  ADMIN_PASSWORD,
  ENCRYPTION_SECRET_KEY,
} from "./config";
// ⬅️ 2. Import Crypto library
import CryptoJS from "crypto-js";
import { appStorage } from "../hooks/useEncryptedAppStorage";

////ADDED//////
//const LICENSE_KEY = "funeralLicense";
//////////////

// Mock User Database stored in Local Storage for persistence
const USER_DB_KEY = "funeralUserDB";
const CURRENT_USER_KEY = "funeralCurrentUser";

//const MAX_ENTRIES_LIMIT = 10;

// 🔑 ENCRYPTION UTILITIES
// These must be defined here to manage the userDB data flow.

// Encrypts data before saving
const encryptData = (data) => {
  return CryptoJS.AES.encrypt(
    JSON.stringify(data),
    ENCRYPTION_SECRET_KEY
  ).toString();
};

// Decrypts data after loading
const decryptData = (ciphertext) => {
  try {
    const bytes = CryptoJS.AES.decrypt(ciphertext, ENCRYPTION_SECRET_KEY);
    const decryptedJson = bytes.toString(CryptoJS.enc.Utf8);
    return JSON.parse(decryptedJson);
  } catch (e) {
    console.error(
      "Decryption failed for userDB. Data corrupted or key mismatch.",
      e
    );
    return null;
  }
};

// Default Admin User (Always exists for initial setup)
const initialUserDB = [
  {
    username: ADMIN_USERNAME,
    password: ADMIN_PASSWORD,
    role: "admin",
  },
];

// Load user DB from storage (MODIFIED for decryption)
const loadUserDB = () => {
  const saved = appStorage.getItem(USER_DB_KEY);
  if (saved) {
    // ⬅️ DECRYPT the loaded data
    const decryptedUsers = decryptData(saved);

    // Check if decryption succeeded and list is valid
    if (decryptedUsers && Array.isArray(decryptedUsers)) {
      if (decryptedUsers.length === 0) {
        // If empty after decryption, save the default encrypted list
        appStorage.setItem(USER_DB_KEY, encryptData(initialUserDB));
        return initialUserDB;
      }
      return decryptedUsers;
    }

    // If decryption fails, wipe the key and return default
    appStorage.removeItem(USER_DB_KEY);
    appStorage.removeItem(CURRENT_USER_KEY);
  } // Save the new default user DB (ENCRYPTED) and return it

  appStorage.setItem(USER_DB_KEY, encryptData(initialUserDB));
  return initialUserDB;
};

// Load current logged-in user (MODIFIED)
const loadCurrentUser = () => {
  // ⬅️ Read the encrypted value
  const userJson = appStorage.getItem(CURRENT_USER_KEY);
  if (userJson) {
    // ⬅️ Decrypt the value
    const decryptedUser = decryptData(userJson);

    // Return decrypted user if successful, otherwise null
    return decryptedUser;
  }
  return null;
};

export const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
  const [currentUser, setCurrentUser] = useState(loadCurrentUser);
  const [userDB, setUserDB] = useState(loadUserDB);

  //////ADDED///////////////////////////////////////////
  //const [isLicensed, setIsLicensed] = useState(false);
  // const [licenseStatus, setLicenseStatus] = useState("Unlicensed");

  // Checks the license on every load
  // const validateLicense = () => {
  //   const encryptedExpiry = appStorage.getItem(LICENSE_KEY);
  //   if (!encryptedExpiry) {
  //     setLicenseStatus("Unlicensed: No key found.");
  //     setIsLicensed(false);
  //     return;
  //   }

  //   const decryptedData = decryptData(encryptedExpiry);

  //   // Ensure decryption succeeded and is a valid date (in milliseconds)
  //   if (!decryptedData || isNaN(decryptedData)) {
  //     setLicenseStatus("Invalid or Tampered Key.");
  //     setIsLicensed(false);
  //     return;
  //   }

  //   const expiryDate = new Date(decryptedData);
  //   const currentDate = new Date();

  //   if (currentDate < expiryDate) {
  //     setLicenseStatus(`Licensed until: ${expiryDate.toLocaleDateString()}`);
  //     setIsLicensed(true);
  //   } else {
  //     setLicenseStatus("License Expired. Renewal Required.");
  //     setIsLicensed(false);
  //   }
  // };

  // useEffect(() => {
  //   validateLicense();
  //   // Optional: Rerun validation periodically if the app stays open for days
  //   // const interval = setInterval(validateLicense, 3600000); // Check hourly
  //   // return () => clearInterval(interval);
  // }, []);

  // Function to handle license activation or renewal
  // const activateLicense = (encryptedKey) => {
  //   const decryptedExpiry = decryptData(encryptedKey);

  //   if (!decryptedExpiry || isNaN(decryptedExpiry)) {
  //     return { success: false, message: "Invalid License Key." };
  //   }

  //   // Save the encrypted expiry date to localStorage
  //   appStorage.setItem(LICENSE_KEY, encryptedKey);
  //   validateLicense(); // Re-check license immediately

  //   return { success: true, message: "License successfully activated." };
  // };

  /////////////////////////////////////////////////////////////////

  // 🆕 HELPER: Updates state and saves the ENCRYPTED version
  const updateAndEncryptDB = (newDB, newUser = currentUser) => {
    setUserDB(newDB);
    // ⬅️ ENCRYPT the new database before saving
    appStorage.setItem(USER_DB_KEY, encryptData(newDB));

    // Also update the current user in local storage
    if (newUser) {
      appStorage.setItem(CURRENT_USER_KEY, encryptData(newUser));
    }
  }; // --- Authentication Functions ---

  const login = (username, password) => {
    // Login logic is fine as userDB is already decrypted in state
    const user = userDB.find(
      (u) => u.username === username && u.password === password
    );
    if (user) {
      setCurrentUser(user); // Save current user (no encryption here, but should be added for full security)
      // localStorage.setItem(CURRENT_USER_KEY, JSON.stringify(user));
      // return true;

      // ⬅️ ENCRYPT the user object before saving
      appStorage.setItem(CURRENT_USER_KEY, encryptData(user));
      return true;
    }
    return false;
  };

  const logout = () => {
    setCurrentUser(null);
    appStorage.removeItem(CURRENT_USER_KEY);
  }; // --- Admin User Management (MODIFIED to use updateAndEncryptDB) ---

  const createUser = (username, password, role) => {
    if (userDB.some((u) => u.username === username)) {
      return { success: false, message: "User already exists." };
    }
    const newUser = { username, password, role: role || "user" };
    const newDB = [...userDB, newUser];
    updateAndEncryptDB(newDB); // ⬅️ Use helper
    return { success: true, message: `User ${username} created successfully.` };
  }; // NEW: Function to update a user's role

  const updateUserRole = (usernameToUpdate, newRole) => {
    let updatedUser = null;
    const newDB = userDB.map((user) => {
      if (user.username === usernameToUpdate) {
        updatedUser = { ...user, role: newRole };
        return updatedUser;
      }
      return user;
    });

    // Update current user state if the logged-in user's role was changed
    let newUser = currentUser;
    if (updatedUser && currentUser?.username === usernameToUpdate) {
      setCurrentUser(updatedUser);
      newUser = updatedUser;
    }

    updateAndEncryptDB(newDB, newUser); // ⬅️ Use helper
    return {
      success: true,
      message: `Role for ${usernameToUpdate} updated to ${newRole}.`,
    };
  }; // NEW: Function to delete a user

  const deleteUser = (usernameToDelete) => {
    if (currentUser && currentUser.username === usernameToDelete) {
      return {
        success: false,
        message: "Cannot delete the currently logged-in user.",
      };
    }

    const newDB = userDB.filter((user) => user.username !== usernameToDelete);
    updateAndEncryptDB(newDB); // ⬅️ Use helper
    return {
      success: true,
      message: `User ${usernameToDelete} deleted successfully.`,
    };
  };

  const isAdmin = currentUser?.role === "admin";
  const isAuthenticated = !!currentUser;

  return (
    <AuthContext.Provider
      value={{
        currentUser,
        userDB,
        login,
        logout,
        createUser,
        updateUserRole,
        deleteUser,
        isAdmin,
        isAuthenticated,
        // isLicensed,
        // licenseStatus,
        // activateLicense,
      }}
    >
      {children}{" "}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);

///=================Licence Key generation Ends ======================================
