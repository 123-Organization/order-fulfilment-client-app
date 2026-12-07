const prod = {
  ENVIRONMENT : "PROD",
  // SERVER_BASE_URL : "https://ijbsrphg08.execute-api.us-east-1.amazonaws.com/Prod/api/",
  SERVER_BASE_URL : "https://dwe8rzhebf.execute-api.us-east-1.amazonaws.com/Prod/api/",
  COMPANION_BASE_URL : "https://prod-companion-app-filemanagement.finerworks.com",
  WEBSOCKET_URL: "",
  // TikTok Shop endpoints live on a separate API Gateway
  TIKTOK_API_BASE_URL: "https://d7z22w3j4h.execute-api.us-east-1.amazonaws.com/Prod/api/",
}

const dev = {
  ENVIRONMENT : "STAGE",
  // SERVER_BASE_URL : "https://ijbsrphg08.execute-api.us-east-1.amazonaws.com/Prod/api/",
  SERVER_BASE_URL : "https://dwe8rzhebf.execute-api.us-east-1.amazonaws.com/Prod/api/",
  COMPANION_BASE_URL : "https://companion-app-filemanagement.finerworks.com",
  WEBSOCKET_URL: "",
  // TikTok Shop endpoints live on a separate API Gateway
  TIKTOK_API_BASE_URL: "https://d7z22w3j4h.execute-api.us-east-1.amazonaws.com/Prod/api/",
}

const prodDomain = ['prod1-filemanger-app.finerworks.com']
const isProd = prodDomain.includes(document.domain);

const config = isProd ? prod : dev;

export default {
  // Add common config values here
  MAX_CHARACTER_FILENAME: 30,
  MAX_ATTACHMENT_SIZE: 5000000,
  CUSTOMER_ID_ENCRYPTION_KEY:
    process.env.REACT_APP_CUSTOMER_ID_ENCRYPTION_KEY ||
    "e547322d0e421c8f3e2dcb36221a86c5dc9196d9766263868a0a72fc1a676e48",
  ...config
};