const firebaseConfig = {
  apiKey: "AIzaSyAPQHhCNr2xHFOqLEzIY3g9fNFQAJBedmA",
  authDomain: "aniversario-7d7b3.firebaseapp.com",
  databaseURL: "https://aniversario-7d7b3-default-rtdb.firebaseio.com",
  projectId: "aniversario-7d7b3",
  storageBucket: "aniversario-7d7b3.firebasestorage.app",
  messagingSenderId: "421353469632",
  appId: "1:421353469632:web:3742c90f874d02fe32df25"
};

// Inicializar Firebase
firebase.initializeApp(firebaseConfig);
const database = firebase.database();

// Teste de conexão
console.log("Firebase inicializado!");