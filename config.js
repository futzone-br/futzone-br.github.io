// No seu computador (localhost) usa a API local; no site publicado usa a do Render
const API_URL = ["localhost", "127.0.0.1"].includes(location.hostname)
    ? "http://localhost:5000"
    : "https://futzone-api.onrender.com";
