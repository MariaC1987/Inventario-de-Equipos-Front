import { initializeApp } from "firebase/app";

const firebaseConfig = {
  apiKey: "AIzaSyCKh5oyzB0AfZuQMWZsl8WNdzTxm4XhbU0",
  authDomain: "inventario-de-equipos-d74f1.firebaseapp.com",
  projectId: "inventario-de-equipos-d74f1",
  storageBucket: "inventario-de-equipos-d74f1.appspot.com",
  messagingSenderId: "542323575703",
  appId: "1:542323575703:web:0b2beed5e84033089312d2",
  measurementId: "G-GKB5ZKH5S8"
};

const app = initializeApp(firebaseConfig);

export default app;